import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import ChatbotPage from "./ChatbotPage";
import Unauthorized from "./Unauthorized";
import PrivateRoute from "./PrivateRoute";
import { saveTokenInfo, saveLoginInfo, getToken, getLogin, getTokenFromCookie, getUserLoginValueFromCookie, clearCookies } from "../utils/cookie";
import { BASE_URL } from "../services/configService";

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [loadingMessage, setLoadingMessage] = useState("Initializing...");
  const navigate = useNavigate();

  const cookies_token = getToken();
  const cookies_login = getLogin();
  const cookie_access_token = getTokenFromCookie();
  const cookie_user_Login = getUserLoginValueFromCookie();

  const clearAuthCookies = () => {
    clearCookies();
    setIsAuthenticated(false);
    setUserDetails(null);
  };

  const handleLogout = () => {
    clearAuthCookies();
    // Replace current entry in history stack with unauthorized page
    window.history.replaceState(null, "", "/unauthorized");
    navigate("/unauthorized", { replace: true });
  };

  const getURLParams = () => {
    const params = new URLSearchParams(window.location.search);
    return {
      code: params.get("code"),
      login: params.get("login"),
    };
  };

  useEffect(() => {
    const login = async () => {
      const { code, login: urlLogin } = getURLParams();
      

      if (!code && !urlLogin) {
      
        if (cookies_login && cookies_token) {
          try {
            setLoadingMessage("Restoring session...");
            
            const response = await axios.post(
              `${BASE_URL}/api/login`,
              { EncryptedCred: cookie_user_Login },
              {
                headers: {
                  Authorization: `Bearer ${cookie_access_token}`,
                  "Content-Type": "application/json"
                }
              }
            );

            if (response.status === 200) {
              setUserDetails(response.data);
              setIsAuthenticated(true);
            } else {
              throw new Error("Session restoration failed");
            }
          } catch (error) {
            console.error("Session restoration error:", error);
            clearAuthCookies();
            setIsAuthenticated(false);
          }
        } else {
          setIsAuthenticated(false);
        }
        return;
      }

      if(!cookies_login && !cookies_token && !code && !urlLogin) {
        clearAuthCookies();
        setIsAuthenticated(false);
        return;
      }

      if (code && urlLogin) {
        try {
          setLoadingMessage("Authenticating...");
          const encodedLogin = encodeURIComponent(urlLogin);
          const tokenRes = await axios.get(`${BASE_URL}/api/token?Code=${code}`);
          const { access_token, expires } = tokenRes.data;

          setLoadingMessage("Logging in...");
          const loginRes = await axios.post(
            `${BASE_URL}/api/login`,
            { EncryptedCred: encodedLogin },
            {
              headers: {
                Authorization: `Bearer ${access_token}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (loginRes.status === 200) {
            setUserDetails(loginRes.data);
            setIsAuthenticated(true);
            saveTokenInfo(access_token, expires);
            saveLoginInfo(encodedLogin);
            window.history.replaceState({}, document.title, window.location.pathname);
          } else {
            setIsAuthenticated(false);
          }
        } catch (err) {
          console.error("Login error:", err);
          setIsAuthenticated(false);
        } 
      }
    };

    login();

    // Add popstate listener to handle back/forward navigation
    const handlePopState = () => {
      if (!isAuthenticated && window.location.pathname !== "/unauthorized") {
        window.history.replaceState(null, "", "/unauthorized");
        navigate("/unauthorized", { replace: true });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isAuthenticated, navigate]);

  if (isAuthenticated === null) {
    return (
      <div style={{
        position: "fixed",
        top: 0,
        left: 0,
        height: "100vh",
        width: "100vw",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        backgroundColor: "#f4f4f4",
        zIndex: 9999,
        fontFamily: "Poppins, sans-serif",
      }}>
        <div style={{
          width: "48px",
          height: "48px",
          border: "5px solid #ccc",
          borderTopColor: "#007bff",
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
          marginBottom: "20px"
        }} />
        <p style={{ fontSize: "20px", fontWeight: "500", color: "#333" }}>
          {loadingMessage}
        </p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

 return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to={isAuthenticated ? "/chat" : "/unauthorized"} replace />}
      />
      <Route
        path="/chat"
        element={
          <PrivateRoute isAuthenticated={isAuthenticated}>
            <ChatbotPage user={userDetails} onLogout={handleLogout} />
          </PrivateRoute>
        }
      />
      <Route
        path="/logout"
        element={
          <PrivateRoute isAuthenticated={isAuthenticated}>
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: 'white',
              fontFamily: "Poppins, sans-serif"
            }}>
              <div style={{ textAlign: 'center' }}>
                <h2>Logged Out Successfully</h2>
                <p>You will be redirected shortly...</p>
              </div>
            </div>
          </PrivateRoute>
        }
      />
      <Route path="/unauthorized" element={<Unauthorized />} />
    </Routes>
  );
};

export default App;