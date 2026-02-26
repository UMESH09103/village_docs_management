import { useEffect, useState } from 'react';
import { uploadDocument, getDocuments, updateDocument, deleteDocument } from '../utils/api';

function FarmerDashboard({ user }) {
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [showViewDocs, setShowViewDocs] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [filteredDocs, setFilteredDocs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false); // New state for delete loading
  const [error, setError] = useState('');
  const [viewError, setViewError] = useState('');
  const [editingDoc, setEditingDoc] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Fetch documents
  const fetchSubmittedDocs = async () => {
    try {
      const response = await getDocuments();
      setDocuments(response.data);
      setFilteredDocs(response.data);
    } catch (err) {
      setViewError('Failed to fetch documents');
    }
  };

  // Handle file upload
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile || !title || !description) {
      setError('Please fill all fields and select a file');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('title', title);
    formData.append('description', description);

    try {
      setLoading(true);
      setError('');
      await uploadDocument(formData, {
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
        },
      });
      setShowUploadForm(false);
      setSelectedFile(null);
      setTitle('');
      setDescription('');
      setUploadProgress(0);
      fetchSubmittedDocs();
    } catch (err) {
      setError('Failed to upload document');
    } finally {
      setLoading(false);
    }
  };

  // Handle document update
  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!title || !description) {
      setError('Please fill all fields');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await updateDocument(editingDoc._id, { title, description });
      setShowUploadForm(false);
      setEditingDoc(null);
      setTitle('');
      setDescription('');
      fetchSubmittedDocs();
    } catch (err) {
      setError('Failed to update document');
    } finally {
      setLoading(false);
    }
  };

  // Handle document edit
  const handleEdit = (doc) => {
    setEditingDoc(doc);
    setTitle(doc.title);
    setDescription(doc.description);
    setShowUploadForm(true);
    setSelectedFile(null);
    setError('');
  };

  // Handle document deletion
  const handleDelete = async (id) => {
    if (!id) {
      setError('Invalid document ID');
      return;
    }
    console.log('Delete button clicked for ID:', id); // Debug log to confirm click
    try {
      setDeleteLoading(true); // Set loading state
      setError('');
      await deleteDocument(id);
      fetchSubmittedDocs();
    } catch (err) {
      console.error('Delete error:', err); // Log error for debugging
      setError('Failed to delete document: ' + (err.message || 'Unknown error'));
    } finally {
      setDeleteLoading(false); // Reset loading state
    }
  };

  // Handle document open
  const handleOpenDocument = (doc) => {
    window.open(doc.fileUrl, '_blank');
  };

  // Handle logout
  const handleLogout = () => {
    // Implement logout logic
  };

  // Search documents
  useEffect(() => {
    const filtered = documents.filter(
      (doc) =>
        doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredDocs(filtered);
  }, [searchTerm, documents]);

  return (
    <div className="flex h-screen bg-gradient-to-br from-green-50 to-blue-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-blue-800 to-blue-900 text-white p-6 flex flex-col justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-6 text-center">Farmer Profile</h2>
          <button
            onClick={() => {
              setShowUploadForm(true);
              setEditingDoc(null);
              setTitle('');
              setDescription('');
              setError('');
              setSelectedFile(null);
            }}
            className="w-full flex items-center justify-center mb-4 bg-blue-700 hover:bg-blue-600 focus:outline-none py-3 rounded-lg transition"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Upload Document
          </button>
          <button
            onClick={() => {
              setViewLoading(true);
              setViewError('');
              setShowViewDocs(true);
              fetchSubmittedDocs().then(() => setViewLoading(false));
            }}
            className="w-full flex items-center justify-center bg-blue-700 hover:bg-blue-600 focus:outline-none py-3 rounded-lg transition"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 16l-4-4m0 0l4-4m-4 4h16" />
            </svg>
            View Documents
          </button>
        </div>
        <button
          onClick={handleLogout}
          className="mt-8 w-full bg-red-600 hover:bg-red-500 text-white py-3 px-4 rounded-lg flex items-center justify-center transition focus:outline-none"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7" />
          </svg>
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto">
        {/* Header */}
        <header className="flex justify-between items-center mb-6 bg-white p-6 rounded-lg shadow-md">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">👨‍🌾 Farmer Dashboard</h1>
            <p className="text-sm text-gray-600">Welcome, {user?.name || 'Farmer'}!</p>
          </div>
        </header>

        {/* Content Card */}
        <div className="bg-white rounded-xl shadow-lg p-6 space-y-4">
          {/* Loading & Error Handling */}
          {loading && <p className="text-blue-600 text-center mb-4">Loading...</p>}
          {error && <p className="text-red-500 mb-4">{error}</p>}

          {/* Upload or Edit Form */}
          {showUploadForm && (
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-4">{editingDoc ? 'Edit Document' : 'Upload New Document'}</h3>
              <form onSubmit={editingDoc ? handleUpdate : handleUpload} className="space-y-4 bg-gray-50 p-4 rounded-lg shadow-inner">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter document title"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">File (PDF or ZIP)</label>
                  <input
                    type="file"
                    accept=".pdf,.zip"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                    disabled={!!editingDoc}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter description"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    required
                  />
                </div>
                {/* Progress bar */}
                {uploadProgress > 0 && (
                  <div className="mt-2">
                    <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-2.5 transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}
                {/* Buttons */}
                <div className="flex gap-4 mt-4">
                  <button
                    type="submit"
                    className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition"
                  >
                    {editingDoc ? 'Update' : 'Upload'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUploadForm(false);
                      setSelectedFile(null);
                      setTitle('');
                      setDescription('');
                      setError('');
                      setEditingDoc(null);
                      setUploadProgress(0);
                    }}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-500 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Document Listing with Search */}
          {showViewDocs && (
            <div>
              <div className="flex mb-4">
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
              {viewLoading ? (
                <p className="text-center text-blue-600">Loading documents...</p>
              ) : viewError ? (
                <p className="text-red-500">{viewError}</p>
              ) : (
                <>
                  {filteredDocs.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredDocs.map((doc) => (
                        <div key={doc._id} className="p-4 bg-gray-50 rounded-lg shadow hover:shadow-lg transition duration-200">
                          <h4 className="text-xl font-semibold mb-2">{doc.title}</h4>
                          <p className="text-gray-700 mb-2">{doc.description}</p>
                          <p className="text-sm text-gray-500 mb-3">Status: {doc.status || 'Pending'}</p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleOpenDocument(doc)}
                              className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg transition"
                            >
                              Open
                            </button>
                            <button
                              onClick={() => handleEdit(doc)}
                              className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-lg transition"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(doc._id)}
                              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg transition"
                              disabled={deleteLoading} // Disable button during delete
                            >
                              {deleteLoading ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-600">No documents found.</p>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FarmerDashboard;