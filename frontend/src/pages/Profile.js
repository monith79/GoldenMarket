import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMe, updateUserProfile } from '../services/api'; // Assuming updateUserProfile will be added

function Profile() {
  const { user, isAuthenticated, loading, setUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      setUsername(user.username);
      setEmail(user.email);
      setProfileLoading(false);
    } else if (!isAuthenticated && !loading) {
      setProfileLoading(false);
    }
  }, [user, isAuthenticated, loading]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileError(null);
    setUpdateSuccess(false);

    try {
      const updatedUser = await updateUserProfile({ username, email }); // Need to implement updateUserProfile in api.js
      setUser(updatedUser.data); // Update user context with new data
      setIsEditing(false);
      setUpdateSuccess(true);
    } catch (err) {
      console.error("Failed to update profile:", err.response ? err.response.data : err);
      setProfileError(err.response ? err.response.data.detail : "Failed to update profile.");
    }
  };

  if (loading || profileLoading) {
    return <div className="text-center p-4">Loading profile...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="p-4 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Access Denied</h1>
        <p className="text-gray-600">Please log in to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">User Profile</h1>

      <div className="bg-white p-6 rounded-lg shadow-md max-w-md mx-auto">
        {updateSuccess && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">
            Profile updated successfully!
          </div>
        )}
        {profileError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
            {profileError}
          </div>
        )}

        {isEditing ? (
          <form onSubmit={handleUpdateProfile}>
            <div className="mb-4">
              <label htmlFor="username" className="block text-gray-700 text-sm font-bold mb-2">Username:</label>
              <input
                type="text"
                id="username"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="mb-4">
              <label htmlFor="email" className="block text-gray-700 text-sm font-bold mb-2">Email:</label>
              <input
                type="email"
                id="email"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="flex items-center justify-between">
              <button
                type="submit"
                className="bg-yellow-500 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div>
            <p className="mb-2"><span className="font-bold">Username:</span> {user?.username}</p>
            <p className="mb-2"><span className="font-bold">Email:</span> {user?.email}</p>
            <p className="mb-2 text-sm text-gray-600"><span className="font-bold">Member Since:</span> {new Date(user?.created_at).toLocaleDateString()}</p>
            <button
              onClick={() => setIsEditing(true)}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline mt-4"
            >
              Edit Profile
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;