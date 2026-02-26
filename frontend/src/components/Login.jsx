import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../utils/api';

function Login({ onLogin, onError }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sarpanchCode, setSarpanchCode] = useState('');
  const [showSarpanchField, setShowSarpanchField] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setLoading(true);

    if (!email || !password) {
      setLocalError('Email and password are required');
      setLoading(false);
      return;
    }

    try {
      const loginData = { email: email.trim(), password };
      if (sarpanchCode.trim()) loginData.sarpanchCode = sarpanchCode.trim();
      console.log('Logging in with:', loginData);
      const response = await login(loginData);
      console.log('Login Response:', { status: response.status, data: response.data });
      if (response.data.token && response.data.user) {
        const userData = {
          ...response.data.user,
          token: response.data.token, // Ensure token is included in userData
        };
        if (onLogin) onLogin(userData); // Pass full userData to App.jsx
        const role = userData.role; // Use userData.role for consistency
        if (role === 'sarpanch') {
          navigate('/sarpanch');
        } else if (role === 'farmer') {
          navigate('/farmer');
        } else {
          navigate('/');
        }
      } else {
        setLocalError('Login failed: No token or user data received from server');
      }
    } catch (err) {
      console.error('Login Error:', err);
      const errorMessage = err.response?.data?.message || err.message || 
        'Server error. Please ensure the server is running and check your connection.';
      console.log('Error Details:', {
        status: err.response?.status,
        data: err.response?.data,
        request: err.request,
        message: err.message,
        stack: err.stack,
      });
      setLocalError(errorMessage);
      if (onError) onError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome Back</h1>
          <p className="text-gray-600">Sign in to your account</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          {localError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm" role="alert" aria-live="assertive">
              {localError}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value.trim())}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                placeholder="you@example.com"
                required
                aria-describedby={localError && email ? 'error-message' : null}
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                placeholder="••••••••"
                required
                aria-describedby={localError && password ? 'error-message' : null}
              />
            </div>
            
            <div className="flex items-center">
              <input
                id="sarpanch-toggle"
                type="checkbox"
                checked={showSarpanchField}
                onChange={(e) => setShowSarpanchField(e.target.checked)}
                className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <label htmlFor="sarpanch-toggle" className="ml-2 block text-sm text-gray-700">
                I'm a Sarpanch
              </label>
            </div>
            
            {showSarpanchField && (
              <div className="transition-all duration-300 ease-in-out">
                <label htmlFor="sarpanchCode" className="block text-sm font-medium text-gray-700 mb-2">
                  Sarpanch Code
                </label>
                <input
                  id="sarpanchCode"
                  type="text"
                  value={sarpanchCode}
                  onChange={(e) => setSarpanchCode(e.target.value.trim())}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  placeholder="Enter your Sarpanch code"
                  aria-describedby={localError && sarpanchCode ? 'error-message' : null}
                />
              </div>
            )}
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Sign in to your account"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <button
                onClick={() => navigate('/register')}
                className="font-medium text-indigo-600 hover:text-indigo-500 focus:outline-none focus:underline"
              >
                Register here
              </button>
            </p>
            <button
              onClick={() => navigate('/')}
              className="mt-4 text-sm font-medium text-gray-600 hover:text-gray-500 focus:outline-none focus:underline"
            >
              ← Back to Homepage
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
