import { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { io } from 'socket.io-client';
import { Send, UserCircle, MessageSquare, Trash2 } from 'lucide-react';

const Messages = () => {
  const { user } = useContext(AuthContext);
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [socket, setSocket] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Determine contacts efficiently: Users who have an accepted/completed request with you
    const fetchContacts = async () => {
      try {
        const res = await api.get('/requests');
        const validRequests = res.data.filter(r => r.status === 'Accepted' || r.status === 'Completed');
        
        const contactMap = {};
        validRequests.forEach(r => {
          const otherUser = r.sender._id === user._id ? r.receiver : r.sender;
          if (otherUser) contactMap[otherUser._id] = otherUser;
        });
        setContacts(Object.values(contactMap));
      } catch (err) {
        console.error(err);
      }
    };
    fetchContacts();

    // Socket Initialization
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      newSocket.emit('join_room', user._id);
    });

    return () => newSocket.close();
  }, [user._id]);

  useEffect(() => {
    if (socket) {
      socket.on('receive_message', (data) => {
        if (selectedContact && (data.sender === selectedContact._id || data.receiver === selectedContact._id)) {
          setMessages((prev) => {
            // Prevent duplicates (especially from our own sending tab)
            if (prev.some(m => m._id === data._id)) return prev;
            return [...prev, data];
          });
        }
      });
    }
  }, [socket, selectedContact]);

  useEffect(() => {
    if (selectedContact) {
      setSelectedMessages([]);
      const fetchChatDetails = async () => {
        try {
          const res = await api.get(`/messages/${selectedContact._id}`);
          setMessages(res.data);
        } catch (error) {
          console.error(error);
        }
      };
      fetchChatDetails();
    }
  }, [selectedContact]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedContact) return;

    const messageData = {
      receiverId: selectedContact._id,
      content: newMessage,
      sender: user._id
    };

    try {
      const { data } = await api.post('/messages', messageData);
      socket.emit('send_message', data);
      setMessages((prev) => [...prev, data]);
      setNewMessage('');
    } catch (error) {
      console.error(error);
    }
  };

  const deleteSelectedMessages = async () => {
    if (selectedMessages.length === 0) return;
    try {
      await api.delete('/messages', { data: { messageIds: selectedMessages } });
      setMessages(prev => prev.filter(m => !selectedMessages.includes(m._id)));
      setSelectedMessages([]);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 h-[calc(100vh-4rem)] flex gap-6">
      {/* Sidebar Contacts */}
      <div className="w-1/3 card overflow-hidden flex flex-col h-full bg-white shadow-sm border border-slate-200">
        <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary-600"/>
          <h2 className="font-bold text-slate-800 text-lg">Active Partners</h2>
        </div>
        <div className="flex-grow overflow-y-auto">
          {contacts.length === 0 ? (
            <p className="p-6 text-slate-500 text-sm italic text-center">Accept a skill exchange request to start chatting!</p>
          ) : (
            contacts.map(contact => (
              <div 
                key={contact._id} 
                onClick={() => setSelectedContact(contact)}
                className={`p-4 border-b border-slate-50 cursor-pointer flex items-center gap-4 transition-all duration-200 ${selectedContact?._id === contact._id ? 'bg-primary-50 border-l-4 border-l-primary-500 shadow-inner' : 'hover:bg-slate-50 border-l-4 border-l-transparent'}`}
              >
                {contact.profilePhoto ? (
                  <img src={contact.profilePhoto} alt={contact.username} className={`h-12 w-12 rounded-full object-cover ${selectedContact?._id === contact._id ? 'ring-2 ring-primary-500' : ''}`} />
                ) : (
                  <UserCircle className={`h-12 w-12 ${selectedContact?._id === contact._id ? 'text-primary-500' : 'text-slate-400'}`} />
                )}
                <div className="font-semibold text-slate-800 text-lg tracking-tight">{contact.username}</div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="w-2/3 card flex flex-col h-full bg-slate-50/50 shadow-sm border border-slate-200 relative overflow-hidden">
        {selectedContact ? (
          <>
            <div className="p-5 bg-white border-b border-slate-200 flex items-center justify-between shadow-sm z-10 relative">
              <div className="flex items-center gap-3">
                {selectedContact.profilePhoto ? (
                  <img src={selectedContact.profilePhoto} alt={selectedContact.username} className="h-10 w-10 rounded-full object-cover ring-2 ring-primary-600" />
                ) : (
                  <UserCircle className="h-10 w-10 text-primary-600" />
                )}
                <div>
                  <h3 className="font-bold text-slate-900 text-lg leading-tight">{selectedContact.username}</h3>
                  <span className="text-xs font-medium text-green-600 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span>
                    Connected
                  </span>
                </div>
              </div>
              {selectedMessages.length > 0 && (
                <button 
                  onClick={deleteSelectedMessages}
                  className="bg-red-500 text-white px-3 py-1.5 rounded-lg flex items-center gap-2 hover:bg-red-600 transition-colors shadow-sm text-sm font-medium"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete ({selectedMessages.length})
                </button>
              )}
            </div>
            
            <div className="flex-grow p-6 overflow-y-auto space-y-5 bg-gradient-to-b from-slate-50 to-slate-100 relative">
              {messages.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-slate-400 italic text-sm">
                  Say hi to {selectedContact.username}!
                </div>
              )}
              {messages.map((msg, idx) => {
                const senderId = typeof msg.sender === 'object' ? msg.sender._id : msg.sender;
                const isMe = senderId === user._id;
                const isSelected = selectedMessages.includes(msg._id);
                
                return (
                  <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'} group items-center gap-2`}>
                    {isMe && (
                      <input 
                        type="checkbox" 
                        checked={isSelected}
                        onChange={() => {
                          setSelectedMessages(prev => 
                            prev.includes(msg._id) ? prev.filter(id => id !== msg._id) : [...prev, msg._id]
                          )
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer w-4 h-4 text-primary-600 focus:ring-primary-500 border-slate-300 rounded"
                      />
                    )}
                    <div className={`max-w-[75%] rounded-2xl px-5 py-3 shadow-md border ${isSelected ? 'ring-2 ring-red-400' : ''} ${isMe ? 'bg-primary-600 text-white rounded-br-sm border-primary-700' : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'}`}>
                      <div>{msg.content}</div>
                      <div className={`text-[10px] mt-1 text-right font-medium ${isMe ? 'text-primary-200' : 'text-slate-400'}`}>
                        {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Just now'}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={sendMessage} className="p-4 bg-white border-t border-slate-200 flex gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] relative z-10">
              <input 
                type="text" 
                value={newMessage} 
                onChange={(e) => setNewMessage(e.target.value)} 
                placeholder="Type your message..." 
                className="input-field flex-grow py-3 px-4 bg-slate-100 border-none focus:bg-white focus:ring-2 focus:ring-primary-400 rounded-full"
              />
              <button type="submit" disabled={!newMessage.trim()} className="btn-primary rounded-full w-12 h-12 flex items-center justify-center !p-0 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
                <Send className="h-5 w-5" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-grow flex items-center justify-center flex-col gap-4 text-slate-400 bg-slate-100/50">
            <div className="w-24 h-24 rounded-full bg-slate-200 flex flex-items-center justify-center mb-2">
              <MessageSquare className="h-12 w-12 text-slate-400 mt-6 ml-6" />
            </div>
            <p className="text-lg font-medium text-slate-500">Select a partner to start learning</p>
          </div>
        )}
      </div>
    </div>
  );
};
export default Messages;
