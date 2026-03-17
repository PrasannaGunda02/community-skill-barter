import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { CheckCircle, XCircle, Calendar, Video, Clock } from 'lucide-react';

const Requests = () => {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Scheduling Modal State
  const [isScheduling, setIsScheduling] = useState(false);
  const [selectedExchangeId, setSelectedExchangeId] = useState(null);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [reqRes, sessionRes] = await Promise.all([
        api.get('/requests'),
        api.get('/sessions')
      ]);
      setRequests(reqRes.data);
      setSessions(sessionRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/requests/${id}/status`, { status });
      fetchData(); // Refresh both requests and sessions
    } catch (error) {
      console.error(error);
    }
  };

  const handleScheduleSession = async (e) => {
    e.preventDefault();
    if (!scheduleDate || !scheduleTime) return;
    try {
      const scheduledAt = new Date(`${scheduleDate}T${scheduleTime}`).toISOString();
      await api.post('/sessions', {
        exchangeRequestId: selectedExchangeId,
        scheduledAt
      });
      setIsScheduling(false);
      setSelectedExchangeId(null);
      fetchData(); // Refresh
    } catch(err) {
      console.error(err);
    }
  };

  const [activeTab, setActiveTab] = useState('incoming');

  const incomingRequests = requests.filter(req => req.receiver?._id === user._id);
  const outgoingRequests = requests.filter(req => req.sender?._id === user._id);
  
  const displayedRequests = activeTab === 'incoming' ? incomingRequests : outgoingRequests;

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">Loading requests...</div>;

  const getStatusBadge = (status) => {
    const styles = {
      Pending: 'bg-amber-100 text-amber-800 border-amber-200',
      Accepted: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      Rejected: 'bg-red-100 text-red-800 border-red-200',
      Completed: 'bg-blue-100 text-blue-800 border-blue-200'
    };
    return <span className={`px-2.5 py-1 rounded text-xs font-bold border uppercase tracking-wide ${styles[status]}`}>{status}</span>;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-slate-200 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Exchange Requests & Sessions</h1>
          <p className="text-slate-500 mt-1">Manage your skill barter invitations and upcoming sessions</p>
        </div>
      </div>

      {isScheduling && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full overflow-hidden border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2"><Calendar className="h-5 w-5"/> Schedule Session</h2>
              <button onClick={() => setIsScheduling(false)} className="text-slate-400 hover:text-slate-600"><XCircle className="h-5 w-5"/></button>
            </div>
            <form onSubmit={handleScheduleSession} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                <input type="date" required className="input-field" value={scheduleDate} onChange={e => setScheduleDate(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
                <input type="time" required className="input-field" value={scheduleTime} onChange={e => setScheduleTime(e.target.value)} />
              </div>
              <div className="pt-2 flex justify-end">
                <button type="submit" className="btn-primary w-full shadow-md">Confirm Session</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="flex space-x-4 mb-6">
        <button 
          onClick={() => setActiveTab('incoming')}
          className={`px-4 py-2 font-bold rounded-lg transition-colors ${activeTab === 'incoming' ? 'bg-primary-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}
        >
          Inbox ({incomingRequests.length})
        </button>
        <button 
          onClick={() => setActiveTab('outgoing')}
          className={`px-4 py-2 font-bold rounded-lg transition-colors ${activeTab === 'outgoing' ? 'bg-primary-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}
        >
          Sent ({outgoingRequests.length})
        </button>
      </div>
      
      {displayedRequests.length === 0 ? (
        <div className="card p-12 text-center bg-white border-dashed border-2 text-slate-500">
          <p className="text-lg font-medium text-slate-600">No {activeTab} requests found.</p>
          <p className="text-sm mt-1 mb-4">You have no active exchanges in this folder.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedRequests.map(req => {
            const isSender = req.sender?._id === user._id;
            const otherUser = isSender ? req.receiver : req.sender;
            return (
              <div key={req._id} className="card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:border-primary-300 transition-colors">
                <div className="flex-grow">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider bg-slate-100 px-2 py-1 rounded">
                      {isSender ? 'Sent to' : 'From'}
                    </span>
                    <span className="font-bold text-lg text-slate-800">{otherUser?.username || 'Unknown User'}</span>
                    {getStatusBadge(req.status)}
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 w-full mb-2 lg:mb-0">
                    <div>
                      <span className="font-bold text-emerald-700 text-xs uppercase tracking-wide block mb-1">They Will Teach</span> 
                      <span className="bg-white px-3 py-1.5 rounded inline-block border border-slate-200 shadow-sm font-medium text-slate-700 w-full sm:w-auto overflow-hidden text-ellipsis whitespace-nowrap">
                        {isSender ? req.requestedSkill?.name : req.offeredSkill?.name}
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-primary-700 text-xs uppercase tracking-wide block mb-1">They Will Learn</span> 
                      <span className="bg-white px-3 py-1.5 rounded inline-block border border-slate-200 shadow-sm font-medium text-slate-700 w-full sm:w-auto overflow-hidden text-ellipsis whitespace-nowrap">
                        {isSender ? req.offeredSkill?.name : req.requestedSkill?.name}
                      </span>
                    </div>
                  </div>
                </div>


                <div className="flex gap-2 lg:flex-col flex-row w-full lg:w-auto justify-end mt-4 lg:mt-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                  {!isSender && req.status === 'Pending' && (
                    <>
                      <button onClick={() => handleStatusChange(req._id, 'Accepted')} className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm rounded-lg font-bold text-sm transition-transform hover:scale-105 active:scale-95 flex-grow lg:flex-grow-0">
                        <CheckCircle className="h-4 w-4" /> Accept
                      </button>
                      <button onClick={() => handleStatusChange(req._id, 'Rejected')} className="flex items-center justify-center gap-1.5 px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 shadow-sm rounded-lg font-bold text-sm transition-transform hover:scale-105 active:scale-95 flex-grow lg:flex-grow-0">
                        <XCircle className="h-4 w-4" /> Reject
                      </button>
                    </>
                  )}
                  {req.status === 'Accepted' && (
                    <div className="w-full flex lg:flex-col gap-2">
                       {/* Check if a session exists for this interaction */}
                       {(() => {
                         const existingSession = sessions.find(s => s.exchangeRequest?._id === req._id || s.exchangeRequest === req._id);
                         if (existingSession) {
                           return (
                             <div className="bg-primary-50 rounded-lg p-3 text-sm border border-primary-200 w-full mb-2">
                               <p className="font-bold text-primary-800 flex items-center gap-1 border-b border-primary-100 pb-1 mb-2"><Calendar className="h-4 w-4"/> Upcoming Session</p>
                               <p className="text-primary-700 flex items-center gap-1"><Clock className="h-3 w-3"/> {new Date(existingSession.scheduledAt).toLocaleString()}</p>
                               <a href={existingSession.videoLink} target="_blank" rel="noreferrer" className="flex justify-center items-center gap-1 mt-2 bg-white border border-primary-300 text-primary-700 py-1.5 px-2 rounded font-bold hover:bg-primary-100 transition-colors w-full"><Video className="h-4 w-4"/> Join Video</a>
                             </div>
                           )
                         } else {
                           return (
                             <button onClick={() => { setSelectedExchangeId(req._id); setIsScheduling(true); }} className="btn-secondary py-2 px-4 flex justify-center text-sm w-full gap-2 font-bold shadow-sm">
                               <Calendar className="h-4 w-4" /> Schedule Call
                             </button>
                           )
                         }
                       })()}
                      <button onClick={() => handleStatusChange(req._id, 'Completed')} className="btn-primary py-2 px-4 shadow-md flex justify-center text-sm w-full">
                        Mark Completed
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Requests;
