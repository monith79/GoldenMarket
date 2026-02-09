import { useState, useEffect, useCallback } from 'react';
import { getCurrentGoldPrice, getHistoricalGoldPrices } from '../services/api';

const useGoldPrice = (refreshInterval = 60000) => { // refresh every 60 seconds
  const [currentPrice, setCurrentPrice] = useState(null);
  const [historicalPrices, setHistoricalPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPrices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [currentRes, historicalRes] = await Promise.all([
        getCurrentGoldPrice(),
        getHistoricalGoldPrices(),
      ]);
      setCurrentPrice(currentRes.data);
      setHistoricalPrices(historicalRes.data);
    } catch (err) {
      console.error("Error fetching gold prices:", err);
      setError("Failed to fetch gold prices.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrices(); // Fetch immediately on component mount

    const intervalId = setInterval(fetchPrices, refreshInterval); // Set up refresh interval

    return () => clearInterval(intervalId); // Clear interval on unmount
  }, [fetchPrices, refreshInterval]);

  return { currentPrice, historicalPrices, loading, error, fetchPrices };
};

export default useGoldPrice;
