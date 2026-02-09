import React, { useEffect, useState } from "react";
import { Card, CardContent } from "../components/Card";
import { Button } from "../components/Button";
import { TrendingUp, RefreshCw } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"; // Re-added BarChart and related imports

import useGoldPrice from "../hooks/useGoldPrice";
import PriceChart from "../components/PriceChart";

// Unit conversion constants
// 1 troy ounce = 31.1035 g
// 1 Cambodian Damlung (Tael) = 1.2 troy ounces (as per user information)

export default function Home() {
  const { currentPrice, historicalPrices, loading, error, fetchPrices } = useGoldPrice();

  const [unit, setUnit] = useState("oz"); // 'oz' | 'tael'

  // Mock data for silver and platinum for now, as backend only supports gold
  const [otherPrices, setOtherPrices] = useState({
    silver: 28.5,   // USD / oz
    platinum: 980,  // USD / oz
  });
  const [updated, setUpdated] = useState(new Date().toLocaleTimeString()); // For silver/platinum mock updates

  // mock central bank gold purchase data (metric tons)
  const centralBankData = [
    { bank: "China (PBoC)", tons: 225 },
    { bank: "Turkey CB", tons: 160 },
    { bank: "India (RBI)", tons: 95 },
    { bank: "Russia CB", tons: 75 },
    { bank: "Kazakhstan CB", tons: 50 },
    { bank: "Poland NBP", tons: 48 },
    { bank: "Singapore MAS", tons: 40 },
    { bank: "Czech CNB", tons: 35 },
    { bank: "Uzbekistan CB", tons: 30 },
    { bank: "Qatar CB", tons: 25 },
  ];

  const convertPrice = (priceOz) => {
    if (unit === "tael") {
      const OZ_TO_CAMBODIAN_TAEL_FACTOR = 1.2;
      return priceOz * OZ_TO_CAMBODIAN_TAEL_FACTOR;
    }
    return priceOz;
  };

  const unitLabel = unit === "tael" ? "USD/Damlung (Tael)" : "USD/oz";

  const refreshOtherPrices = () => {
    const newOtherPrices = {
      silver: 26 + Math.random() * 5,
      platinum: 900 + Math.floor(Math.random() * 150),
    };
    setOtherPrices(newOtherPrices);
    setUpdated(new Date().toLocaleTimeString());
  };

  useEffect(() => {
    const interval = setInterval(refreshOtherPrices, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, [unit]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white p-6">
      <header className="max-w-6xl mx-auto mb-8 flex justify-between items-center">
        <h1 className="text-3xl font-bold text-yellow-700">Gold Market</h1>
        <div className="flex gap-2 items-center">
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="border rounded-md px-3 py-1 text-sm"
          >
            <option value="oz">Ounce (oz)</option>
            <option value="tael">Damlung (Tael)</option>
          </select>
          <Button onClick={() => { fetchPrices(); refreshOtherPrices(); }} className="flex gap-2 bg-blue-500 hover:bg-blue-600">
            <RefreshCw size={16} /> Refresh
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Gold Price Card */}
        <Card className="shadow-xl rounded-2xl">
          <CardContent className="p-6">
            <h2 className="text-lg text-gray-500">Gold Price ({unitLabel})</h2>
            {loading ? (
                <span className="text-2xl text-blue-500">Loading...</span>
            ) : error ? (
                <span className="text-2xl text-red-500">Error: {error}</span>
            ) : (
                <div className="flex items-center gap-2 mt-2">
                    <span className="text-4xl font-bold text-yellow-600">
                        ${currentPrice ? convertPrice(currentPrice.price_usd).toFixed(2) : 'N/A'}
                    </span>
                    <TrendingUp className="text-green-500" />
                </div>
            )}
            <p className="text-sm text-gray-400 mt-2">
                Updated at {currentPrice ? new Date(currentPrice.timestamp).toLocaleTimeString() : 'N/A'}
            </p>
          </CardContent>
        </Card>

        {/* Silver Price Card (still mock) */}
        <Card className="shadow-xl rounded-2xl">
          <CardContent className="p-6">
            <h2 className="text-lg text-gray-500">Silver Price ({unitLabel})</h2>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-4xl font-bold text-gray-600">
                ${convertPrice(otherPrices.silver).toFixed(2)}
              </span>
              <TrendingUp className="text-green-500" />
            </div>
            <p className="text-sm text-gray-400 mt-2">Updated at {updated}</p>
          </CardContent>
        </Card>

        {/* Platinum Price Card (still mock) */}
        <Card className="shadow-xl rounded-2xl">
          <CardContent className="p-6">
            <h2 className="text-lg text-gray-500">Platinum Price ({unitLabel})</h2>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-4xl font-bold text-indigo-600">
                ${convertPrice(otherPrices.platinum).toFixed(2)}
              </span>
              <TrendingUp className="text-green-500" />
            </div>
            <p className="text-sm text-gray-400 mt-2">Updated at {updated}</p>
          </CardContent>
        </Card>
      </main>

      <section className="max-w-6xl mx-auto mt-10 grid md:grid-cols-2 gap-6">
        {/* Gold Price Chart - uses our PriceChart component */}
        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold">Live Gold Price Chart</h2>
            <p className="text-xs text-gray-500">Unit: {unitLabel}</p>
            <div className="mt-4 h-60">
              <PriceChart historicalPrices={historicalPrices.map(p => ({
                  ...p,
                  price_usd: convertPrice(p.price_usd) // Apply unit conversion
              }))} />
            </div>
          </CardContent>
        </Card>

        {/* Central Bank Data - back to BarChart */}
        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold">Central Banks Buying Gold (Annual)</h2>
            <p className="text-sm text-gray-500 mt-1">Estimated gold purchases in metric tons</p>
            <div className="mt-4 h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={centralBankData} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
                  <XAxis dataKey="bank" angle={-45} textAnchor="end" interval={0} height={70} style={{fontSize: '10px'}}/>
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="tons" fill="#facc15" /> {/* Use a gold-like color */}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </section>

      <footer className="max-w-6xl mx-auto mt-12 text-center text-sm text-gray-400">
        © 2026 Gold Market App • Built with React, FastAPI, MongoDB
      </footer>
    </div>
  );
}