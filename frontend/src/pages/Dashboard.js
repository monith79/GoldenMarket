import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMyAlerts, createAlert, deleteAlert, updateAlert } from '../services/api'; // Import updateAlert

function Dashboard() {
  const { user, isAuthenticated, token } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newAlertTargetPrice, setNewAlertTargetPrice] = useState('');
  const [newAlertAlertType, setNewAlertAlertType] = useState('above');
  const [alertCreationError, setAlertCreationError] = useState(null);

  // State for editing alerts
  const [editingAlertId, setEditingAlertId] = useState(null);
  const [editTargetPrice, setEditTargetPrice] = useState('');
  const [editAlertType, setEditAlertType] = useState('');
  const [editAlertStatus, setEditAlertStatus] = useState('');
  const [editError, setEditError] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchAlerts();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, token]);

  const fetchAlerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getMyAlerts();
      setAlerts(response.data);
    } catch (err) {
      console.error("Failed to fetch alerts:", err);
      setError("Failed to fetch alerts.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAlert = async (e) => {
    e.preventDefault();
    setAlertCreationError(null);
    if (!newAlertTargetPrice || isNaN(newAlertTargetPrice) || parseFloat(newAlertTargetPrice) <= 0) {
      setAlertCreationError("Please enter a valid target price.");
      return;
    }

    try {
      await createAlert({
        target_price: parseFloat(newAlertTargetPrice),
        alert_type: newAlertAlertType,
      });
      setNewAlertTargetPrice('');
      setAlertCreationError(null);
      fetchAlerts(); // Refresh alerts list
    } catch (err) {
      console.error("Failed to create alert:", err.response ? err.response.data : err);
      setAlertCreationError(err.response ? err.response.data.detail : "Failed to create alert.");
    }
  };

  const handleDeleteAlert = async (alertId) => {
    try {
      await deleteAlert(alertId);
      fetchAlerts(); // Refresh alerts list
    } catch (err) {
      console.error("Failed to delete alert:", err.response ? err.response.data : err);
      setError("Failed to delete alert.");
    }
  };

  const handleEditClick = (alert) => {
    setEditingAlertId(alert.id);
    setEditTargetPrice(alert.target_price);
    setEditAlertType(alert.alert_type);
    setEditAlertStatus(alert.status);
    setEditError(null);
  };

  const handleUpdateAlert = async (e) => {
    e.preventDefault();
    setEditError(null);
    if (!editTargetPrice || isNaN(editTargetPrice) || parseFloat(editTargetPrice) <= 0) {
      setEditError("Please enter a valid target price.");
      return;
    }

    try {
      await updateAlert(editingAlertId, {
        target_price: parseFloat(editTargetPrice),
        alert_type: editAlertType,
        status: editAlertStatus,
      });
      setEditingAlertId(null); // Exit edit mode
      fetchAlerts(); // Refresh alerts list
    } catch (err) {
      console.error("Failed to update alert:", err.response ? err.response.data : err);
      setEditError(err.response ? err.response.data.detail : "Failed to update alert.");
    }
  };

  if (loading && isAuthenticated) {
    return <div className="text-center p-4">Loading dashboard...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="p-4 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Access Denied</h1>
        <p className="text-gray-600">Please log in to view your personalized dashboard.</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Welcome to Your Dashboard, {user?.username}!</h1>

      <section className="mb-8 p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">Create New Gold Price Alert</h2>
        <form onSubmit={handleCreateAlert} className="flex flex-col md:flex-row items-center gap-4">
          <input
            type="number"
            step="0.01"
            placeholder="Target Price (e.g., 1900.50)"
            className="px-4 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-yellow-600 flex-grow"
            value={newAlertTargetPrice}
            onChange={(e) => setNewAlertTargetPrice(e.target.value)}
            required
          />
          <select
            className="px-4 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-yellow-600"
            value={newAlertAlertType}
            onChange={(e) => setNewAlertAlertType(e.target.value)}
          >
            <option value="above">Above</option>
            <option value="below">Below</option>
          </select>
          <button
            type="submit"
            className="px-6 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 flex-shrink-0"
          >
            Set Alert
          </button>
        </form>
        {alertCreationError && <p className="text-red-500 text-sm mt-2">{alertCreationError}</p>}
      </section>

      <section className="p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">Your Current Alerts</h2>
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        {alerts.length === 0 && !loading && !error && (
          <p className="text-gray-600">You have no active alerts. Create one above!</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {alerts.map((alert) => (
            <div key={alert.id} className="bg-gray-50 p-4 rounded-lg shadow-sm border border-gray-200">
              {editingAlertId === alert.id ? (
                // Edit form
                <form onSubmit={handleUpdateAlert}>
                  <p className="text-lg font-medium">Edit Alert:</p>
                  <label className="block text-sm">Target Price:</label>
                  <input
                    type="number"
                    step="0.01"
                    className="w-full px-2 py-1 border rounded-md mb-2"
                    value={editTargetPrice}
                    onChange={(e) => setEditTargetPrice(e.target.value)}
                    required
                  />
                  <label className="block text-sm">Alert Type:</label>
                  <select
                    className="w-full px-2 py-1 border rounded-md mb-2"
                    value={editAlertType}
                    onChange={(e) => setEditAlertType(e.target.value)}
                  >
                    <option value="above">Above</option>
                    <option value="below">Below</option>
                  </select>
                   <label className="block text-sm">Status:</label>
                  <select
                    className="w-full px-2 py-1 border rounded-md mb-2"
                    value={editAlertStatus}
                    onChange={(e) => setEditAlertStatus(e.target.value)}
                  >
                    <option value="active">Active</option>
                    <option value="triggered">Triggered</option>
                    <option value="inactive">Inactive</option>
                  </select>
                  {editError && <p className="text-red-500 text-sm mt-2">{editError}</p>}
                  <div className="flex justify-between mt-3">
                    <button
                      type="submit"
                      className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingAlertId(null)}
                      className="px-3 py-1 bg-gray-400 text-white text-sm rounded hover:bg-gray-500"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                // Display mode
                <>
                  <p className="text-lg font-medium">Target: <span className="font-bold">${alert.target_price.toFixed(2)}</span></p>
                  <p className="text-sm text-gray-700">Type: {alert.alert_type === 'above' ? 'Above' : 'Below'}</p>
                  <p className="text-sm text-gray-700">Status: <span className="capitalize">{alert.status}</span></p>
                  <p className="text-xs text-gray-500">Created: {new Date(alert.created_at).toLocaleDateString()}</p>
                  <div className="flex space-x-2 mt-3">
                    <button
                      onClick={() => handleEditClick(alert)}
                      className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteAlert(alert.id)}
                      className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
