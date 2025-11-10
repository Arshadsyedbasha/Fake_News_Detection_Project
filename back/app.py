# app.py
import time
import html
from typing import List, Dict, Any, Tuple
from functools import wraps
from datetime import datetime, timedelta

import feedparser
import requests
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification

from fastapi import FastAPI, Form
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

MODEL_NAME = "Pulk17/Fake-News-Detection" 
NEWSAPI_KEY = "3ded6985b1724df2943b93bdd1c45c3c"
FACTCHECK_API_KEY = "AIzaSyBYDVACAm6703R-jImincsqUWSukOlqpcI"

# Tuning
FACTCHECK_MAX_AGE_DAYS = 365 * 3  # search up to 3 years back
NEWSAPI_PAGE_SIZE = 6
MIN_NEWS_SOURCES_FOR_AGREEMENT = 3

# -------------------------------
# Simple in-memory TTL cache decorator
# -------------------------------
def ttl_cache(ttl_seconds: int):
    cache: Dict[str, Tuple[float, Any]] = {}

    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # create cache key from args/kwargs (simple)
            key = (func.__name__, repr(args), repr(sorted(kwargs.items())))
            now = time.time()
            if key in cache:
                ts, val = cache[key]
                if now - ts < ttl_seconds:
                    return val
            val = func(*args, **kwargs)
            cache[key] = (now, val)
            return val
        return wrapper
    return decorator

# -------------------------------
# Load the model (same as your code)
# -------------------------------
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModelForSequenceClassification.from_pretrained(MODEL_NAME)
model.eval()

def predict_news_model(text: str) -> Tuple[str, float]:
    """Return model label ('Fake' or 'Real') and confidence percent (0-100)."""
    inputs = tokenizer(text, return_tensors="pt", truncation=True, padding=True)
    with torch.no_grad():
        outputs = model(**inputs)
        probs = torch.softmax(outputs.logits, dim=-1)
    pred_idx = int(torch.argmax(probs, dim=-1).item())
    label = "Fake" if pred_idx == 0 else "Real"
    confidence = float(probs[0][pred_idx].item()) * 100.0
    return label, confidence

# -------------------------------
# Fact Check (Google Fact Check Tools)
# Docs: https://developers.google.com/fact-check/tools/api/reference/rest/v1alpha1/claims/search
# -------------------------------
FACTCHECK_ENDPOINT = "https://factchecktools.googleapis.com/v1alpha1/claims:search"

@ttl_cache(ttl_seconds=60 * 60 * 6)  # cache fact-check queries for 6 hours
def query_factcheck(claim: str, language_code: str = "en", max_age_days: int = FACTCHECK_MAX_AGE_DAYS) -> List[Dict]:
    params = {
        "query": claim,
        "key": FACTCHECK_API_KEY,
        "languageCode": language_code,
        "maxAgeDays": str(max_age_days),
        "pageSize": "5"
    }
    try:
        r = requests.get(FACTCHECK_ENDPOINT, params=params, timeout=8)
        r.raise_for_status()
        data = r.json()
        claims = data.get("claims", [])
        # Normalize to a simpler structure
        results = []
        for c in claims:
            claim_text = c.get("text", "")
            # claimReview entries might be nested
            claim_review = None
            for k in ("claimReview", "claim_reviews", "claimReview"):
                if k in c:
                    claim_review = c.get(k)
                    break
            # some responses provide claimReview as a list
            if isinstance(claim_review, list) and claim_review:
                claim_review = claim_review[0]
            verdict = None
            publisher = None
            review_date = None
            url = None
            if claim_review:
                verdict = claim_review.get("textualRating") or claim_review.get("reviewRating", {}).get("alternateName")
                publisher = claim_review.get("publisher", {}).get("name")
                review_date = claim_review.get("reviewDate")
                url = claim_review.get("url") or claim_review.get("claimReviewed")
            results.append({
                "text": claim_text,
                "verdict": verdict,
                "publisher": publisher,
                "date": review_date,
                "url": url
            })
        return results
    except Exception:
        return []

# -------------------------------
# News lookup (NewsAPI)
# Docs: https://newsapi.org/docs/endpoints/everything
# -------------------------------
NEWSAPI_ENDPOINT = "https://newsapi.org/v2/everything"

