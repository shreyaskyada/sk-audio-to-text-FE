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
        padding: '25px',
        maxWidth: '600px',
        width: '90%',
        maxHeight: '90vh',
        overflow: 'auto',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
      }}>
        <h3 style={{ margin: '0 0 20px 0', color: '#333', textAlign: 'center' }}>
          📝 Detailed Transcription Feedback
        </h3>
        
        {/* Rating Section */}
        <div style={{ marginBottom: '25px', textAlign: 'center' }}>
          <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600', fontSize: '16px' }}>
            Overall Quality Rating (1-5 stars):
          </label>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '28px',
                  cursor: 'pointer',
                  color: star <= rating ? '#ffc107' : '#ddd',
                  transition: 'color 0.2s'
                }}
              >
                ⭐
              </button>
            ))}
          </div>
          {rating > 0 && (
            <p style={{ margin: '10px 0 0 0', color: '#666', fontSize: '14px' }}>
              Selected: {rating} star{rating !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Error Corrections Section */}
        <div style={{ marginBottom: '25px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h4 style={{ margin: 0, color: '#333', fontSize: '16px' }}>
              🔍 Specific Errors Found:
            </h4>
            <button
              type="button"
              onClick={addErrorField}
              style={{
                padding: '6px 12px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              + Add Error
            </button>
          </div>
          
          {errors.map((error, index) => (
            <div key={index} style={{ 
              marginBottom: '15px', 
              padding: '15px', 
              border: '1px solid #ddd', 
              borderRadius: '6px',
              backgroundColor: '#f8f9fa'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontWeight: '600', color: '#333' }}>Error #{index + 1}:</span>
                {errors.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeErrorField(index)}
                    style={{
                      padding: '4px 8px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      fontSize: '11px'
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
              
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#dc3545' }}>
                  What was wrong:
                </label>
                <textarea
                  value={error.wrong}
                  onChange={(e) => updateError(index, 'wrong', e.target.value)}
                  placeholder="Enter the incorrect text from transcription..."
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #dc3545',
                    borderRadius: '4px',
                    fontSize: '14px',
                    minHeight: '60px',
                    resize: 'vertical'
                  }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#28a745' }}>
                  What should be correct:
                </label>
                <textarea
                  value={error.correct}
                  onChange={(e) => updateError(index, 'correct', e.target.value)}
                  placeholder="Enter the correct text..."
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #28a745',
                    borderRadius: '4px',
                    fontSize: '14px',
                    minHeight: '60px',
                    resize: 'vertical'
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginTop: '25px' }}>
          <button
            onClick={onClose}
            style={{
              padding: '10px 20px',
              border: '1px solid #ddd',
              borderRadius: '6px',
              background: 'white',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            Cancel
          </button>
          <button
            onClick={submitFeedback}
            style={{
              padding: '10px 20px',
              border: 'none',
              borderRadius: '6px',
              background: '#28a745',
              color: 'white',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            Submit Feedback
          </button>
        </div>
      </div>
    </div>
  );
};

export default DetailedFeedbackForm;
