import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Library, UploadCloud, FileText, Download, Trash2, Search, BookOpen, AlertCircle } from 'lucide-react';

const CATEGORIES = ['All', 'Technology', 'Languages', 'Arts & Design', 'Business', 'Music', 'Cooking', 'Fitness', 'Other'];

const Resources = () => {
  const { user } = useContext(AuthContext);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Upload Modal State
  const [isUploading, setIsUploading] = useState(false);
  const [uploadData, setUploadData] = useState({ title: '', description: '', category: 'Technology', file: null });
  const [uploadingStatus, setUploadingStatus] = useState({ uploading: false, error: null });

  useEffect(() => {
    fetchResources();
  }, [searchQuery, selectedCategory]);

  const fetchResources = async () => {
    setLoading(true);
    try {
      let url = '/resources?';
      if (searchQuery) url += `keyword=${searchQuery}&`;
      if (selectedCategory !== 'All') url += `category=${selectedCategory}`;
      
      const res = await api.get(url);
      setResources(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setUploadingStatus({ uploading: false, error: 'Only PDF files are allowed.' });
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setUploadingStatus({ uploading: false, error: 'File size exceeds 10MB limit.' });
        return;
      }
      setUploadingStatus({ uploading: false, error: null });
      setUploadData({ ...uploadData, file });
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadData.file) return;

    setUploadingStatus({ uploading: true, error: null });
    const formData = new FormData();
    formData.append('document', uploadData.file); // Backend expects 'document'
    
    try {
      // 1. Upload the file
      const uploadRes = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      // Backend returns the path as a plain string, e.g., "/uploads/..."
      const fileUrl = typeof uploadRes.data === 'string' ? uploadRes.data : (uploadRes.data.url || uploadRes.data.filePath); 
      const fileType = uploadData.file.type || 'application/pdf';
      const size = uploadData.file.size;

      // 2. Create the resource record
      await api.post('/resources', {
        title: uploadData.title,
        description: uploadData.description,
        category: uploadData.category,
        fileUrl,
        fileType,
        size
      });

      setIsUploading(false);
      setUploadData({ title: '', description: '', category: 'Technology', file: null });
      fetchResources();
    } catch (error) {
      console.error(error);
      setUploadingStatus({ uploading: false, error: error.response?.data?.message || 'Failed to upload document' });
    } finally {
      if (uploadingStatus.uploading) {
         setUploadingStatus(prev => ({ ...prev, uploading: false }));
      }
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resource?')) return;
    try {
      await api.delete(`/resources/${id}`);
      fetchResources();
    } catch (error) {
      console.error(error);
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in relative">
      
      {/* Upload Modal */}
      {isUploading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <UploadCloud className="h-5 w-5"/> Upload Resource
              </h2>
              <button onClick={() => setIsUploading(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <AlertCircle className="h-5 w-5 rotate-45"/> {/* X icon via rotated cross/alert for simplicity, usually Lucide X */}
              </button>
            </div>
            
            <form onSubmit={handleUploadSubmit} className="p-6 space-y-4">
              {uploadingStatus.error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-200 flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" /> {uploadingStatus.error}
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Title</label>
                <input type="text" required className="input-field" placeholder="E.g., React Beginner Guide" value={uploadData.title} onChange={e => setUploadData({...uploadData, title: e.target.value})} />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea required rows="2" className="input-field" placeholder="Briefly describe what this resource covers..." value={uploadData.description} onChange={e => setUploadData({...uploadData, description: e.target.value})}></textarea>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label>
                <select className="input-field" value={uploadData.category} onChange={e => setUploadData({...uploadData, category: e.target.value})}>
                  {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">PDF File (Max 10MB)</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 dark:border-slate-700 border-dashed rounded-md bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer relative">
                  <div className="space-y-1 text-center">
                    <FileText className="mx-auto h-12 w-12 text-slate-400" />
                    <div className="flex justify-center text-sm text-slate-600 dark:text-slate-400">
                      <label htmlFor="file-upload" className="relative cursor-pointer bg-transparent rounded-md font-medium text-primary-600 dark:text-primary-400 hover:text-primary-500 focus-within:outline-none">
                        <span>{uploadData.file ? uploadData.file.name : 'Upload a file'}</span>
                        <input id="file-upload" name="file-upload" type="file" className="sr-only" accept=".pdf" onChange={handleFileChange} />
                      </label>
                      {!uploadData.file && <p className="pl-1">or drag and drop</p>}
                    </div>
                    {!uploadData.file && <p className="text-xs text-slate-500">PDF up to 10MB</p>}
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsUploading(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={uploadingStatus.uploading || !uploadData.file} className="btn-primary">
                  {uploadingStatus.uploading ? 'Uploading...' : 'Publish Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Library className="h-8 w-8 text-primary-600 dark:text-primary-400" /> Learning Resources
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Access and share helpful notes, guides, and materials.</p>
        </div>
        <button onClick={() => setIsUploading(true)} className="btn-primary shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all flex items-center">
          <UploadCloud className="h-5 w-5 mr-2" /> Share Resource
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 mb-8 flex flex-col md:flex-row gap-4">
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            className="input-field pl-10"
            placeholder="Search resources by title or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex gap-4">
          <select 
            className="input-field min-w-[150px]"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Resources Grid */}
      {loading ? (
        <div className="p-12 text-center text-slate-500">Loading resources...</div>
      ) : resources.length === 0 ? (
        <div className="card p-12 text-center bg-white dark:bg-slate-800 border-dashed border-2 dark:border-slate-700 text-slate-500">
          <BookOpen className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-lg font-medium text-slate-600 dark:text-slate-400">No resources found.</p>
          <p className="text-sm mt-1">Be the first to upload a helpful guide!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resources.map((resource) => (
            <div key={resource._id} className="card p-5 hover:border-primary-300 dark:hover:border-primary-600 transition-colors flex flex-col h-full bg-white dark:bg-slate-800">
              <div className="flex justify-between items-start mb-3">
                <span className="bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 text-xs px-2.5 py-1 rounded font-bold border border-primary-100 dark:border-primary-800/50 uppercase tracking-wide">
                  {resource.category}
                </span>
                {user && user._id === resource.uploader?._id && (
                  <button onClick={() => handleDelete(resource._id)} className="text-slate-400 hover:text-red-500 transition-colors p-1" title="Delete Resource">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              
              <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-2 line-clamp-2" title={resource.title}>
                {resource.title}
              </h3>
              
              <p className="text-slate-600 dark:text-slate-400 text-sm flex-grow mb-4 line-clamp-3">
                {resource.description}
              </p>
              
              <div className="mt-auto border-t border-slate-100 dark:border-slate-700 pt-4 flex items-center justify-between">
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  {formatBytes(resource.size || 0)}
                </div>
                
                <a 
                  href={resource.fileUrl?.startsWith('http') ? resource.fileUrl : `http://localhost:5000${resource.fileUrl}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-sm font-bold text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 bg-primary-50 hover:bg-primary-100 dark:bg-slate-700 dark:hover:bg-slate-600 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Download className="h-4 w-4" /> View / Download
                </a>
              </div>
              <div className="text-xs text-slate-400 dark:text-slate-500 mt-3 flex items-center gap-1">
                Shared by <span className="font-medium text-slate-600 dark:text-slate-300">{resource.uploader?.username}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Resources;