@ttl_cache(ttl_seconds=60 * 10)  # cache news queries for 10 minutes
def query_newsapi(query: str, page_size: int = NEWSAPI_PAGE_SIZE) -> List[Dict]:
    params = {
        "q": query,
        "pageSize": page_size,
        "language": "en",
        "sortBy": "relevancy",
        "apiKey": NEWSAPI_KEY,
    }
    try:
        r = requests.get(NEWSAPI_ENDPOINT, params=params, timeout=8)
        r.raise_for_status()
        data = r.json()
        articles = data.get("articles", [])
        # condense to minimal fields we need
        simplified = []
        for a in articles:
            simplified.append({
                "title": a.get("title"),
                "source": a.get("source", {}).get("name"),
                "publishedAt": a.get("publishedAt"),
                "url": a.get("url"),
                "description": a.get("description")
            })
        return simplified
    except Exception:
        return []

# -------------------------------
# Utility: simple text normalizer
# -------------------------------
def build_search_queries(text: str) -> List[str]:
    """Return several variant queries to increase hit rate:
    - full headline/text
    - short key phrase (first 7 words)
    - important named entities (basic heuristic)"""
    text = text.strip()
    words = text.split()
    queries = [text]
    if len(words) > 0:
        queries.append(" ".join(words[:8]))
    # heuristic: if 'in' 'at' 'introduced' etc appear, try noun phrase extraction naive
    # (for simplicity we just include short tail)
    if len(words) > 8:
        queries.append(" ".join(words[1:9]))
    # dedupe and return
    seen = set()
    out = []
    for q in queries:
        if q and q not in seen:
            seen.add(q)
            out.append(q)
    return out

# -------------------------------
# Fusion logic: combine model + factcheck + news
# -------------------------------
def enhanced_predict(text: str) -> Tuple[str, float, Dict[str, Any]]:
    model_label, model_conf = predict_news_model(text)
    explanation: Dict[str, Any] = {
        "model": {"label": model_label, "confidence": model_conf},
        "fact_checks": [],
        "news_hits": []
    }

    # 1) Query fact-check
    fc_results = query_factcheck(text)
    explanation["fact_checks"].extend(fc_results)

    # Interpret fact-check results (if any)
    if fc_results:
        # look for a decisive verdict in top results
        # Normalize verdict to lower-case words
        decisive_verdict = None
        for fc in fc_results:
            v = (fc.get("verdict") or "").lower() if fc.get("verdict") else ""
            if "false" in v or "incorrect" in v or "fake" in v or "misleading" in v:
                decisive_verdict = ("Fake", 98.0, fc)
                break
            if "true" in v or "correct" in v or "verified" in v:
                decisive_verdict = ("Real", 98.0, fc)
                break
        if decisive_verdict:
            final_label, final_conf, evidence = decisive_verdict
            explanation["reason"] = f"Overruled by fact-check from {evidence.get('publisher')} ({evidence.get('verdict')})"
            return final_label, final_conf, explanation

    # 2) Query NewsAPI with multiple queries and aggregate
    queries = build_search_queries(text)
    all_articles = []
    for q in queries:
        arts = query_newsapi(q)
        all_articles.extend(arts)
    # dedupe by URL
    seen_urls = set()
    unique_articles = []
    for a in all_articles:
        if a.get("url") and a["url"] not in seen_urls:
            seen_urls.add(a["url"])
            unique_articles.append(a)
    explanation["news_hits"] = unique_articles

    # Count distinct reputable sources found
    sources = set([a.get("source") for a in unique_articles if a.get("source")])
    sources_count = len(sources)

    # Basic logic to adjust
    final_label = model_label
    final_conf = model_conf

    # If many independent news sources (>= threshold) report the claim, and model said Fake,
    # lower the model's fake confidence / favor Real.
    if sources_count >= MIN_NEWS_SOURCES_FOR_AGREEMENT:
        if model_label == "Fake":
            final_label = "Real"
            # boost confidence moderately but keep some uncertainty
            final_conf = max(final_conf, 70.0)
            explanation["reason"] = f"{sources_count} news sources mention this claim — moved towards Real."
        else:
            # model said Real and many news sources corroborate -> increase confidence
            final_conf = min(100.0, final_conf + 8.0)
            explanation["reason"] = f"{sources_count} news sources corroborate the claim."
    else:
        # if no news sources and model says Real -> reduce confidence
        if sources_count == 0 and model_label == "Real":
            final_conf = max(35.0, final_conf - 15.0)
            explanation["reason"] = "No corroborating news sources found; lowering confidence."
        # if model says Fake and no news corroboration, keep or slightly boost
        if model_label == "Fake" and sources_count == 0:
            final_conf = min(100.0, final_conf + 6.0)
            explanation["reason"] = "No corroborating articles found; model Fake confidence increased slightly."

    # Ensure final_conf in 0..100
    final_conf = max(0.0, min(100.0, final_conf))
    explanation["final_factors"] = {
        "distinct_news_sources": sources_count,
        "news_titles_sample": [a.get("title") for a in unique_articles[:5]],
        "fact_checks_count": len(fc_results)
    }
    return final_label, final_conf, explanation

