import React, { useState, useEffect } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AuthForm from './components/AuthForm';
import CompactTranscription from './components/CompactTranscription';
import AdminDashboard from './components/AdminDashboard';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authToken, setAuthToken] = useState(null);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      setAuthToken(token);
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (token) => {
    setAuthToken(token);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setAuthToken(null);
    setIsAuthenticated(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f5f5f5',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <header style={{
        background: 'white',
        borderBottom: '1px solid #ddd',
        padding: '15px 0',
        textAlign: 'center',
        position: 'relative'
      }}>
        <h1 style={{
          margin: 0,
          color: '#333',
          fontSize: '1.8rem'
        }}>
          🎤 Audio Transcription API
        </h1>
        <p style={{
          margin: '8px 0 0 0',
          color: '#666',
          fontSize: '0.9rem'
        }}>
          Professional speech-to-text service
        </p>
        
        {isAuthenticated && (
          <div style={{
            position: 'absolute',
            top: '15px',
            right: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '15px'
          }}>
            <button
              onClick={() => setShowAdminDashboard(true)}
              style={{
                padding: '8px 12px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              📊 Admin Dashboard
            </button>
            <span style={{ color: '#666', fontSize: '14px' }}>
              Welcome, <strong>Nitesh Mike12@</strong>
            </span>
            <button
              onClick={handleLogout}
              style={{
                padding: '8px 12px',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              Logout
            </button>
          </div>
        )}
      </header>
      
      <main style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '30px 20px',
        position: 'relative'
      }}>
        {isAuthenticated && (
          <button 
            onClick={handleLogout}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: '#dc3545',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            🚪 Logout
          </button>
        )}
        
        {isAuthenticated ? (
          <CompactTranscription authToken={authToken} />
        ) : (
          <AuthForm onLogin={handleLogin} />
        )}
      </main>
      
      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={true}
        newestOnTop={true}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss={false}
        draggable={false}
        pauseOnHover={false}
        theme="light"
        toastStyle={{
          background: '#fff',
          color: '#333',
          border: '1px solid #ddd',
          borderRadius: '4px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          fontSize: '14px',
          padding: '12px 16px'
        }}
        bodyStyle={{
          margin: 0,
          padding: 0
        }}
      />
      
      {/* Admin Dashboard Modal */}
      {showAdminDashboard && (
        <AdminDashboard onClose={() => setShowAdminDashboard(false)} />
      )}
    </div>
  );
}

export default App;