import fs from "fs";
import path from "path";

export default function handler(req, res) {
  try {
    // Allow only POST
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const { symbol } = req.body;

    if (!symbol) {
      return res.status(400).json({ error: "Stock symbol is required" });
    }

    // Load data safely
    const dataPath = path.join(process.cwd(), "data", "stocks.json");

    if (!fs.existsSync(dataPath)) {
      return res.status(500).json({ error: "Data file not found" });
    }

    const rawData = fs.readFileSync(dataPath, "utf-8");
    const stocks = JSON.parse(rawData);

    const stock = stocks.find(
      (s) => s.symbol.toUpperCase() === symbol.toUpperCase()
    );

    if (!stock) {
      return res.status(404).json({ error: "Stock not found" });
    }

    // -------------------------
    // SIMPLE & SAFE SCORING LOGIC
    // -------------------------

    let businessQuality = "Weak";
    if (stock.roe >= 15) businessQuality = "Strong";
    else if (stock.roe >= 8) businessQuality = "Average";

    let valuation =
      stock.pe <= stock.sector_pe ? "Fair" : "Expensive";

    let riskLevel =
      stock.debt_equity > 1.5 || stock.eps_growth < 0
        ? "High"
        : "Moderate";

    let verdict =
      riskLevel === "High" && valuation === "Expensive"
        ? "Avoid at current price"
        : "Requires caution";

    // -------------------------
    // HUMAN-FRIENDLY EXPLANATION
    // -------------------------

    const explanation = `
This company shows ${businessQuality.toLowerCase()} business quality based on its profitability.
The stock appears ${valuation.toLowerCase()} when compared with similar companies in the same sector.
Overall risk is assessed as ${riskLevel.toLowerCase()}, mainly influenced by debt levels and recent earnings trends.

This information is intended to help investors understand downside risk and may not be suitable for everyone.
`.trim();

    // -------------------------
    // RESPONSE
    // -------------------------

    return res.status(200).json({
      symbol: stock.symbol,
      business: businessQuality,
      valuation,
      risk: riskLevel,
      verdict,
      explanation,
    });

  } catch (error) {
    console.error("API ERROR:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
