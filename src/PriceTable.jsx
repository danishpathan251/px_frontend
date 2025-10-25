import React from "react";

export default function PriceTable({ data }) {
  if (!data || data.length === 0)
    return <p className="text-gray-500">Waiting for market data...</p>;

  return (
    <table className="min-w-full border border-gray-300 text-sm">
      <thead>
        <tr className="bg-gray-100">
          <th className="border px-2 py-1">Instrument</th>
          <th className="border px-2 py-1">LTP</th>
          <th className="border px-2 py-1">Volume</th>
          <th className="border px-2 py-1">Change</th>
        </tr>
      </thead>
      <tbody>
        {data.map((item, i) => (
          <tr key={i} className="text-center">
            <td className="border px-2 py-1">{item.instrumentKey || "-"}</td>
            <td className="border px-2 py-1">{item.lastPrice || "-"}</td>
            <td className="border px-2 py-1">{item.volume || "-"}</td>
            <td className="border px-2 py-1">{item.change || "-"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
