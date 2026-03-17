import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { UserCircle, BadgeCheck, PlusCircle, Trash2 } from 'lucide-react';

const Profile = () => {
  const { user, login } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [portfolio, setPortfolio] = useState([]);
  const [certificates, setCertificates] = useState([]);
  
  const [newPortfolioLink, setNewPortfolioLink] = useState('');
  const [newCertName, setNewCertName] = useState('');
  const [newCertUrl, setNewCertUrl] = useState('');
  const [verificationDocUrl, setVerificationDocUrl] = useState('');
  const [verificationLoading, setVerificationLoading] = useState(false);

  // Skills lists
  const [allSkills, setAllSkills] = useState([]);
  const [newSkillOffered, setNewSkillOffered] = useState('');
  const [newSkillWanted, setNewSkillWanted] = useState('');

  useEffect(() => {
    fetchData();
  }, [user._id]);

  const fetchData = async () => {
    try {
      const [profileRes, skillsRes] = await Promise.all([
        api.get(`/users/${user._id}`),
        api.get('/skills')
      ]);
      setProfile(profileRes.data);
      setFirstName(profileRes.data.firstName || '');
      setLastName(profileRes.data.lastName || '');
      setPhone(profileRes.data.phone || '');
      setBio(profileRes.data.profileDetails?.bio || '');
      setLocation(profileRes.data.profileDetails?.location || '');
      setPortfolio(profileRes.data.portfolio || []);
      setCertificates(profileRes.data.certificates || []);
      setAllSkills(skillsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      const { data } = await api.put(`/users/${user._id}`, {
        firstName,
        lastName,
        phone,
        portfolio,
        certificates,
        profileDetails: { bio, location, avatar: profile.profileDetails?.avatar }
      });
      setProfile(data);
      setEditing(false);
      login({ ...user, profileDetails: data.profileDetails });
    } catch (error) {
      console.error(error);
    }
  };

  const handleRequestVerification = async () => {
    if (!verificationDocUrl) return;
    setVerificationLoading(true);
    try {
      await api.put('/users/profile/verify-request', { verificationDocument: verificationDocUrl });
      alert('Verification request sent to admin!');
      setVerificationDocUrl('');
      fetchData(); // Refresh profile to see verificationDocument set
    } catch (err) {
      console.error(err);
      alert('Failed to request verification');
    } finally {
      setVerificationLoading(false);
    }
  };

  const addSkill = async (type, skillId) => {
    if (!skillId) return;
    try {
      const field = type === 'offered' ? 'skillsOffered' : 'skillsWanted';
      const currentList = profile[field].map(s => s._id);
      if (currentList.includes(skillId)) return;

      const res = await api.put(`/users/${user._id}`, {
        [field]: [...currentList, skillId]
      });
      setProfile(res.data);
      if (type === 'offered') setNewSkillOffered('');
      else setNewSkillWanted('');
    } catch (error) {
      console.error(error);
    }
  };

  const removeSkill = async (type, skillId) => {
    try {
      const field = type === 'offered' ? 'skillsOffered' : 'skillsWanted';
      const currentList = profile[field].map(s => s._id).filter(id => id !== skillId);

      const res = await api.put(`/users/${user._id}`, {
        [field]: currentList
      });
      setProfile(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">Loading Profile...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="card overflow-hidden">
        <div className="bg-primary-600 h-32 bg-gradient-to-r from-primary-600 to-primary-800"></div>
        <div className="px-8 flex flex-col sm:flex-row gap-6 pb-8 relative -mt-12">
          <div className="h-24 w-24 rounded-full bg-white border-4 border-white shadow flex items-center justify-center text-slate-300 flex-shrink-0 relative overflow-hidden">
            <UserCircle className="w-full h-full" />
          </div>

          <div className="flex-grow pt-14 sm:pt-12">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                  {profile.firstName && profile.lastName ? `${profile.firstName} ${profile.lastName}` : profile.username}
                  <span className="text-sm font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full ml-2">@{profile.username}</span>
                  {profile.isVerified && <BadgeCheck className="text-blue-500 h-6 w-6" title="Verified User" />}
                </h1>
                <p className="text-slate-500">{profile.email}</p>
              </div>
              <button onClick={() => setEditing(!editing)} className="btn-secondary">
                {editing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>
          </div>
        </div>

        <div className="px-8 pb-8 space-y-8">
          {editing ? (
            <div className="space-y-4 bg-slate-50 p-6 rounded-xl border border-slate-100">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">First Name</label>
                  <input type="text" className="input-field mt-1" value={firstName} onChange={e => setFirstName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Last Name</label>
                  <input type="text" className="input-field mt-1" value={lastName} onChange={e => setLastName(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Phone (+91)</label>
                  <input type="tel" className="input-field mt-1" value={phone} onChange={e => setPhone(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Location (City)</label>
                  <input type="text" className="input-field mt-1" value={location} onChange={e => setLocation(e.target.value)} placeholder="E.g., Mumbai, Delhi, etc." />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Bio</label>
                <textarea rows="3" className="input-field mt-1" value={bio} onChange={e => setBio(e.target.value)} placeholder="Tell the community about yourself..."></textarea>
              </div>
              
              {/* Portfolio Editor */}
              <div className="border-t border-slate-100 pt-4 mt-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Portfolio Links</label>
                <div className="space-y-2 mb-3">
                  {portfolio.map((link, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input type="text" className="input-field bg-slate-50 text-slate-600" value={link} readOnly />
                      <button onClick={(e) => { e.preventDefault(); setPortfolio(portfolio.filter((_, i) => i !== idx)); }} className="text-red-500 hover:text-red-700 px-2"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input type="text" className="input-field" placeholder="https://github.com/myprofile" value={newPortfolioLink} onChange={e => setNewPortfolioLink(e.target.value)} />
                  <button onClick={(e) => { e.preventDefault(); if (newPortfolioLink) { setPortfolio([...portfolio, newPortfolioLink]); setNewPortfolioLink(''); } }} className="btn-secondary whitespace-nowrap"><PlusCircle className="h-4 w-4 mr-1"/> Add</button>
                </div>
              </div>

              {/* Certificates Editor */}
              <div className="border-t border-slate-100 pt-4 mt-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Certificates & Verification</label>
                <div className="space-y-2 mb-3">
                  {certificates.map((cert, idx) => (
                    <div key={idx} className="flex gap-2 items-center bg-slate-50 p-2 rounded border border-slate-100">
                      <div className="flex-grow text-sm"><span className="font-semibold">{cert.name}</span> <a href={`http://localhost:5000${cert.url}`} target="_blank" rel="noreferrer" className="text-primary-500 hover:underline text-xs ml-2 truncate">View Document</a></div>
                      <button onClick={(e) => { e.preventDefault(); setCertificates(certificates.filter((_, i) => i !== idx)); }} className="text-red-500 hover:text-red-700 px-2"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 items-center">
                  <input type="text" className="input-field w-1/3" placeholder="Cert Name (e.g. AWS)" value={newCertName} onChange={e => setNewCertName(e.target.value)} />
                  <input type="file" accept="image/*,.pdf" className="text-sm text-slate-500 flex-grow file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100" onChange={async (e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    const formData = new FormData();
                    formData.append('document', file);
                    try {
                      const res = await api.post('http://localhost:5000/api/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
                      setNewCertUrl(res.data);
                    } catch (err) {
                      console.error('Upload failed', err);
                    }
                  }} />
                  <button onClick={(e) => { e.preventDefault(); if (newCertName && newCertUrl) { setCertificates([...certificates, { name: newCertName, url: newCertUrl }]); setNewCertName(''); setNewCertUrl(''); } }} className="btn-secondary whitespace-nowrap"><PlusCircle className="h-4 w-4 mr-1"/> Add</button>
                </div>
              </div>
              
              {/* Profile Verification Request */}
              {!profile.isVerified && (
                <div className="border-t border-slate-100 pt-4 mt-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Request Official Platform Verification</label>
                  {profile.verificationDocument ? (
                    <div className="bg-amber-50 text-amber-700 p-3 rounded text-sm border border-amber-200">
                      Your verification request is pending admin approval. <a href={`http://localhost:5000${profile.verificationDocument}`} target="_blank" rel="noreferrer" className="underline font-bold">View Document</a>
                    </div>
                  ) : (
                    <div className="bg-slate-50 p-3 rounded border border-slate-100 space-y-3">
                      <p className="text-xs text-slate-500">Upload an official ID, high-level cert, or professional profile proof to get the verified badge.</p>
                      <div className="flex gap-2 items-center">
                        <input type="file" accept="image/*,.pdf" className="text-sm text-slate-500 flex-grow file:mr-4 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" onChange={async (e) => {
                          const file = e.target.files[0];
                          if (!file) return;
                          const formData = new FormData();
                          formData.append('document', file);
                          try {
                            const res = await api.post('http://localhost:5000/api/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
                            setVerificationDocUrl(res.data);
                          } catch (err) {
                            console.error('Upload failed', err);
                          }
                        }} />
                        <button onClick={(e) => { e.preventDefault(); handleRequestVerification(); }} disabled={!verificationDocUrl || verificationLoading} className={`whitespace-nowrap ${verificationDocUrl && !verificationLoading ? 'btn-primary' : 'bg-slate-200 text-slate-400 px-4 py-2 rounded-lg font-bold'}`}>
                          {verificationLoading ? 'Submitting...' : 'Submit Request'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button onClick={handleUpdate} className="btn-primary w-full sm:w-auto mt-4">Save Changes</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-slate-700"><span className="font-semibold text-slate-900 mr-2">Phone:</span> {profile.phone || <span className="text-slate-400 italic">Not provided</span>}</p>
                <p className="text-slate-700 mb-2"><span className="font-semibold text-slate-900 mr-2">Location:</span> {profile.profileDetails?.location || <span className="text-slate-400 italic">Unknown</span>}</p>
                <div className="flex items-center gap-3">
                  <p className="text-slate-700"><span className="font-semibold text-slate-900 mr-2">Points:</span> <span className="bg-amber-100 text-amber-800 py-0.5 px-2 rounded-full font-bold text-sm">{profile.points || 0} pts</span></p>
                  
                  {/* Badges Display */}
                  {profile.badges && profile.badges.length > 0 && (
                    <div className="flex items-center gap-1">
                      {profile.badges.map((badge, idx) => (
                        <span key={idx} className="bg-amber-50 border border-amber-200 text-amber-700 text-xs px-2 py-0.5 rounded shadow-sm font-bold flex items-center gap-1" title={badge}>
                          🏆 {badge}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="pt-2">
                  <span className="font-semibold text-slate-900 block mb-1">Bio:</span>
                  <p className="text-slate-700">{profile.profileDetails?.bio || <span className="text-slate-400 italic">No bio added yet.</span>}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                {profile.portfolio?.length > 0 && (
                  <div>
                    <span className="font-semibold text-slate-900 block mb-1">Portfolio</span>
                    <ul className="list-disc pl-5 text-sm text-primary-600 space-y-1">
                      {profile.portfolio.map((link, i) => (
                        <li key={i}><a href={link} target="_blank" rel="noreferrer" className="hover:underline truncate block">{link}</a></li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {profile.certificates?.length > 0 && (
                  <div>
                    <span className="font-semibold text-slate-900 block mb-1">Certifications</span>
                    <ul className="space-y-2">
                      {profile.certificates.map((cert, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm bg-slate-50 p-2 rounded border border-slate-100">
                          <BadgeCheck className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                          <span className="font-medium">{cert.name}</span>
                          <a href={cert.url} target="_blank" rel="noreferrer" className="text-xs text-primary-500 hover:underline ml-auto">View</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
            {/* Skills Offered */}
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-4 bg-primary-50 px-3 py-1 rounded inline-block text-primary-800">Skills I Can Teach</h2>
              <div className="flex flex-wrap gap-2 mb-4">
                {profile.skillsOffered.length === 0 && <span className="text-sm text-slate-400 italic">No skills added yet.</span>}
                {profile.skillsOffered.map(s => (
                  <div key={s._id} className="flex items-center gap-1 bg-white text-primary-700 px-3 py-1.5 rounded border border-primary-200 shadow-sm text-sm font-medium">
                    {s.name}
                    <button onClick={() => removeSkill('offered', s._id)} className="text-slate-400 hover:text-red-500 ml-1 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <select className="input-field flex-grow" value={newSkillOffered} onChange={e => setNewSkillOffered(e.target.value)}>
                  <option value="">Select a skill to offer...</option>
                  {allSkills.filter(s => !profile.skillsOffered.map(o => o._id).includes(s._id)).map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
                <button onClick={() => addSkill('offered', newSkillOffered)} className="btn-primary p-2 w-10 h-10 flex-shrink-0"><PlusCircle className="h-5 w-5" /></button>
              </div>
            </div>

            {/* Skills Wanted */}
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-4 bg-amber-50 px-3 py-1 rounded inline-block text-amber-800">Skills I Want to Learn</h2>
              <div className="flex flex-wrap gap-2 mb-4">
                {profile.skillsWanted.length === 0 && <span className="text-sm text-slate-400 italic">No skills added yet.</span>}
                {profile.skillsWanted.map(s => (
                  <div key={s._id} className="flex items-center gap-1 bg-white text-amber-700 px-3 py-1.5 rounded border border-amber-200 shadow-sm text-sm font-medium">
                    {s.name}
                    <button onClick={() => removeSkill('wanted', s._id)} className="text-slate-400 hover:text-red-500 ml-1 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <select className="input-field flex-grow" value={newSkillWanted} onChange={e => setNewSkillWanted(e.target.value)}>
                  <option value="">Select a skill to learn...</option>
                  {allSkills.filter(s => !profile.skillsWanted.map(o => o._id).includes(s._id)).map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
                <button onClick={() => addSkill('wanted', newSkillWanted)} className="bg-amber-500 hover:bg-amber-600 text-white rounded-lg p-2 w-10 h-10 flex items-center justify-center flex-shrink-0 transition-colors shadow-sm"><PlusCircle className="h-5 w-5" /></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Profile;
