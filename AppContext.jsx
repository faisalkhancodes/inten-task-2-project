import React, { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext(null);

const DEMO_MEETINGS = [
  { id: 1, title: 'Pitch Review with Sarah', date: new Date(2026, 3, 14, 10, 0), status: 'confirmed', type: 'video', participant: 'Sarah (Investor)' },
  { id: 2, title: 'Term Sheet Discussion', date: new Date(2026, 3, 16, 14, 30), status: 'confirmed', type: 'video', participant: 'Mike Chen (Investor)' },
  { id: 3, title: 'Due Diligence Call', date: new Date(2026, 3, 20, 9, 0), status: 'pending', type: 'video', participant: 'Apex Capital' },
];

const DEMO_REQUESTS = [
  { id: 4, title: 'Intro Call', date: new Date(2026, 3, 22, 11, 0), status: 'incoming', from: 'Green Valley VC' },
  { id: 5, title: 'Seed Round Chat', date: new Date(2026, 3, 25, 15, 0), status: 'incoming', from: 'NexVentures' },
];

const DEMO_DOCS = [
  { id: 1, name: 'Term Sheet v2.pdf', status: 'In Review', size: '1.2 MB', date: '2026-04-10', type: 'pdf' },
  { id: 2, name: 'NDA - Apex Capital.pdf', status: 'Signed', size: '0.8 MB', date: '2026-04-09', type: 'pdf' },
  { id: 3, name: 'Investment Agreement Draft.docx', status: 'Draft', size: '2.1 MB', date: '2026-04-11', type: 'doc' },
];

const DEMO_TRANSACTIONS = [
  { id: 1, type: 'deposit', amount: 50000, sender: 'Apex Capital', receiver: 'You', status: 'Completed', date: '2026-04-10' },
  { id: 2, type: 'transfer', amount: 5000, sender: 'You', receiver: 'Legal Services LLC', status: 'Completed', date: '2026-04-09' },
  { id: 3, type: 'withdraw', amount: 2500, sender: 'You', receiver: 'Bank – Faisal', status: 'Pending', date: '2026-04-08' },
  { id: 4, type: 'deposit', amount: 120000, sender: 'NexVentures', receiver: 'You', status: 'Completed', date: '2026-04-07' },
];

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('login');
  const [role, setRole] = useState('entrepreneur'); // 'investor' | 'entrepreneur'
  const [meetings, setMeetings] = useState(DEMO_MEETINGS);
  const [requests, setRequests] = useState(DEMO_REQUESTS);
  const [docs, setDocs] = useState(DEMO_DOCS);
  const [transactions, setTransactions] = useState(DEMO_TRANSACTIONS);
  const [wallet, setWallet] = useState(162500);
  const [tourActive, setTourActive] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigateTo = useCallback((p) => {
    setPage(p);
    setSidebarOpen(false); // auto-close on mobile
  }, []);

  const login = (email, pwd, selectedRole) => {
    setUser({ name: selectedRole === 'investor' ? 'Sarah Investor' : 'Faisal Khan', email, role: selectedRole });
    setRole(selectedRole);
    setPage('dashboard');
  };

  const logout = () => { setUser(null); setPage('login'); };

  const acceptRequest = (id) => {
    const req = requests.find(r => r.id === id);
    if (req) {
      setMeetings(m => [...m, { ...req, status: 'confirmed', type: 'video', participant: req.from }]);
      setRequests(r => r.filter(x => x.id !== id));
    }
  };

  const declineRequest = (id) => setRequests(r => r.filter(x => x.id !== id));

  const addMeeting = (meeting) => setMeetings(m => [...m, { ...meeting, id: Date.now(), status: 'confirmed', type: 'video' }]);

  const addDoc = (doc) => setDocs(d => [...d, { ...doc, id: Date.now() }]);

  const updateDocStatus = (id, status) => setDocs(d => d.map(x => x.id === id ? { ...x, status } : x));

  const doTransaction = (tx) => {
    const signed = tx.type === 'deposit' ? 1 : -1;
    setWallet(w => w + signed * tx.amount);
    setTransactions(t => [{ ...tx, id: Date.now(), date: new Date().toISOString().slice(0, 10), status: 'Completed' }, ...t]);
  };

  return (
    <AppContext.Provider value={{
      user, page, setPage, navigateTo, role, login, logout,
      meetings, requests, acceptRequest, declineRequest, addMeeting,
      docs, addDoc, updateDocStatus,
      transactions, doTransaction, wallet,
      tourActive, setTourActive,
      sidebarOpen, setSidebarOpen,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
