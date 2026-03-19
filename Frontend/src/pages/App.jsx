import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ChatbotPage from "./ChatbotPage";

const App = () => {
  return (
    <Routes>
      {/* Default route redirects to chatbot */}
      <Route path="/" element={<Navigate to="/chat" replace />} />

      {/* Chatbot page — no auth required */}
      <Route path="/chat" element={<ChatbotPage />} />

      {/* Catch-all for invalid URLs */}
      <Route
        path="*"
        element={
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              height: "100vh",
              fontFamily: "Poppins, sans-serif",
              color: "#333",
            }}
          >
            <h2>404 - Page Not Found</h2>
            <a href="/chat" style={{ color: "#007bff", marginTop: "10px" }}>
              Go to Chat
            </a>
          </div>
        }
      />
    </Routes>
  );
};

export default App;