# -------------------------------
# RSS fetch (same as yours)
# -------------------------------
def fetch_rss_news() -> List[str]:
    URL = "https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en"
    feed = feedparser.parse(URL)
    headlines = [entry.title for entry in feed.entries]
    return headlines[:10]

# -------------------------------
# FastAPI App & Routes (render explanation)
# -------------------------------
app = FastAPI(title="Enhanced Fake News Detection")

# CORS to allow local frontend and Node backend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # React dev server
        "http://127.0.0.1:3000",
        "http://localhost:5000",  # Node/Express backend
        "http://127.0.0.1:5000",
        "*",  # relax during dev; tighten for prod
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------------------
# JSON API models
# -------------------------------
class PredictRequest(BaseModel):
    text: str
    verify_sources: bool | None = False


class BatchPredictRequest(BaseModel):
    texts: list[str]

def card_for_item(title: str, label: str, confidence: float, explanation: Dict[str, Any]) -> str:
    color = "danger" if label == "Fake" else "success"
    safe_title = html.escape(title)
    # small explanation snippet
    reason = explanation.get("reason") or ""
    fc_count = explanation.get("final_factors", {}).get("fact_checks_count", 0)
    news_count = explanation.get("final_factors", {}).get("distinct_news_sources", 0)
    sample_titles = explanation.get("final_factors", {}).get("news_titles_sample", [])
    sample_html = ""
    if sample_titles:
        sample_html = "<ul>" + "".join(f"<li>{html.escape(t)}</li>" for t in sample_titles) + "</ul>"
    fc_html = ""
    if fc_count:
        fc_entries = explanation.get("fact_checks", [])[:2]
        fc_html = "<div><b>Fact-checks found:</b><ul>"
        for f in fc_entries:
            fc_html += "<li><small>{publisher}: {verdict} — <a href='{url}' target='_blank'>source</a></small></li>".format(
                publisher=html.escape(f.get("publisher") or "Unknown"),
                verdict=html.escape(str(f.get("verdict") or "N/A")),
                url=html.escape(str(f.get("url") or "#"))
            )
        fc_html += "</ul></div>"
    return f"""
        <div class="card shadow-sm mb-3">
            <div class="card-body">
                <h5 class="card-title">{safe_title}</h5>
                <p class="card-text text-{color}">
                    <b>Final Prediction:</b> {label} &nbsp; | &nbsp; 
                    <b>Confidence:</b> {confidence:.2f}%
                </p>
                <p><small><b>Reason:</b> {html.escape(reason)}</small></p>
                <p><small><b>News sources found:</b> {news_count}</small></p>
                {sample_html}
                {fc_html}
            </div>
        </div>
    """

@app.get("/", response_class=HTMLResponse)
def home():
    headlines = fetch_rss_news()
    results_html = ""
    for h in headlines:
        label, conf, expl = enhanced_predict(h)
        results_html += card_for_item(h, label, conf, expl)

    html_content = f"""
    <html>
        <head>
            <title>Enhanced Fake News Detection</title>
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css">
        </head>
        <body class="bg-light" style="font-family:Arial;">
            <div class="container mt-4">
                <h2 class="mb-4 text-center">📰 Enhanced Fake News Detection</h2>
                {results_html}
                <div class="text-center mt-4">
                    <a href='/ui' class="btn btn-primary">👉 Try Custom News Prediction</a>
                </div>
            </div>
        </body>
    </html>
    """
    return HTMLResponse(content=html_content)

@app.get("/ui", response_class=HTMLResponse)
def show_ui():
    return """
    <html>
        <head>
            <title>Custom Fake News Detector</title>
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css">
        </head>
        <body class="bg-light" style="font-family:Arial;">
            <div class="container mt-5">
                <div class="card shadow-lg p-4">
                    <h2 class="mb-3 text-center">📰 Paste News / Claim for Prediction</h2>
                    <form action="/predict_ui" method="post">
                        <div class="mb-3">
                            <textarea class="form-control" name="news" rows="6" placeholder="Paste your news text or claim here..."></textarea>
                        </div>
                        <div class="text-center">
                            <button class="btn btn-success btn-lg">🔎 Predict</button>
                        </div>
                    </form>
                    <div class="text-center mt-3">
                        <a href="/" class="btn btn-secondary">⬅ Back to Live News</a>
                    </div>
                </div>
            </div>
        </body>
    </html>
    """

