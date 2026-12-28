import { createContext, useState } from "react";

export const PlayerContext = createContext();

export function PlayerProvider({ children }) {
  const [username, setUsername] = useState(
    localStorage.getItem("username") || ""
  );

  const login = (name) => {
    localStorage.setItem("username", name);
    setUsername(name);
  };

  const logout = () => {
    localStorage.removeItem("username");
    setUsername("");
  };

  return (
    <PlayerContext.Provider
      value={{
        username,
        isLoggedIn: Boolean(username),
        login,
        logout,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}