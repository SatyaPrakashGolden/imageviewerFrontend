import React, { useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthContext } from "./context/Auth";
import ImageViewer from "./components/imageviewer/ImageViewer";
import Login from "./components/login/login";
import Register from "./components/register/register";
import ProtectedRoute from "./components/ProtectedRoute";

const App = () => {
  const { currentUser } = useContext(AuthContext);

  return (
    <Router>
      <Routes>
        {/* 🟢 Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* 🔒 Protected Route */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <ImageViewer />
            </ProtectedRoute>
          }
        />

        {/* Redirect unknown routes */}
        <Route path="*" element={<Navigate to={currentUser ? "/" : "/login"} replace />} />
      </Routes>
    </Router>
  );
};

export default App;