@app.post("/predict_ui", response_class=HTMLResponse)
def predict_ui(news: str = Form(...)):
    label, confidence, explanation = enhanced_predict(news)
    color = "danger" if label == "Fake" else "success"
    safe_news = html.escape(news)
    # Show more detailed explanation (fact-checks and article links)
    fc_list_html = ""
    for fc in explanation.get("fact_checks", []):
        fc_list_html += f"<li>{html.escape(str(fc.get('publisher') or 'Unknown'))}: {html.escape(str(fc.get('verdict') or 'N/A'))} - <a href='{html.escape(str(fc.get('url') or '#'))}' target='_blank'>link</a></li>"
    news_list_html = ""
    for a in explanation.get("news_hits", [])[:8]:
        news_list_html += f"<li><a href='{html.escape(a.get('url') or '#')}' target='_blank'>{html.escape(a.get('title') or '')}</a> <small>({html.escape(str(a.get('source') or ''))})</small></li>"

    return f"""
    <html>
        <head>
            <title>Prediction Result</title>
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css">
        </head>
        <body class="bg-light" style="font-family:Arial;">
            <div class="container mt-5">
                <div class="card shadow-lg p-4">
                    <h2 class="text-center">Prediction Result</h2>
                    <p><b>News / Claim:</b> {safe_news}</p>
                    <p class="text-{color}"><b>Final Prediction:</b> {label}</p>
                    <p><b>Confidence:</b> {confidence:.2f}%</p>
                    <hr />
                    <h5>Evidence & Explanation</h5>
                    <p><b>Model:</b> {html.escape(explanation['model']['label'])} ({explanation['model']['confidence']:.2f}%)</p>
                    <p><b>Reason:</b> {html.escape(explanation.get('reason') or 'No decisive external evidence.')}</p>
                    <p><b>Fact-checks found:</b></p>
                    <ul>{fc_list_html or '<li>None found</li>'}</ul>
                    <p><b>News articles (sample):</b></p>
                    <ul>{news_list_html or '<li>None found</li>'}</ul>
                    <div class="text-center">
                        <a href="/ui" class="btn btn-primary">🔙 Try Another</a>
                        <a href="/" class="btn btn-secondary">🏠 Home</a>
                    </div>
                </div>
            </div>
        </body>
    </html>
    """


# -------------------------------
# JSON API endpoints used by the React app
# -------------------------------
@app.get("/api/health")
def api_health():
    return {
        "success": True,
        "service": "ml",
        "flask_app": "healthy",  # keep keys compatible with frontend checks
        "ml_service": {"status": "healthy"},
        "timestamp": datetime.utcnow().isoformat() + "Z",
    }


@app.post("/api/predict")
def api_predict(req: PredictRequest):
    text = (req.text or "").strip()
    if not text:
        return JSONResponse({"success": False, "error": "Text is required"}, status_code=400)

    label, confidence, explanation = enhanced_predict(text)
    data = {
        "prediction": label,
        "confidence": confidence,
        "text": text,
        "cleaned_text": text,
        "verification_status": explanation.get("reason"),
        "similar_news": explanation.get("news_hits", []),
        "method": "Model+ExternalEvidence",
    }
    return {"success": True, "data": data}


@app.get("/api/news")
def api_news():
    headlines = fetch_rss_news()
    items = []
    for h in headlines:
        label, conf, expl = enhanced_predict(h)
        items.append({
            "title": h,
            "prediction": label,
            "confidence": conf,
            "explanation": expl,
        })
    return {"success": True, "data": items}


@app.post("/api/batch-predict")
def api_batch_predict(req: BatchPredictRequest):
    results = []
    for t in (req.texts or []):
        text = (t or "").strip()
        if not text:
            continue
        label, conf, expl = enhanced_predict(text)
        results.append({
            "text": text,
            "prediction": label,
            "confidence": conf,
            "explanation": expl,
        })
    return {"success": True, "data": results}

# -------------------------------
# Run instructions (uvicorn)
# -------------------------------
# Run with:
# uvicorn app:app --host 0.0.0.0 --port 8000
#
# Notes:
# - Set NEWSAPI_KEY and FACTCHECK_API_KEY before running (or edit the constants above).
# - Consider using environment variables for keys in production.
