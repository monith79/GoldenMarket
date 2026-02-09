import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Header() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <header className="bg-gray-800 text-white p-4 shadow-md">
      <nav className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-yellow-500">Gold Market App</Link>
        <div>
          <Link to="/" className="px-3 py-2 rounded hover:bg-gray-700">Home</Link>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="px-3 py-2 rounded hover:bg-gray-700 ml-2">Dashboard</Link>
              <Link to="/profile" className="px-3 py-2 rounded hover:bg-gray-700 ml-2">Profile</Link> {/* New Profile Link */}
              <span className="px-3 py-2 text-gray-300">Welcome, {user?.username}</span>
              <button 
                onClick={logout} 
                className="px-3 py-2 rounded bg-red-600 hover:bg-red-700 ml-2"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 rounded hover:bg-gray-700 ml-2">Login</Link>
              <Link to="/register" className="px-3 py-2 rounded hover:bg-gray-700 ml-2">Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Header;
