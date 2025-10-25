import React, { useState, useEffect } from "react";
import axios from "axios";

const StockSearchDropdown = () => {
  const [query, setQuery] = useState("");
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("upstox_token"); // access_token from login

  useEffect(() => {
    if (!query) {
      setStocks([]);
      return;
    }

    const fetchStocks = async () => {
      setLoading(true);
      try {
          const res = await axios.get(`http://localhost:4000/api/auth/search?query=${encodeURIComponent(query)}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

        // Upstox response: filter max 10 stocks
        // const stockList = res.data?.stocks?.slice(0, 10) || [];
        setStocks(res.data);

      } catch (err) {
        console.error("Stock search failed:", err.response?.data || err.message);
        setStocks([]);
      } finally {
        setLoading(false);
      }
    };

    // Delay search for 300ms debounce
    const timeoutId = setTimeout(fetchStocks, 300);
    return () => clearTimeout(timeoutId);

  }, [query, token]);

  return (
    <div className="relative w-64">
      <input
        type="text"
        placeholder="Search stocks..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="border p-2 w-full"
      />

      {loading && <div className="absolute bg-white border w-full mt-1 p-2">Loading...</div>}

      {stocks.length > 0 && (
        <ul className="absolute bg-white border w-full mt-1 max-h-60 overflow-auto z-10">
          {stocks.map((stock) => (
            <li
              key={stock.name}
              className="p-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => {
                setQuery(stock.name); // select stock
                setStocks([]); // close dropdown
              }}
            >
              {stock.name} ({stock?.symbol})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default StockSearchDropdown;
