import { createContext, useEffect, useState } from "react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;
export const AuthContext = createContext();

export const AuthContextProvider = ({ children }) => {
  const storedUser = localStorage.getItem("user");
  const initialUser = storedUser ? JSON.parse(storedUser) : null;

  const [currentUser, setCurrentUser] = useState(initialUser);

  const login = async (inputs) => {
    try {
      console.log("----------->",(`${API_URL}/users/login`))
      const res = await axios.post(`${API_URL}/users/login`, inputs);

      if (res.status === 200 || res.status === 201) {
        const { token, user } = res.data;
        localStorage.setItem("jwttoken", token);
        localStorage.setItem("userid", user.id);
        localStorage.setItem("user", JSON.stringify(user));
        setCurrentUser(user);
      }
    } catch (error) {
      console.error("❌ Login failed:", error);
      throw error;
    }
  };

  // ✅ REGISTER FUNCTION
  const register = async (inputs) => {
    try {
      const res = await axios.post(`${API_URL}/users/register`, inputs);

      if (res.status === 200 || res.status === 201) {
        const { token, user } = res.data;

        localStorage.setItem("jwttoken", token);
        localStorage.setItem("userid", user.id);
        localStorage.setItem("user", JSON.stringify(user));

        setCurrentUser(user);
      }
    } catch (error) {
      console.error("❌ Registration failed:", error);
      throw error;
    }
  };

  // ✅ LOGOUT FUNCTION
  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("jwttoken");
    localStorage.removeItem("userid");
    setCurrentUser(null);
  };

  // ✅ Keep user synced with localStorage
  useEffect(() => {
    if (currentUser && typeof currentUser === "object") {
      localStorage.setItem("user", JSON.stringify(currentUser));
    }
  }, [currentUser]);

  const contextValue = {
    currentUser,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};
