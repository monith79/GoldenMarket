import React from 'react';

function GoldCard({ price }) {
  if (!price) {
    return <div className="p-4 bg-yellow-100 rounded-lg shadow-md text-center text-gray-700">Loading Gold Price...</div>;
  }

  return (
    <div className="p-6 bg-yellow-400 rounded-lg shadow-xl text-center text-gray-800">
      <h2 className="text-2xl font-semibold mb-2">Current Gold Price</h2>
      <p className="text-5xl font-bold">${price.price_usd.toFixed(2)}</p>
      <p className="text-lg mt-2">per ounce (USD)</p>
      <p className="text-sm text-gray-700 mt-1">Last updated: {new Date(price.timestamp).toLocaleTimeString()}</p>
    </div>
  );
}

export default GoldCard;
