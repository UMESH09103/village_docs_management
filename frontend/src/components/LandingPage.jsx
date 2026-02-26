import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, register } from '../utils/api';

function LandingPage({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('farmer');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await login({ email, password });
      if (!response.data.token || !response.data.user) {
        throw new Error('Invalid response from server');
      }
      const userData = {
        ...response.data.user,
        token: response.data.token,
      };
      console.log('LandingPage.jsx: Login userData:', userData);
      onLogin(userData);
      navigate(userData.role === 'farmer' ? '/farmer' : '/sarpanch');
    } catch (err) {
      console.error('LandingPage.jsx: Login error:', err);
      setError(err.response?.data?.message || err.message || 'Login failed');
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await register({ name: email, email, password, role, aadhaarNumber });
      if (!response.data.token || !response.data.user) {
        throw new Error('Invalid response from server');
      }
      setError('');
      setIsLogin(true);
      alert('Registration successful! Please log in.');
    } catch (err) {
      console.error('LandingPage.jsx: Register error:', err);
      setError(err.response?.data?.message || err.message || 'Registration failed');
    }
  };

  const handleToggle = () => {
    setIsLogin(!isLogin);
    setError('');
    setEmail('');
    setPassword('');
    setAadhaarNumber('');
    setRole('farmer');
  };

  return (
    <div className="max-w-md mx-auto mt-12 p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-6 text-center">{isLogin ? 'Login' : 'Register'}</h2>
      <div className="flex justify-center mb-6">
        <button
          onClick={handleToggle}
          className={`px-4 py-2 rounded-l-lg ${isLogin ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
        >
          Login
        </button>
        <button
          onClick={handleToggle}
          className={`px-4 py-2 rounded-r-lg ${!isLogin ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
        >
          Register
        </button>
      </div>
      {error && <p className="text-red-500 text-center mb-4">{error}</p>}
      <form onSubmit={isLogin ? handleLoginSubmit : handleRegisterSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        {!isLogin && (
          <>
            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full p-2 border rounded"
                required
              >
                <option value="farmer">Farmer</option>
                <option value="sarpanch">Sarpanch</option>
              </select>
            </div>
            {role === 'farmer' && (
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Aadhaar Number</label>
                <input
                  type="text"
                  value={aadhaarNumber}
                  onChange={(e) => setAadhaarNumber(e.target.value)}
                  className="w-full p-2 border rounded"
                  placeholder="Enter 12-digit Aadhaar number"
                  required
                />
              </div>
            )}
          </>
        )}
        <button
          type="submit"
          className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
        >
          {isLogin ? 'Login' : 'Register'}
        </button>
      </form>
    </div>
  );
}

export default LandingPage;