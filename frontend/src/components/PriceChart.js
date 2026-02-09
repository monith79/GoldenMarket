import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

function PriceChart({ historicalPrices }) {
  if (!historicalPrices || historicalPrices.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-xl mt-8 text-center text-gray-700">
        No historical data available.
      </div>
    );
  }

  // Format data for Recharts
  // Ensure data is sorted by timestamp for correct chart display
  const sortedData = [...historicalPrices].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  const chartData = sortedData.map(price => ({
    name: new Date(price.timestamp).toLocaleDateString(),
    'Gold Price (USD)': price.price_usd,
  }));

  return (
    <div className="bg-white p-6 rounded-lg shadow-xl mt-8">
      <h2 className="text-2xl font-semibold mb-4 text-gray-800 text-center">Gold Price Trend (Last {historicalPrices.length} Days)</h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={chartData}
          margin={{
            top: 5, right: 30, left: 20, bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis domain={['auto', 'auto']} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="Gold Price (USD)" stroke="#FFD700" activeDot={{ r: 8 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default PriceChart;