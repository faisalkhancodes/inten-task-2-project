import React from 'react';
import { Joyride, STATUS } from 'react-joyride';
import { AppProvider, useApp } from './AppContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import CalendarPage from './pages/CalendarPage';
import VideoPage from './pages/VideoPage';
import DocumentsPage from './pages/DocumentsPage';
import PaymentsPage from './pages/PaymentsPage';
import SecurityPage from './pages/SecurityPage';

const TOUR_STEPS = [
  {
    target: '#nav-dashboard', placement: 'right',
    title: '🏠 Dashboard',
    content: 'Your command center — see role-specific stats, deals or pitches, meetings, and transactions.',
  },
  {
    target: '#nav-calendar', placement: 'right',
    title: '📅 Meeting Calendar',
    content: 'Schedule meetings, set availability, and accept or decline incoming requests.',
  },
  {
    target: '#nav-video', placement: 'right',
    title: '🎥 Video Calls',
    content: 'Join a scheduled meeting or start a quick call. Raise hand, record, and share your screen.',
  },
  {
    target: '#nav-documents', placement: 'right',
    title: '📄 Document Chamber',
    content: 'Upload contracts, preview documents, track status, and sign deals with the e-signature pad.',
  },
  {
    target: '#nav-payments', placement: 'right',
    title: '💳 Payments',
    content: 'Deposit, withdraw, and track transactions. Investors can use "Fund a Deal" to invest in entrepreneurs.',
  },
  {
    target: '#nav-security', placement: 'right',
    title: '🔐 Security',
    content: 'Manage your password, enable 2FA, review sessions, and compare role permissions.',
  },
  {
    target: '#tour-btn', placement: 'bottom',
    title: '🗺️ Replay Tour',
    content: 'You can restart this guided tour any time using this button.',
  },
];

function AppInner() {
  const { page, user, tourActive, setTourActive } = useApp();

  const handleJoyrideCallback = ({ status }) => {
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)) {
      setTourActive(false);
    }
  };

  if (!user) return <LoginPage />;

  const pages = {
    dashboard: <Dashboard />,
    calendar:  <CalendarPage />,
    video:     <VideoPage />,
    documents: <DocumentsPage />,
    payments:  <PaymentsPage />,
    security:  <SecurityPage />,
  };

  return (
    <div className="app-layout">
      <Joyride
        steps={TOUR_STEPS}
        run={tourActive}
        continuous
        showProgress
        showSkipButton
        callback={handleJoyrideCallback}
        styles={{
          options: {
            primaryColor: '#4f46e5',
            backgroundColor: '#16162a',
            textColor: '#f1f5f9',
            arrowColor: '#16162a',
            overlayColor: 'rgba(0,0,0,0.65)',
            zIndex: 9999,
          },
          tooltip: {
            borderRadius: 16,
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
          },
          tooltipTitle: {
            fontSize: '1rem',
            fontFamily: 'Outfit, sans-serif',
            fontWeight: 700,
          },
          buttonNext: {
            background: 'linear-gradient(135deg, #4f46e5, #3730a3)',
            borderRadius: 8,
            padding: '8px 18px',
            fontWeight: 600,
          },
          buttonBack:  { color: '#94a3b8' },
          buttonSkip:  { color: '#64748b' },
        }}
      />

      <Sidebar />
      <div style={{ flex: 1, marginLeft: 'var(--sidebar-w)' }}>
        <Header />
        <main className="main-content">
          {/* Keyed wrapper triggers re-mount + page-enter animation on navigation */}
          <div key={page}>
            {pages[page] ?? <Dashboard />}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
