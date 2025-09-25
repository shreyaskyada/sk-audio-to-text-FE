import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const AdminDashboard = ({ onClose }) => {
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeedback();
  }, []);

  const fetchFeedback = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'https://audio-to-text-topaz.vercel.app'}/api/v1/feedback/all`);
      const data = await response.json();
      setFeedback(data.feedback || []);
    } catch (error) {
      console.error('Error fetching feedback:', error);
      toast.error('Failed to load feedback data');
    } finally {
      setLoading(false);
    }
  };

  const generatePrompts = () => {
    // Extract all errors from feedback
    const allErrors = [];
    feedback.forEach(item => {
      if (item.errors_found && item.errors_found.length > 0) {
        item.errors_found.forEach(error => {
          allErrors.push({
            wrong: error.wrong,
            correct: error.correct,
            timestamp: item.timestamp
          });
        });
      }
    });

    // Create improved prompts based on errors
    const corrections = allErrors.map(error => `"${error.wrong}" → "${error.correct}"`).join(', ');
    
    const improvedPrompts = `
# IMPROVED MEDICAL TRANSCRIPTION PROMPTS
# Based on feedback from ${feedback.length} transcriptions

## Common Corrections Needed:
${corrections}

## Updated Medical Terminology Corrections:
MEDICAL_TERMINOLOGY_CORRECTIONS = {
${allErrors.map(error => `    "${error.wrong}": "${error.correct}",`).join('\n')}
}

## Enhanced Prompts:
- Focus on these specific corrections
- Apply medical context for similar terms
- Prioritize accuracy for these common errors
`;

    // Copy to clipboard
    navigator.clipboard.writeText(improvedPrompts);
    toast.success('Improved prompts copied to clipboard!');
  };

  if (loading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h3>Loading feedback data...</h3>
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        background: 'white',
        borderRadius: '8px',
        padding: '20px',
        maxWidth: '90vw',
        maxHeight: '90vh',
        overflow: 'auto',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, color: '#333' }}>📊 Admin Dashboard - Feedback Analysis</h2>
          <button
            onClick={onClose}
            style={{
              padding: '8px 16px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              background: 'white',
              cursor: 'pointer'
            }}
          >
            Close
          </button>
        </div>

        <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
          <button
            onClick={fetchFeedback}
            style={{
              padding: '8px 16px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            🔄 Refresh Data
          </button>
          <button
            onClick={generatePrompts}
            style={{
              padding: '8px 16px',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            🤖 Generate Improved Prompts
          </button>
        </div>

        {feedback.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            <h3>No feedback data available</h3>
            <p>Submit some feedback from the transcription page to see data here.</p>
          </div>
        ) : (
          <div style={{ overflow: 'auto', maxHeight: '60vh' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ddd' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa' }}>
                  <th style={{ border: '1px solid #ddd', padding: '12px', textAlign: 'left' }}>Date</th>
                  <th style={{ border: '1px solid #ddd', padding: '12px', textAlign: 'left' }}>Rating</th>
                  <th style={{ border: '1px solid #ddd', padding: '12px', textAlign: 'left' }}>Errors Found</th>
                  <th style={{ border: '1px solid #ddd', padding: '12px', textAlign: 'left' }}>Transcription Preview</th>
                </tr>
              </thead>
              <tbody>
                {feedback.map((item, index) => (
                  <tr key={index} style={{ backgroundColor: index % 2 === 0 ? '#fff' : '#f8f9fa' }}>
                    <td style={{ border: '1px solid #ddd', padding: '12px' }}>
                      {new Date(item.timestamp).toLocaleString()}
                    </td>
                    <td style={{ border: '1px solid #ddd', padding: '12px' }}>
                      {item.rating > 0 ? `${item.rating} ⭐` : 'No rating'}
                    </td>
                    <td style={{ border: '1px solid #ddd', padding: '12px' }}>
                      {item.errors_found && item.errors_found.length > 0 ? (
                        <div>
                          {item.errors_found.map((error, errorIndex) => (
                            <div key={errorIndex} style={{ marginBottom: '5px', fontSize: '12px' }}>
                              <strong style={{ color: '#dc3545' }}>❌ {error.wrong}</strong>
                              <br />
                              <strong style={{ color: '#28a745' }}>✅ {error.correct}</strong>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span style={{ color: '#666' }}>No errors reported</span>
                      )}
                    </td>
                    <td style={{ border: '1px solid #ddd', padding: '12px', maxWidth: '300px', wordWrap: 'break-word' }}>
                      {item.transcription_preview}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#333' }}>📈 Summary:</h4>
          <p style={{ margin: '5px 0', color: '#666' }}>
            <strong>Total Feedback:</strong> {feedback.length} submissions
          </p>
          <p style={{ margin: '5px 0', color: '#666' }}>
            <strong>Total Errors:</strong> {feedback.reduce((sum, item) => sum + (item.total_errors || 0), 0)} corrections
          </p>
          <p style={{ margin: '5px 0', color: '#666' }}>
            <strong>Average Rating:</strong> {
              feedback.filter(item => item.rating > 0).length > 0 
                ? (feedback.reduce((sum, item) => sum + item.rating, 0) / feedback.filter(item => item.rating > 0).length).toFixed(1)
                : 'No ratings'
            } ⭐
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
