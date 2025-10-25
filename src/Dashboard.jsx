import React, { useEffect, useState, useRef } from "react";
import PriceTable from "./PriceTable";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:4000/api/auth";
export default function Dashboard() {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState("Connecting...");
  const wsRef = useRef(null);
  const navigate = useNavigate();

  const instruments = ["NSE_INDEX|Nifty Bank", "NSE_INDEX|Nifty 50"];

  useEffect(() => {
    const token = localStorage.getItem("upstock_token");
    if (!token) {
      navigate("/");
      return;
    }

    const ws = new WebSocket("ws://localhost:4000");
    wsRef.current = ws;

    ws.onopen = () => {
      setStatus("Connected to backend");
      ws.send(
        JSON.stringify({
          action: "init",
          token,
          instruments,
        })
      );
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("WS DATA:", data);
        if (data.from === "upstox" && data.payload) {
          setMessages((prev) => [...prev.slice(-20), data.payload]);
        } else if (data.error) {
          console.error("Error:", data);
        }
      } catch (e) {
        console.error("Parse error:", e);
      }
    };

    ws.onclose = () => setStatus("Disconnected");
    ws.onerror = (err) => console.error("WebSocket Error:", err);

    return () => ws.close();
  }, []);

  const placeOrder = async () => {
  const accessToken = localStorage.getItem('upstock_token');
  const payload = {
    accessToken,
    instrumentKey: 'NSE_EQ|RELIANCE',
    transactionType: 'BUY',
    quantity: 1,
    price: 2500,
    orderType: 'LIMIT'
  };

  const res = await fetch(`${API_BASE}/order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  console.log(data);
};


  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">Upstox Live Feed</h1>
        <span className="text-sm text-gray-600">{status}</span>
      </div>

      <PriceTable data={messages} />

      <button
        onClick={placeOrder}
        className="mt-6 bg-sky-500 text-white px-4 py-2 rounded m-2"
      >
        Order
      </button>
       <button
        onClick={() => {
          localStorage.removeItem("upstock_token");
          navigate("/");
        }}
        className="mt-6 bg-red-500 text-white px-4 py-2 rounded m-2"
      >
        Logout
      </button>
    </div>
  );
}
