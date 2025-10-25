import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:4000/api/auth"; // your backend auth route

export default function Login() {
  const [token, setToken] = useState("");
  const navigate = useNavigate();

  // 🔁 Handle OAuth redirect (token in URL after login)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const accessToken = urlParams.get("token");

    if (accessToken) {
      // ✅ Save token to localStorage for future use
      localStorage.setItem("upstock_token", accessToken);
      setToken(accessToken);

      // 🧭 Redirect to dashboard after successful OAuth
      window.history.replaceState({}, document.title, "/dashboard");
      navigate("/dashboard");
    }
  }, [navigate]);

  // 🔑 Start OAuth flow
  const handleLogin = () => {
    window.location.href = `${API_BASE}/login`;
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <h1 className="text-2xl font-bold mb-6">Upstox Feed Login</h1>

      <div className="bg-white p-6 rounded shadow-md w-[320px] text-center">
        <p className="text-gray-600 mb-4">
          Click below to connect your Upstox account and fetch live market data.
        </p>

        <button
          onClick={handleLogin}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded w-full transition"
        >
          Connect with Upstox
        </button>
      </div>
    </div>
  );
}
