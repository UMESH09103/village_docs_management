import { useState, useEffect } from 'react';
import { getDocuments } from '../utils/api';
import { useNavigate } from 'react-router-dom';
import { useNews } from './NewsContext.jsx';

function SarpanchDashboard({ user }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [selectedFarmer, setSelectedFarmer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showProfile, setShowProfile] = useState(false);
  const [showNewsForm, setShowNewsForm] = useState(false);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsTime, setNewsTime] = useState(new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }));
  const [selectedNewsId, setSelectedNewsId] = useState(null);
  const { newsList, setNewsList } = useNews();
  const navigate = useNavigate();

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token'); // Retrieve token for auth
      const response = await getDocuments(token); // Pass token to API
      setDocuments(Array.isArray(response.data) ? response.data : []);
      setError('');
      setRetryCount(0);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch documents. Check server connection.';
      setError(errorMessage);
      if (retryCount < 2) {
        setTimeout(() => setRetryCount(retryCount + 1), 2000);
      } else {
        console.error('Fetch Documents Error:', { message: errorMessage, status: err.response?.status });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchDocuments(); // Only fetch if user is authenticated
  }, [retryCount, user]);

  const formatDateInIST = (date) => {
    if (!date || isNaN(new Date(date))) return 'Invalid Date';
    return new Date(date).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const farmers = [...new Set(documents.map((doc) => doc.userId?.email))].map((email) => {
    const firstDoc = documents.find((doc) => doc.userId?.email === email);
    return {
      email,
      name: firstDoc?.userId?.name || 'Unknown Farmer',
      aadhaarNumber: firstDoc?.userId?.aadhaarNumber || 'N/A',
      docs: documents.filter((doc) => doc.userId?.email === email),
    };
  });

  const filteredFarmers = farmers.filter((farmer) =>
    (farmer.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (farmer.aadhaarNumber?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  if (!user) {
    return <div className="text-center py-12 text-red-500">User not found. Please log in again.</div>;
  }

  const handleLogout = () => {
    navigate('/login'); // Trigger App.jsx handleLogout via route change
  };

  const handleSubmitNews = (e) => {
    e.preventDefault();
    const newNews = {
      id: Date.now(),
      title: newsTitle,
      content: newsContent,
      time: newsTime,
    };
    setNewsList((prevNews) => [...prevNews, newNews]);
    setShowNewsForm(false);
    setNewsTitle('');
    setNewsContent('');
    setNewsTime(new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }));
  };

  const handleUpdateNews = (e) => {
    e.preventDefault();
    setNewsList((prevNews) =>
      prevNews.map((news) =>
        news.id === selectedNewsId ? { ...news, title: newsTitle, content: newsContent, time: newsTime } : news
      )
    );
    setShowUpdateForm(false);
    setSelectedNewsId(null);
    setNewsTitle('');
    setNewsContent('');
    setNewsTime(new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }));
  };

  const handleDeleteNews = (id) => {
    setNewsList((prevNews) => prevNews.filter((news) => news.id !== id));
  };

  const handleEditNews = (news) => {
    setSelectedNewsId(news.id);
    setNewsTitle(news.title);
    setNewsContent(news.content);
    setNewsTime(news.time);
    setShowUpdateForm(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Navbar */}
      <nav className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">Village Administration Portal</h1>
          <div className="space-x-4">
            <button
              onClick={() => navigate('/')}
              className="bg-white text-green-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-all"
            >
              Home
            </button>
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-all"
            >
              Profile
            </button>
            <button
              onClick={() => setShowNewsForm(true)}
              className="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-all"
            >
              Add News
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition-all"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">User Profile</h3>
            <div className="space-y-2">
              <p><strong className="text-gray-700">Name:</strong> {user.name || 'Not specified'}</p>
              <p><strong className="text-gray-700">Email:</strong> {user.email || 'Not specified'}</p>
              <p><strong className="text-gray-700">Role:</strong> {user.role || 'Not specified'}</p>
            </div>
            <button
              onClick={() => setShowProfile(false)}
              className="mt-4 w-full bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* News Form Modal */}
      {showNewsForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Create New Announcement</h3>
            <form onSubmit={handleSubmitNews} className="space-y-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Title</label>
                <input
                  type="text"
                  value={newsTitle}
                  onChange={(e) => setNewsTitle(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Main News</label>
                <textarea
                  value={newsContent}
                  onChange={(e) => setNewsContent(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  rows="4"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Time</label>
                <input
                  type="text"
                  value={newsTime}
                  readOnly
                  className="w-full p-3 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                />
              </div>
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setShowNewsForm(false)}
                  className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition-all"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update News Form Modal */}
      {showUpdateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Update Announcement</h3>
            <form onSubmit={handleUpdateNews} className="space-y-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Title</label>
                <input
                  type="text"
                  value={newsTitle}
                  onChange={(e) => setNewsTitle(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Main News</label>
                <textarea
                  value={newsContent}
                  onChange={(e) => setNewsContent(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  rows="4"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Time</label>
                <input
                  type="text"
                  value={newsTime}
                  readOnly
                  className="w-full p-3 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                />
              </div>
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setShowUpdateForm(false)}
                  className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-all"
                >
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white p-6 rounded-lg shadow-2xl border border-gray-200">
          <div className="mb-6">
            <input
              type="text"
              placeholder="Search by name or Aadhaar number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-all placeholder-gray-400"
            />
          </div>
          {loading ? (
            <p className="text-gray-600 animate-pulse text-center">Loading farmers...</p>
          ) : error ? (
            <p className="text-red-600 text-center">{error}</p>
          ) : filteredFarmers.length === 0 ? (
            <p className="text-gray-600 text-center">No farmers or documents uploaded yet.</p>
          ) : (
            <>
              {!selectedFarmer ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredFarmers.map((farmer) => (
                    <div
                      key={farmer.email}
                      onClick={() => setSelectedFarmer(farmer)}
                      className="p-6 bg-gradient-to-br from-green-50 to-blue-50 border border-gray-200 rounded-lg shadow-lg hover:shadow-xl cursor-pointer transition-all transform hover:-translate-y-1"
                    >
                      <h3 className="font-semibold text-gray-800 mb-2">Farmer: {farmer.name}</h3>
                      <p className="text-gray-600 text-sm">Aadhaar: {farmer.aadhaarNumber}</p>
                      <p className="text-gray-600 text-sm">Documents: {farmer.docs.length}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  <button
                    onClick={() => setSelectedFarmer(null)}
                    className="mb-4 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-all"
                  >
                    Back to Farmers
                  </button>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm md:text-base">
                      <thead>
                        <tr className="bg-green-100">
                          <th className="border px-4 py-2 text-left font-medium text-gray-700">Title</th>
                          <th className="border px-4 py-2 text-left font-medium text-gray-700">Date (IST)</th>
                          <th className="border px-4 py-2 text-left font-medium text-gray-700">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedFarmer.docs.map((doc) => (
                          <tr key={doc._id} className="hover:bg-gray-50 transition-colors">
                            <td className="border px-4 py-2">{doc.title || 'Untitled'}</td>
                            <td className="border px-4 py-2 whitespace-nowrap">
                              {formatDateInIST(doc.createdAt)}
                            </td>
                            <td className="border px-4 py-2">
                              <a
                                href={`${import.meta.env.VITE_API_URL}/uploads/${doc.filename}`}
                                className="text-blue-600 hover:text-blue-800 hover:underline transition-all"
                              >
                                Download
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* News Management Section */}
        <div className="mt-8 bg-white p-6 rounded-lg shadow-2xl border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Manage News Announcements</h2>
          <div className="space-y-4">
            {newsList.length > 0 ? (
              newsList.map((news) => (
                <div
                  key={news.id}
                  className="bg-gray-50 p-4 rounded-lg shadow-md border border-gray-200 flex justify-between items-center"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-gray-700">{news.title}</h3>
                    <p className="text-sm text-gray-500">{news.time}</p>
                    <p className="mt-2 text-gray-600">{news.content}</p>
                  </div>
                  <div className="space-x-2">
                    <button
                      onClick={() => handleEditNews(news)}
                      className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition-all"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteNews(news.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 transition-all"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-600 text-center">No news announcements yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SarpanchDashboard;