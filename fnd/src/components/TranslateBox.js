import React, { useState, useRef, useEffect } from "react";
import { FaLanguage, FaCopy, FaTrash, FaSpinner } from "react-icons/fa";
import "./TranslateBox.css";

const LANGS = [
  { value: "hi", label: "Hindi" },
  { value: "ta", label: "Tamil" },
  { value: "te", label: "Telugu" },
  { value: "fr", label: "French" },
  { value: "es", label: "Spanish" },
  { value: "de", label: "German" },
];

const MAX_CHARS = 2000;

const TranslateBox = () => {
  const [open, setOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [targetLang, setTargetLang] = useState("hi");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const textareaRef = useRef(null);

  // auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 320) + "px";
  }, [inputText]);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    setError("");
    setLoading(true);
    setTranslatedText("");
    try {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
          inputText
        )}&langpair=en|${targetLang}`
      );
      const data = await res.json();
      if (data && data.responseData && data.responseData.translatedText) {
        setTranslatedText(data.responseData.translatedText);
      } else {
        setError("No translation returned.");
      }
    } catch (err) {
      console.error("Translation failed", err);
      setError("Translation error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    const text = translatedText || inputText;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      // small feedback could be added
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  const handleClear = () => {
    setInputText("");
    setTranslatedText("");
    setError("");
    textareaRef.current && (textareaRef.current.style.height = "auto");
  };

  const handleKeyDown = (e) => {
    // Ctrl/Cmd + Enter to translate
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      handleTranslate();
    }
    // Prevent exceed MAX_CHARS
    if (
      inputText.length >= MAX_CHARS &&
      e.key.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      e.preventDefault();
    }
  };

  const openToggle = () => {
    setOpen((s) => !s);
    setError("");
  };

  return (
    <div className="translate-container" aria-live="polite">
      <button
        className={`translate-toggle ${open ? "open" : ""}`}
        onClick={openToggle}
        aria-pressed={open}
        aria-label="Open translator"
        title="Translator (Ctrl/Cmd + Enter to translate)"
      >
        <FaLanguage size={20} />
      </button>

      {open && (
        <div className="translate-box" role="dialog" aria-label="Translator">
          <div className="translate-header">
            <h4>🌐 Translator</h4>
            <div className="translate-actions">
              <button
                className="small-icon"
                onClick={handleCopy}
                title="Copy output"
                aria-label="Copy output"
              >
                <FaCopy />
              </button>
              <button
                className="small-icon"
                onClick={handleClear}
                title="Clear"
                aria-label="Clear text"
              >
                <FaTrash />
              </button>
            </div>
          </div>

          <textarea
            ref={textareaRef}
            placeholder="Enter text to translate..."
            value={inputText}
            onChange={(e) =>
              setInputText(e.target.value.slice(0, MAX_CHARS))
            }
            onKeyDown={handleKeyDown}
            aria-label="Text to translate"
          />

          <div className="row">
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              aria-label="Target language"
            >
              {LANGS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>

            <button
              className="translate-btn"
              onClick={handleTranslate}
              disabled={!inputText.trim() || loading}
              aria-disabled={!inputText.trim() || loading}
            >
              {loading ? (
                <>
                  <FaSpinner className="spin" /> Translating...
                </>
              ) : (
                "Translate"
              )}
            </button>
          </div>

          <div className="meta-row">
            <small>{inputText.length}/{MAX_CHARS} chars</small>
            <small style={{ color: "#6b7280" }}>
              Tip: Ctrl/Cmd + Enter to translate
            </small>
          </div>

          {error && <div className="error-msg">{error}</div>}

          <div className="translated-output" tabIndex={0} aria-label="Translated text">
            {translatedText ? (
              <>
                <strong>Translated:</strong>
                <p>{translatedText}</p>
              </>
            ) : (
              <div className="placeholder">Translation will appear here.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TranslateBox;
