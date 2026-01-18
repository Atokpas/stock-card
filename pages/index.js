import { useState } from "react";

export default function Home() {
  const [symbol, setSymbol] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function analyzeStock() {
    setError("");
    setResult(null);

    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ symbol }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Something went wrong");
      return;
    }

    setResult(data);
  }

  return (
    <main style={{ padding: 40, fontFamily: "Arial" }}>
      <h1>NEPSE Stock Health Check</h1>
      <p>Decision support — not investment advice.</p>

      <input
        placeholder="Enter stock symbol (e.g. NABIL)"
        value={symbol}
        onChange={(e) => setSymbol(e.target.value)}
        style={{ padding: 10, marginRight: 10 }}
      />

      <button onClick={analyzeStock} style={{ padding: 10 }}>
        Check Stock
      </button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {result && (
        <div style={{ marginTop: 30,
          padding: 20,
  border: "1px solid #ddd",
  borderRadius: 8
         }}>
          <h2>{result.symbol}</h2>

          <p><b>Business Quality:</b> {result.business}</p>
          <p><b>Valuation:</b> {result.valuation}</p>
          <p><b>Risk Level:</b> {result.risk}</p>
          <p><b>Verdict:</b> {result.verdict}</p>

          <hr />

          <p>{result.explanation}</p>
        </div>
      )}

      <hr style={{ marginTop: 40 }} />

      <p style={{ fontSize: 12, color: "#666" }}>
        This platform provides informational analysis only and does not
        constitute investment advice.
      </p>
    </main>
  );
}
