import { createContext, useContext, useState, useEffect } from "react";
import { login as loginAPI } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("adminToken"));

  const login = async (password) => {
    const { token: t } = await loginAPI(password);
    localStorage.setItem("adminToken", t);
    setToken(t);
  };

  const logout = () => {
    localStorage.removeItem("adminToken");
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ token, login, logout, isAuth: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
