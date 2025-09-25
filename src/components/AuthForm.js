import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { API_ENDPOINTS } from '../config/api';

const AuthForm = ({ onLogin }) => {
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Log the login API endpoint
      console.log('🔐 Login Request Details:');
      console.log('API Endpoint:', API_ENDPOINTS.LOGIN);
      console.log('Username:', credentials.username);

      const response = await fetch(API_ENDPOINTS.LOGIN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('authToken', data.access_token);
        toast.success('Login successful!');
        onLogin(data.access_token);
      } else {
        const errorText = await response.text();
        let errorMessage = `Login failed (${response.status}): `;
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage += errorData.detail || errorData.message || 'Invalid username or password';
        } catch {
          errorMessage += errorText || 'Invalid username or password';
        }
        
        toast.error(errorMessage);
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error(`Login failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div style={{
      background: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      padding: '30px',
      width: '100%',
      maxWidth: '400px',
      margin: '0 auto'
    }}>
      <h2 style={{
        textAlign: 'center',
        color: '#333',
        marginBottom: '25px',
        fontSize: '20px'
      }}>
        🔐 Login Required
      </h2>
      
      <form onSubmit={handleSubmit} style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '5px'
        }}>
          <label style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#555'
          }}>
            Username
          </label>
          <input
            type="text"
            name="username"
            value={credentials.username}
            onChange={handleChange}
            placeholder="Enter username"
            required
            style={{
              padding: '12px',
              border: '2px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          />
        </div>
        
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '5px'
        }}>
          <label style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#555'
          }}>
            Password
          </label>
          <input
            type="password"
            name="password"
            value={credentials.password}
            onChange={handleChange}
            placeholder="Enter password"
            required
            style={{
              padding: '12px',
              border: '2px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          />
        </div>
        
        <button 
          type="submit" 
          disabled={isLoading}
          style={{
            background: isLoading ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            padding: '12px',
            borderRadius: '4px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}
        >
          {isLoading ? '⏳ Logging in...' : '🚀 Login'}
        </button>
      </form>
      
      <div style={{
        marginTop: '20px',
        padding: '10px',
        background: '#f8f9fa',
        borderRadius: '4px',
        fontSize: '12px',
        color: '#666'
      }}>
        <strong>Default Credentials:</strong><br/>
        Username: <code>Admin</code><br/>
        Password: <code>Mike12@</code>
      </div>
    </div>
  );
};

export default AuthForm;