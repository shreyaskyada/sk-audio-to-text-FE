// Simple script to export feedback data from localStorage
// Run this in browser console to get all feedback data

function exportFeedback() {
  const feedback = JSON.parse(localStorage.getItem('transcription_feedback') || '[]');
  
  if (feedback.length === 0) {
    console.log('No feedback data found');
    return;
  }
  
  console.log('📊 FEEDBACK SUMMARY:');
  console.log(`Total feedback entries: ${feedback.length}`);
  
  // Calculate average rating
  const avgRating = feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length;
  console.log(`Average rating: ${avgRating.toFixed(2)}/5`);
  
  // Show all feedback
  console.log('\n📝 ALL FEEDBACK:');
  feedback.forEach((f, index) => {
    console.log(`\n${index + 1}. ${f.timestamp}`);
    console.log(`   Rating: ${f.rating}/5`);
    console.log(`   Feedback: ${f.feedback || 'No feedback text'}`);
    console.log(`   Preview: ${f.transcription_preview}`);
  });
  
  // Export as downloadable JSON
  const dataStr = JSON.stringify(feedback, null, 2);
  const dataBlob = new Blob([dataStr], {type: 'application/json'});
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `feedback-${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
  
  console.log('\n✅ Feedback exported as JSON file!');
}

// Run the export
exportFeedback();
