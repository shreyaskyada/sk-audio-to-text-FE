import React, { useState } from 'react';
import { toast } from 'react-toastify';

const DetailedFeedbackForm = ({ transcriptionText, onClose }) => {
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState([{ wrong: '', correct: '' }]);

  const addErrorField = () => {
    setErrors([...errors, { wrong: '', correct: '' }]);
  };

  const removeErrorField = (index) => {
    if (errors.length > 1) {
      setErrors(errors.filter((_, i) => i !== index));
    }
  };

  const updateError = (index, field, value) => {
    const newErrors = [...errors];
    newErrors[index][field] = value;
    setErrors(newErrors);
  };

  const submitFeedback = async () => {
    // Filter out empty error entries
    const validErrors = errors.filter(error => error.wrong.trim() && error.correct.trim());
    
    if (validErrors.length === 0 && rating === 0) {
      toast.error('Please provide at least a rating or one error correction');
      return;
    }

    const feedbackData = {
      rating: rating,
      rating_text: rating > 0 ? `${rating} stars` : 'No rating given',
      transcription_preview: transcriptionText.substring(0, 100) + '...',
      errors_found: validErrors,
      total_errors: validErrors.length,
      feedback_type: 'detailed_medical_correction'
    };

    try {
      // Send to server
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'https://audio-to-text-topaz.vercel.app'}/api/v1/feedback/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(feedbackData)
      });

      if (response.ok) {
        toast.success('Detailed feedback submitted successfully!');
        console.log('📝 DETAILED FEEDBACK SENT:', feedbackData);
      } else {
        throw new Error('Failed to send feedback');
      }
    } catch (error) {
      console.error('Error sending feedback:', error);
      toast.error('Failed to send feedback');
    }

    onClose();
  };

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
        padding: '15px',
        maxWidth: '500px',
        width: '90%',
        maxHeight: '80vh',
        overflow: 'auto',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
      }}>
        <h3 style={{ margin: '0 0 15px 0', color: '#333', textAlign: 'center', fontSize: '18px' }}>
          📝 Report Errors
        </h3>
        
        {/* Rating Section - Compact */}
        <div style={{ marginBottom: '15px', textAlign: 'center' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
            Rating (1-5 stars):
          </label>
          <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '20px',
                  cursor: 'pointer',
                  color: star <= rating ? '#ffc107' : '#ddd',
                  transition: 'color 0.2s'
                }}
              >
                ⭐
              </button>
            ))}
          </div>
        </div>

        {/* Error Corrections Section - Compact */}
        <div style={{ marginBottom: '15px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h4 style={{ margin: 0, color: '#333', fontSize: '14px' }}>
              🔍 Errors Found:
            </h4>
            <button
              type="button"
              onClick={addErrorField}
              style={{
                padding: '4px 8px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '3px',
                cursor: 'pointer',
                fontSize: '11px'
              }}
            >
              + Add
            </button>
          </div>
          
          {errors.map((error, index) => (
            <div key={index} style={{ 
              marginBottom: '10px', 
              padding: '10px', 
              border: '1px solid #ddd', 
              borderRadius: '4px',
              backgroundColor: '#f8f9fa'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontWeight: '600', color: '#333', fontSize: '12px' }}>Error #{index + 1}:</span>
                {errors.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeErrorField(index)}
                    style={{
                      padding: '2px 6px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '2px',
                      cursor: 'pointer',
                      fontSize: '10px'
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>
              
              <div style={{ marginBottom: '8px' }}>
                <label style={{ display: 'block', marginBottom: '3px', fontWeight: '600', color: '#dc3545', fontSize: '11px' }}>
                  Wrong:
                </label>
                <textarea
                  value={error.wrong}
                  onChange={(e) => updateError(index, 'wrong', e.target.value)}
                  placeholder="Incorrect text..."
                  style={{
                    width: '100%',
                    padding: '6px',
                    border: '1px solid #dc3545',
                    borderRadius: '3px',
                    fontSize: '12px',
                    minHeight: '40px',
                    resize: 'vertical'
                  }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '3px', fontWeight: '600', color: '#28a745', fontSize: '11px' }}>
                  Correct:
                </label>
                <textarea
                  value={error.correct}
                  onChange={(e) => updateError(index, 'correct', e.target.value)}
                  placeholder="Correct text..."
                  style={{
                    width: '100%',
                    padding: '6px',
                    border: '1px solid #28a745',
                    borderRadius: '3px',
                    fontSize: '12px',
                    minHeight: '40px',
                    resize: 'vertical'
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons - Compact */}
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '15px' }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 16px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              background: 'white',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: '600'
            }}
          >
            Cancel
          </button>
          <button
            onClick={submitFeedback}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderRadius: '4px',
              background: '#28a745',
              color: 'white',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: '600'
            }}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default DetailedFeedbackForm;
