import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { API_ENDPOINTS } from '../config/api';

const FeedbackForm = ({ transcriptionId, onClose, onFeedbackSubmitted }) => {
  const [feedback, setFeedback] = useState({
    overall_rating: 0,
    accuracy_rating: 0,
    medical_terminology_rating: 0,
    punctuation_rating: 0,
    speed_rating: 0,
    feedback_text: '',
    corrections_needed: '',
    issues_found: [],
    suggestions: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const issueOptions = [
    'Incorrect medical terminology',
    'Missing punctuation',
    'Wrong pronunciation',
    'Missing words',
    'Extra words',
    'Poor sentence structure',
    'Incorrect spelling',
    'Wrong context',
    'Audio quality issues',
    'Other'
  ];

  const handleRatingChange = (category, rating) => {
    setFeedback(prev => ({
      ...prev,
      [category]: rating
    }));
  };

  const handleIssueToggle = (issue) => {
    setFeedback(prev => ({
      ...prev,
      issues_found: prev.issues_found.includes(issue)
        ? prev.issues_found.filter(i => i !== issue)
        : [...prev.issues_found, issue]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (feedback.overall_rating === 0) {
      toast.error('Please provide an overall rating');
      return;
    }

    setIsSubmitting(true);

    try {
      const authToken = localStorage.getItem('authToken');
      
      const response = await fetch(`${API_ENDPOINTS.BASE_URL}/api/v1/feedback/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          transcription_id: transcriptionId,
          ...feedback
        })
      });

      if (!response.ok) {
        throw new Error(`Feedback submission failed: ${response.status}`);
      }

      toast.success('Thank you for your feedback!');
      onFeedbackSubmitted();
      onClose();
      
    } catch (error) {
      console.error('Feedback submission error:', error);
      toast.error('Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const StarRating = ({ rating, onRatingChange, label }) => (
    <div style={{ marginBottom: '15px' }}>
      <label style={{ 
        display: 'block', 
        marginBottom: '5px', 
        fontWeight: '600',
        color: '#333'
      }}>
        {label}:
      </label>
      <div style={{ display: 'flex', gap: '5px' }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onRatingChange(star)}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: star <= rating ? '#ffc107' : '#ddd',
              transition: 'color 0.2s'
            }}
          >
            ⭐
          </button>
        ))}
        <span style={{ marginLeft: '10px', color: '#666' }}>
          {rating}/5
        </span>
      </div>
    </div>
  );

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
        padding: '30px',
        maxWidth: '600px',
        width: '90%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <h3 style={{ margin: 0, color: '#333' }}>
            📝 Rate Transcription Quality
          </h3>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '20px',
              cursor: 'pointer',
              color: '#666'
            }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Overall Rating */}
          <StarRating
            rating={feedback.overall_rating}
            onRatingChange={(rating) => handleRatingChange('overall_rating', rating)}
            label="Overall Quality"
          />

          {/* Specific Ratings */}
          <StarRating
            rating={feedback.accuracy_rating}
            onRatingChange={(rating) => handleRatingChange('accuracy_rating', rating)}
            label="Accuracy"
          />

          <StarRating
            rating={feedback.medical_terminology_rating}
            onRatingChange={(rating) => handleRatingChange('medical_terminology_rating', rating)}
            label="Medical Terminology"
          />

          <StarRating
            rating={feedback.punctuation_rating}
            onRatingChange={(rating) => handleRatingChange('punctuation_rating', rating)}
            label="Punctuation & Grammar"
          />

          <StarRating
            rating={feedback.speed_rating}
            onRatingChange={(rating) => handleRatingChange('speed_rating', rating)}
            label="Processing Speed"
          />

          {/* Issues Found */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '10px', 
              fontWeight: '600',
              color: '#333'
            }}>
              Issues Found (select all that apply):
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
              {issueOptions.map((issue) => (
                <label key={issue} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '5px',
                  borderRadius: '4px',
                  background: feedback.issues_found.includes(issue) ? '#e3f2fd' : '#f5f5f5'
                }}>
                  <input
                    type="checkbox"
                    checked={feedback.issues_found.includes(issue)}
                    onChange={() => handleIssueToggle(issue)}
                  />
                  <span style={{ fontSize: '14px' }}>{issue}</span>
                </label>
              ))}
            </div>
          </div>

          {/* General Feedback */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '5px', 
              fontWeight: '600',
              color: '#333'
            }}>
              General Feedback:
            </label>
            <textarea
              value={feedback.feedback_text}
              onChange={(e) => setFeedback(prev => ({ ...prev, feedback_text: e.target.value }))}
              placeholder="Share your overall experience..."
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                minHeight: '80px',
                resize: 'vertical'
              }}
            />
          </div>

          {/* Corrections Needed */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '5px', 
              fontWeight: '600',
              color: '#333'
            }}>
              Specific Corrections Needed:
            </label>
            <textarea
              value={feedback.corrections_needed}
              onChange={(e) => setFeedback(prev => ({ ...prev, corrections_needed: e.target.value }))}
              placeholder="What specific corrections would improve the transcription?"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                minHeight: '80px',
                resize: 'vertical'
              }}
            />
          </div>

          {/* Suggestions */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '5px', 
              fontWeight: '600',
              color: '#333'
            }}>
              Suggestions for Improvement:
            </label>
            <textarea
              value={feedback.suggestions}
              onChange={(e) => setFeedback(prev => ({ ...prev, suggestions: e.target.value }))}
              placeholder="Any suggestions to improve the transcription service?"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                minHeight: '80px',
                resize: 'vertical'
              }}
            />
          </div>

          {/* Submit Buttons */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '10px 20px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                background: 'white',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || feedback.overall_rating === 0}
              style={{
                padding: '10px 20px',
                border: 'none',
                borderRadius: '4px',
                background: isSubmitting || feedback.overall_rating === 0 ? '#ccc' : '#007bff',
                color: 'white',
                cursor: isSubmitting || feedback.overall_rating === 0 ? 'not-allowed' : 'pointer'
              }}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FeedbackForm;
