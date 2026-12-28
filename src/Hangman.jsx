
import { useState, useEffect, useRef, useContext } from "react";
import { generate } from "random-words";
import { PlayerContext } from "./PlayerContext";

export default function Hangman() {
  const { username, logout } = useContext(PlayerContext);
  const canvasRef = useRef(null);

  const [targetWord, setTargetWord] = useState("");
  const [definition, setDefinition] = useState("");
  const [loading, setLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const [usedLetters, setUsedLetters] = useState([]);
  const [letterGuess, setLetterGuess] = useState("");
  const [wordGuess, setWordGuess] = useState("");

  const [attempts, setAttempts] = useState(0);
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [result, setResult] = useState("");
  const [message, setMessage] = useState("");
  const [score, setScore] = useState(0);

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("hangmanScores")) || [];
    } catch {
      return [];
    }
  });

  const startRound = async () => {
    const word = generate({
      minLength: 5,
      maxLength: 8,
    }).toLowerCase();

    setTargetWord(word);
    setDefinition("");
    setUsedLetters([]);
    setLetterGuess("");
    setWordGuess("");
    setAttempts(0);
    setWrongGuesses(0);
    setResult("");
    setMessage("");
    setScore(0);
    setIsError(false);
    setLoading(true);

    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`
      );

      if (!response.ok) {
        throw new Error("Dictionary lookup failed");
      }

      const data = await response.json();

      setDefinition(
        data[0].meanings[0].definitions[0].definition
      );
    } catch {
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    startRound();
  }, []);

  // Draw the Hangman
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#34495e";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";

    const drawLine = (x1, y1, x2, y2) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    // Gallows
    drawLine(20, 230, 120, 230);
    drawLine(50, 230, 50, 20);
    drawLine(50, 20, 150, 20);
    drawLine(150, 20, 150, 50);

    // Head
    if (wrongGuesses >= 1) {
      ctx.beginPath();
      ctx.arc(150, 70, 20, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Body
    if (wrongGuesses >= 2) {
      drawLine(150, 90, 150, 150);
    }

    // Left arm
    if (wrongGuesses >= 3) {
      drawLine(150, 110, 120, 135);
    }

    // Right arm
    if (wrongGuesses >= 4) {
      drawLine(150, 110, 180, 135);
    }

    // Left leg
    if (wrongGuesses >= 5) {
      drawLine(150, 150, 125, 190);
    }

    // Right leg
    if (wrongGuesses >= 6) {
      drawLine(150, 150, 175, 190);
    }
  }, [wrongGuesses]);

  // Finish the round and save the score
  const finishRound = (won, totalAttempts, totalWrong) => {
    const finalScore = won
      ? Math.max(0, 100 - totalAttempts * 3 - totalWrong * 10)
      : 0;

    setResult(won ? "win" : "lose");
    setScore(finalScore);

    const record = {
      username,
      word: targetWord,
      score: finalScore,
      attempts: totalAttempts,
      wrongGuesses: totalWrong,
    };

    const updatedHistory = [...history, record];

    setHistory(updatedHistory);

    localStorage.setItem(
      "hangmanScores",
      JSON.stringify(updatedHistory)
    );
  };

  // Guess a single letter
  const guessLetter = (e) => {
    e.preventDefault();

    if (result || loading || isError) return;

    const letter = letterGuess.trim().toLowerCase();

    if (!/^[a-z]$/.test(letter)) {
      setMessage("Please enter a valid letter.");
      return;
    }

    if (usedLetters.includes(letter)) {
      setMessage("You already guessed this letter.");
      return;
    }

    const newLetters = [...usedLetters, letter];
    const newAttempts = attempts + 1;

    setUsedLetters(newLetters);
    setAttempts(newAttempts);
    setLetterGuess("");

    if (targetWord.includes(letter)) {
      setMessage("Correct letter!");

      const allRevealed = targetWord
        .split("")
        .every((char) => newLetters.includes(char));

      if (allRevealed) {
        finishRound(true, newAttempts, wrongGuesses);
      }
    } else {
      const newWrong = wrongGuesses + 1;

      setWrongGuesses(newWrong);
      setMessage("Incorrect letter!");

      if (newWrong >= 6) {
        finishRound(false, newAttempts, newWrong);
      }
    }
  };

  // Guess the entire word
  const guessWord = (e) => {
    e.preventDefault();

    if (result || loading || isError) return;

    const word = wordGuess.trim().toLowerCase();

    if (!/^[a-z]+$/.test(word)) {
      setMessage("Please enter a valid word.");
      return;
    }

    const newAttempts = attempts + 1;

    setAttempts(newAttempts);
    setWordGuess("");

    if (word === targetWord) {
      setMessage("Correct word!");
      finishRound(true, newAttempts, wrongGuesses);
    } else {
      const newWrong = wrongGuesses + 1;

      setWrongGuesses(newWrong);
      setMessage("Incorrect word!");

      if (newWrong >= 6) {
        finishRound(false, newAttempts, newWrong);
      }
    }
  };

  return (
    <div className="game-container">

      <div className="game-header">
        <h1>Hangman Game</h1>

        <div className="player-info">
          <span>Player: {username}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      <div className="game-content">

        <div className="drawing-section">
          <canvas
            ref={canvasRef}
            width={220}
            height={250}
          />

          <div className="hint-section">
            <h3>Dictionary Hint</h3>

            {loading ? (
              <p>Loading hint...</p>
            ) : isError ? (
              <div>
                <p>Unable to load the dictionary hint.</p>

                <button onClick={startRound}>
                  Try Another Word
                </button>

                <button onClick={() => setIsError(false)}>
                  Play Without Hint
                </button>
              </div>
            ) : (
              <p>{definition || "No hint available."}</p>
            )}

            <p>Attempts: {attempts}</p>
            <p>Remaining lives: {6 - wrongGuesses}/6</p>
          </div>
        </div>

        <hr />

        <div className="word-section">
          <label>Word</label>

          <div className="letter-boxes">
            {targetWord.split("").map((letter, index) => (
              <div className="letter-box" key={index}>
                {usedLetters.includes(letter) || result
                  ? letter.toUpperCase()
                  : ""}
              </div>
            ))}
          </div>
        </div>

        <form className="guess-row" onSubmit={guessLetter}>
          <label>Guess Letter</label>

          <input
            className="letter-input"
            type="text"
            maxLength={1}
            value={letterGuess}
            onChange={(e) => setLetterGuess(e.target.value)}
            disabled={Boolean(result) || loading || isError}
          />

          <button
            type="submit"
            disabled={Boolean(result) || loading || isError}
          >
            Guess
          </button>
        </form>

        <form className="guess-row" onSubmit={guessWord}>
          <label>Guess Word</label>

          <input
            className="word-input"
            type="text"
            value={wordGuess}
            onChange={(e) => setWordGuess(e.target.value)}
            disabled={Boolean(result) || loading || isError}
          />

          <button
            type="submit"
            disabled={Boolean(result) || loading || isError}
          >
            Guess
          </button>
        </form>

        <p>
          <strong>Used letters: </strong>
          {usedLetters.join(", ") || "None"}
        </p>

        <p className="message">{message}</p>

        {result && (
          <div className="result-section">
            <h2 className={result === "win" ? "win" : "lose"}>
              {result === "win" ? "You Win!" : "You Lose!"}
            </h2>

            <p>The word was: <strong>{targetWord}</strong></p>
            <p>Your score: {score}</p>

            <button onClick={startRound}>
              Play Again
            </button>
          </div>
        )}

        <hr />

        <h3>Score History</h3>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Word</th>
                <th>Score</th>
                <th>Attempts</th>
                <th>Wrong Guesses</th>
              </tr>
            </thead>

            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan={5}>No scores yet.</td>
                </tr>
              ) : (
                history.map((record, index) => (
                  <tr key={index}>
                    <td>{record.username}</td>
                    <td>{record.word}</td>
                    <td>{record.score}</td>
                    <td>{record.attempts}</td>
                    <td>{record.wrongGuesses}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
