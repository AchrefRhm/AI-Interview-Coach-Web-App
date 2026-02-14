import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { NewInterview } from './pages/NewInterview';
import { InterviewSession } from './pages/InterviewSession';
import { Results } from './pages/Results';
import { Loading } from './components/Loading';

function AppContent() {
  const { user, loading } = useAuth();
  const [showLogin, setShowLogin] = useState(true);
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedInterviewId, setSelectedInterviewId] = useState(null);

  if (loading) {
    return <Loading fullScreen />;
  }

  if (!user) {
    return showLogin ? (
      <Login onToggle={() => setShowLogin(false)} />
    ) : (
      <Signup onToggle={() => setShowLogin(true)} />
    );
  }

  const handleNewInterview = () => {
    setCurrentView('new-interview');
  };

  const handleInterviewCreated = (interviewId) => {
    setSelectedInterviewId(interviewId);
    setCurrentView('interview-session');
  };

  const handleInterviewComplete = (interviewId) => {
    setSelectedInterviewId(interviewId);
    setCurrentView('results');
  };

  const handleViewInterview = (interviewId) => {
    setSelectedInterviewId(interviewId);
    setCurrentView('results');
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    setSelectedInterviewId(null);
  };

  if (currentView === 'new-interview') {
    return (
      <NewInterview
        onBack={handleBackToDashboard}
        onInterviewCreated={handleInterviewCreated}
      />
    );
  }

  if (currentView === 'interview-session' && selectedInterviewId) {
    return (
      <InterviewSession
        interviewId={selectedInterviewId}
        onComplete={handleInterviewComplete}
      />
    );
  }

  if (currentView === 'results' && selectedInterviewId) {
    return (
      <Results
        interviewId={selectedInterviewId}
        onBackToDashboard={handleBackToDashboard}
      />
    );
  }

  return (
    <Dashboard
      onNewInterview={handleNewInterview}
      onViewInterview={handleViewInterview}
    />
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
