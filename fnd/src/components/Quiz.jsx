import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Quiz.css";
import Footer from "./Footer";

const Quiz = () => {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        // ✅ Fetch questions from both Politics and History categories
        const response = await axios.get(
          "https://the-trivia-api.com/v2/questions?limit=10&categories=politics,history"
        );

        const data = response.data.map((q) => {
          const options = [...q.incorrectAnswers];
          const randomIndex = Math.floor(Math.random() * (options.length + 1));
          options.splice(randomIndex, 0, q.correctAnswer);
          return {
            question: q.question.text,
            correct_answer: q.correctAnswer,
            options,
          };
        });

        setQuestions(data);
      } catch (err) {
        console.error("Failed to fetch questions", err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  const handleAnswer = (answer) => {
    if (selected !== null) return; // prevent multiple clicks
    setSelected(answer);
    setAnswered((prev) => prev + 1);

    if (answer === questions[currentIndex].correct_answer) {
      setScore((prev) => prev + 1);
    }

    setTimeout(() => {
      setSelected(null);
      setCurrentIndex((prev) => prev + 1);
    }, 1200);
  };

  // Loading state
  if (loading) return <div className="quiz-status">Loading quiz...</div>;

  // If no questions were fetched
  if (!loading && questions.length === 0) {
    return (
      <div className="quiz-status">
        <h2>⚠️ No Questions Available</h2>
        <button className="restart-btn" onClick={() => window.location.reload()}>
          🔄 Try Again
        </button>
      </div>
    );
  }

  // Start screen
  if (!started) {
    return (
      <>
        <div className="quiz-intro">
          <h1>Ready for the Quiz?</h1>
          <p>You’ll be answering {questions.length} thought-provoking questions to test your knowledge.</p>
          <button className="start-btn" onClick={() => setStarted(true)}>
            🚀 Start Quiz
          </button>
        </div>
      </>
    );
  }

  // When quiz is finished
  if (questions.length > 0 && currentIndex >= questions.length)
    return (
      <>
        <div className="quiz-finish">
          <h2>🎉 Quiz Completed!</h2>
          <p>
            Your Score: {score} / {questions.length}
          </p>
          <p>
            Accuracy:{" "}
            {questions.length > 0
              ? Math.round((score / questions.length) * 100)
              : 0}
            %
          </p>
          <button className="restart-btn" onClick={() => window.location.reload()}>
            🔄 Play Again
          </button>
        </div>
        {/* Footer provided by Layout */}
      </>
    );

  const currentQ = questions[currentIndex];

  const progressPct = questions.length > 0 ? Math.round((currentIndex / questions.length) * 100) : 0;

  return (
    <>
      <div className="quiz-container">
        {/* Sidebar */}
        <div className="quiz-sidebar">
          <p><b>Score:</b> {score}</p>
          <p><b>Answered:</b> {answered}</p>
          <p>
            <b>Accuracy:</b>{" "}
            {answered > 0 ? Math.round((score / answered) * 100) : 0}%
          </p>
        </div>

        {/* Question Section */}
        <div className="quiz-card">
          <div className="quiz-header">
            <div>
              <div className="quiz-title">Question {currentIndex + 1} of {questions.length}</div>
              <div className="quiz-sub">Category: Politics & History</div>
              <div className="progress">
                <div className="progress-bar" style={{ width: `${progressPct}%` }}></div>
              </div>
            </div>
            <div className="quiz-sub">{progressPct}%</div>
          </div>

          <h2 dangerouslySetInnerHTML={{ __html: currentQ.question }} />
          <div className="quiz-options">
            {currentQ.options.map((option, i) => (
              <button
                key={i}
                className={`option-btn 
                  ${
                    selected === option
                      ? option === currentQ.correct_answer
                        ? "correct"
                        : "wrong"
                      : ""
                  }`}
                onClick={() => handleAnswer(option)}
                disabled={selected !== null}
              >
                {option}
              </button>
            ))}
          </div>
          <button
            className="skip-btn"
            onClick={() => setCurrentIndex((prev) => prev + 1)}
          >
            Skip
          </button>
        </div>
      </div>
    </>
  );
};

export default Quiz;
