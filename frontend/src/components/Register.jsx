import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../utils/api';

function Register({ onError }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('farmer');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [localError, setLocalError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sarpanchCode, setSarpanchCode] = useState('');
  const navigate = useNavigate();

  const validateAadhaar = (value) => {
    const cleaned = value.replace(/\D/g, '');
    setAadhaarNumber(cleaned);
    return cleaned.length === 12;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setLoading(true);

    // Validate all required fields
    if (!name.trim() || !email.trim() || !password || !role) {
      setLocalError('All fields (name, email, password, role) are required');
      setLoading(false);
      return;
    }
    if (role === 'farmer' && !validateAadhaar(aadhaarNumber)) {
      setLocalError('Aadhaar number must be exactly 12 digits');
      setLoading(false);
      return;
    }
    if (role === 'sarpanch' && !sarpanchCode.trim()) {
      setLocalError('Sarpanch code is required');
      setLoading(false);
      return;
    }

    try {
      const registerData = {
        name: name.trim(),
        email: email.trim(),
        password: password,
        role,
        ...(role === 'farmer' && { aadhaarNumber }),
        ...(role === 'sarpanch' && { sarpanchCode: sarpanchCode.trim() }),
      };
      console.log('Registering with data:', registerData);
      const response = await register(registerData);
      console.log('Registration Response:', {
        status: response.status,
        data: response.data,
        headers: response.headers,
      });
      if (response.status === 201) {
        if (response.data.token && response.data.user) {
          alert('Registration successful! Please log in.');
          setName('');
          setEmail('');
          setPassword('');
          setRole('farmer');
          setAadhaarNumber('');
          setSarpanchCode('');
          navigate('/login');
        } else {
          setLocalError('Server response missing token or user data. Please try again.');
        }
      } else {
        setLocalError(`Unexpected server response: ${response.status}. Please try again.`);
      }
    } catch (err) {
      console.error('Registration Error:', err);
      const errorMessage = err.response?.data?.message || err.message || 
        `Server error. Please ensure the server is running at ${import.meta.env.VITE_API_URL || 'http://localhost:5000'} and check your connection. Details: ${err.toString()}`;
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 via-green-100 to-emerald-200 animate-gradient">
      <div className="relative w-full max-w-md mx-auto p-8 bg-white rounded-xl shadow-2xl border border-gray-200 transform transition-all duration-500 hover:shadow-3xl animate-fadeIn">
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
          Register
        </div>
        <h2 className="text-3xl font-bold mb-6 text-center text-gray-800 mt-8">Register</h2>
        {localError && (
          <p className="text-red-500 text-center mb-4 animate-fade-in-out" role="alert" aria-live="assertive">
            {localError}
          </p>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="mb-4">
            <label htmlFor="name" className="block text-gray-700 mb-2 font-medium">
              Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value.trim())}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-gray-50"
              required
              aria-describedby={localError && name ? 'error-message' : null}
            />
          </div>
          <div className="mb-4">
            <label htmlFor="email" className="block text-gray-700 mb-2 font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value.trim())}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-gray-50"
              required
              aria-describedby={localError && email ? 'error-message' : null}
            />
          </div>
          <div className="mb-4">
            <label htmlFor="password" className="block text-gray-700 mb-2 font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-gray-50"
              required
              aria-describedby={localError && password ? 'error-message' : null}
            />
          </div>
          <div className="mb-4">
            <label htmlFor="role" className="block text-gray-700 mb-2 font-medium">
              Role
            </label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-gray-50"
              required
            >
              <option value="farmer">Farmer</option>
              <option value="sarpanch">Sarpanch</option>
            </select>
          </div>
          {role === 'farmer' && (
            <div className="mb-4">
              <label htmlFor="aadhaarNumber" className="block text-gray-700 mb-2 font-medium">
                Aadhaar Number
              </label>
              <input
                id="aadhaarNumber"
                type="text"
                value={aadhaarNumber}
                onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, ''))}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-gray-50"
                required
                maxLength="12"
                placeholder="Enter 12-digit Aadhaar number"
                aria-describedby={localError && aadhaarNumber ? 'error-message' : null}
              />
            </div>
          )}
          {role === 'sarpanch' && (
            <div className="mb-4">
              <label htmlFor="sarpanchCode" className="block text-gray-700 mb-2 font-medium">
                Sarpanch Code
              </label>
              <input
                id="sarpanchCode"
                type="text"
                value={sarpanchCode}
                onChange={(e) => setSarpanchCode(e.target.value.trim())}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-gray-50"
                required
                aria-describedby={localError && sarpanchCode ? 'error-message' : null}
              />
            </div>
          )}
          <button
            type="submit"
            className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-1"
            disabled={loading}
            aria-label="Submit registration form"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <div className="mt-6 text-center space-x-4">
          <button
            onClick={() => navigate('/login')}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition-all duration-300 hover:shadow-md transform hover:-translate-y-1"
            aria-label="Go to login page"
          >
            Go to Login Page
          </button>
          <button
            onClick={() => navigate('/')}
            className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition-all duration-300 hover:shadow-md transform hover:-translate-y-1"
            aria-label="Go to homepage"
          >
            Go to Homepage
          </button>
        </div>
      </div>
    </div>
  );
}

export default Register;