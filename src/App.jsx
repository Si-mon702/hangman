import { useContext } from "react";
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { PlayerProvider, PlayerContext } from "./PlayerContext";
import Login from "./Login";
import Hangman from "./Hangman";
import "./App.css";

function AppRoutes() {
  const { isLoggedIn } = useContext(PlayerContext);

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate to={isLoggedIn ? "/game" : "/login"} replace />
        }
      />

      <Route
        path="/login"
        element={
          isLoggedIn ? <Navigate to="/game" replace /> : <Login />
        }
      />

      <Route
        path="/game"
        element={
          isLoggedIn ? <Hangman /> : <Navigate to="/login" replace />
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <PlayerProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </PlayerProvider>
  );
}

export default App;