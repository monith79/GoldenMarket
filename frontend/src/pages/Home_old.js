import React from 'react';
import GoldCard from '../components/GoldCard';
import PriceChart from '../components/PriceChart';
import useGoldPrice from '../hooks/useGoldPrice';

function Home() {
  const { currentPrice, historicalPrices, loading, error } = useGoldPrice();

  return (
    <div className="p-4">
      <h1 className="text-4xl font-extrabold text-gray-900 mb-6 text-center">Real-time Gold Market Overview</h1>
      
      {loading && <p className="text-center text-blue-600">Fetching gold prices...</p>}
      {error && <p className="text-center text-red-600">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-8">
        <GoldCard price={currentPrice} />
        <PriceChart historicalPrices={historicalPrices} />
      </div>

      <section className="mt-12 text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Stay Informed, Set Alerts!</h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Sign up or log in to your dashboard to set personalized price alerts and track your investments.
        </p>
        {/* Login/Registration calls to action would go here */}
      </section>
    </div>
  );
}

export default Home;