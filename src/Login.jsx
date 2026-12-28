import { useState, useContext } from "react";
import { PlayerContext } from "./PlayerContext";
import { useNavigate } from "react-router-dom";

function Login() {
  const [name, setName] = useState("");
  const { login } = useContext(PlayerContext);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    if (name.trim() === "") return;

    login(name.trim());
    navigate("/game");
  };

  return (
    <div className="login-container">
      <form className="login-box" onSubmit={handleLogin}>
        <h1>Hangman Game</h1>
        <p>Enter your username to start playing.</p>

        <label htmlFor="username">Username</label>

        <input
          id="username"
          type="text"
          placeholder="Enter username"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default Login;