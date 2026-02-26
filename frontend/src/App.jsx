import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import Home from './components/Home';
import Login from './components/Login';
import Register from './components/Register';
import FarmerDashboard from './components/FarmerDashboard';
import SarpanchDashboard from './components/SarpanchDashboard';
import { NewsProvider } from './components/NewsContext.jsx';

// ErrorDisplay component to handle location context
const ErrorDisplay = () => {
  const location = useLocation();
  const [error, setError] = useState(null);

  useEffect(() => {
    setError(window.appError || null);
  }, [location]);

  return error && location.pathname !== '/login' && location.pathname !== '/register' ? (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-500 text-white p-2 rounded shadow-md z-50" role="alert">
      {error}
      <button onClick={() => setError(null)} className="ml-2 text-white hover:underline">Dismiss</button>
    </div>
  ) : null;
};

function App() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      console.log('App: Found stored token on load:', token);
      try {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser && (parsedUser.id || parsedUser._id) && parsedUser.role) { // Allow _id as fallback
          setUser(parsedUser);
          console.log('App: User loaded from localStorage:', parsedUser);
        } else {
          console.warn('App: Invalid user data format, attempting to reload:', parsedUser);
          // Do not clear localStorage immediately; try to recover
          setUser(null); // Keep user null but retain data for debugging
        }
      } catch (e) {
        console.error('App: Failed to parse stored user, retaining for debug:', e);
        setUser(null); // Keep null but avoid clearing to trace issue
      }
    } else {
      console.log('App: No token or user found in localStorage on load');
      setUser(null);
    }
  }, []);

  const handleLogin = (userData) => {
    console.log('App: handleLogin received userData:', userData);
    if (!userData || !userData.token || !userData.id && !userData._id || !userData.role) {
      console.error('App: No token or invalid userData', userData);
      setError('Login failed: Invalid response from server');
      return;
    }
    const updatedUserData = { ...userData, id: userData.id || userData._id }; // Normalize ID
    setUser(updatedUserData); // Update state
    setError(null);
    localStorage.setItem('user', JSON.stringify(updatedUserData)); // Save with normalized ID
    localStorage.setItem('token', updatedUserData.token); // Ensure token is saved
    console.log('App: Token stored in localStorage, redirecting to:', updatedUserData.role === 'farmer' ? '/farmer' : '/sarpanch');
    window.appError = null;
  };

  const handleLogout = () => {
    setUser(null);
    setError(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    console.log('App: User logged out, token removed from localStorage');
    window.appError = null;
  };

  useEffect(() => {
    window.appError = error;
  }, [error]);

  return (
    <NewsProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 relative">
          <ErrorDisplay />
          <Routes>
            <Route
              path="/"
              element={!user ? <Home /> : <Navigate to={user.role === 'farmer' ? '/farmer' : '/sarpanch'} replace />}
            />
            <Route
              path="/login"
              element={!user ? <Login onLogin={handleLogin} /> : <Navigate to={user.role === 'farmer' ? '/farmer' : '/sarpanch'} replace />}
            />
            <Route
              path="/register"
              element={!user ? <Register onError={(message) => setError(message)} /> : <Navigate to={user.role === 'farmer' ? '/farmer' : '/sarpanch'} replace />}
            />
            <Route
              path="/farmer"
              element={user && user.role === 'farmer' ? (
                <div>
                  <nav className="bg-blue-600 p-4 text-white flex justify-between">
                    <h1 className="text-lg font-bold">Village Document Management</h1>
                    <button onClick={handleLogout} className="hover:underline">
                      Logout
                    </button>
                  </nav>
                  <FarmerDashboard user={user} />
                </div>
              ) : <Navigate to="/login" replace />}
            />
            <Route
              path="/sarpanch"
              element={user && user.role === 'sarpanch' ? (
                <div>
                  <nav className="bg-blue-600 p-4 text-white flex justify-between">
                    <h1 className="text-lg font-bold">Village Document Management</h1>
                    <button onClick={handleLogout} className="hover:underline">
                      Logout
                    </button>
                  </nav>
                  <SarpanchDashboard user={user} />
                </div>
              ) : <Navigate to="/login" replace />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </NewsProvider>
  );
}

export default App;