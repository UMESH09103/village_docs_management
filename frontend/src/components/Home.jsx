import { Link } from 'react-router-dom';
import { useNews } from './NewsContext.jsx';

function Home() {
  const { newsList } = useNews();

  return (
    <>
      <style>
        {`
          .bg-gradient {
            background: linear-gradient(to bottom right, #dbeafe, #d1fae5, #ccfbf1);
            animation: gradient 15s ease infinite;
            background-size: 200% 200%;
          }
          @keyframes gradient {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          .fade-in { animation: fadeIn 0.5s ease-in; }
          .slide-up { animation: slideUp 0.5s ease-in; }
          .fade-in-up { animation: fadeInUp 0.5s ease-in; }
          .delay-100 { animation-delay: 0.1s; }
          .delay-200 { animation-delay: 0.2s; }
          .delay-300 { animation-delay: 0.3s; }
          .delay-400 { animation-delay: 0.4s; }
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes slideUp {
            from { transform: translateY(20px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
          @keyframes fadeInUp {
            from { transform: translateY(10px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
        `}
      </style>
      <div className="min-h-screen flex items-center justify-center bg-gradient">
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center fade-in">
          {/* Hero Section */}
          <h1 className="text-5xl font-extrabold text-gray-800 mb-4 sm:text-6xl slide-up" role="heading" aria-level="1">
            Village Document Management
          </h1>
          <p className="text-lg text-gray-600 mb-8 sm:text-xl slide-up delay-100">
            Securely manage village documents with ease. Login or register to get started.
          </p>

          {/* Call to Action Buttons */}
          <div className="space-x-4 slide-up delay-200">
            <Link
              to="/login"
              className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-all duration-300 shadow-lg transform hover:-translate-y-1"
              aria-label="Navigate to login page"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="inline-block bg-gray-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-700 transition-all duration-300 shadow-lg transform hover:-translate-y-1"
              aria-label="Navigate to register page"
            >
              Register
            </Link>
          </div>

          {/* Latest News Section */}
          <div className="mt-12 slide-up delay-300">
            <h2 className="text-2xl font-bold text-gray-800 mb-4" role="heading" aria-level="2">
              Latest News from Sarpanch
            </h2>
            <div className="space-y-4" role="region" aria-label="Latest news announcements">
              {newsList.length > 0 ? (
                newsList.map((news) => (
                  <div
                    key={news.id}
                    className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200 fade-in-up"
                    aria-labelledby={`news-title-${news.id}`}
                  >
                    <h3 id={`news-title-${news.id}`} className="text-lg font-semibold text-gray-700">
                      {news.title}
                    </h3>
                    <p className="text-sm text-gray-500">{news.time}</p>
                    <p className="mt-2 text-gray-600">{news.content}</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-600 text-center fade-in-up" role="alert" aria-live="polite">
                  No news available.
                </p>
              )}
            </div>
          </div>

          {/* Additional Info */}
          <div className="mt-12 text-gray-500 text-sm slide-up delay-400">
            <p>Built for secure and efficient document management in villages.</p>
            <p className="mt-2">© {new Date().getFullYear()} Village Document Management. All rights reserved.</p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Home;