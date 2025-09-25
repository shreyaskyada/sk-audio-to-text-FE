import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { toast } from 'react-toastify';
import { API_ENDPOINTS } from '../config/api';

const Container = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
`;

const Title = styled.h2`
  text-align: center;
  color: #333;
  margin-bottom: 30px;
  font-size: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
`;

const TitleIcon = styled.div`
  font-size: 28px;
  animation: pulse 2s infinite;
  
  @keyframes pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.1); }
    100% { transform: scale(1); }
  }
`;

const RecordingContainer = styled.div`
  text-align: center;
  margin-bottom: 30px;
`;

const RecordButton = styled.button`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  border: none;
  background: ${props => props.isRecording ? '#ff4757' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'};
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 0 auto 20px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const RecordIcon = styled.div`
  font-size: 32px;
  animation: ${props => props.isRecording ? 'pulse 1s infinite' : 'none'};
`;

const StatusText = styled.div`
  color: ${props => props.isRecording ? '#ff4757' : '#667eea'};
  font-weight: 600;
  font-size: 18px;
  margin-bottom: 10px;
`;

const AudioVisualizer = styled.div`
  display: flex;
  justify-content: center;
  align-items: end;
  gap: 3px;
  height: 60px;
  margin: 20px 0;
`;

const Bar = styled.div`
  width: 4px;
  background: ${props => props.isActive ? '#667eea' : '#e9ecef'};
  border-radius: 2px;
  transition: all 0.1s ease;
  height: ${props => props.height}px;
  animation: ${props => props.isActive ? 'barPulse 0.5s infinite alternate' : 'none'};
  
  @keyframes barPulse {
    0% { opacity: 0.7; }
    100% { opacity: 1; }
  }
`;

const TranscriptionContainer = styled.div`
  margin-top: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #28a745;
`;

const TranscriptionTitle = styled.h3`
  color: #28a745;
  margin-bottom: 15px;
  font-size: 18px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const TranscriptionText = styled.div`
  background: white;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  font-size: 16px;
  line-height: 1.6;
  color: #333;
  white-space: pre-wrap;
  min-height: 100px;
  max-height: 400px;
  overflow-y: auto;
`;

const ClearButton = styled.button`
  background: #6c757d;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  margin-top: 15px;
  
  &:hover {
    background: #5a6268;
  }
`;

const LiveTranscription = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioLevels, setAudioLevels] = useState([]);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Initialize audio visualization bars
  useEffect(() => {
    setAudioLevels(Array.from({ length: 20 }, (_, i) => ({
      id: i,
      height: Math.random() * 40 + 10,
      isActive: false
    })));
  }, []);

  // Audio visualization animation
  useEffect(() => {
    if (isRecording && analyserRef.current) {
      const updateVisualization = () => {
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        
        setAudioLevels(prev => prev.map((bar, index) => ({
          ...bar,
          height: Math.random() * 40 + 10,
          isActive: dataArray[index % dataArray.length] > 50
        })));
        
        animationFrameRef.current = requestAnimationFrame(updateVisualization);
      };
      
      updateVisualization();
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      setAudioLevels(prev => prev.map(bar => ({ ...bar, isActive: false })));
    }
  }, [isRecording]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });
      
      // Set up audio visualization
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      source.connect(analyserRef.current);
      
      // Set up media recorder
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processAudio(audioBlob);
        
        // Clean up
        stream.getTracks().forEach(track => track.stop());
        if (audioContextRef.current) {
          audioContextRef.current.close();
        }
      };
      
      mediaRecorderRef.current.start(1000); // Collect data every second
      setIsRecording(true);
      toast.success('Recording started! Speak now...');
      
    } catch (error) {
      console.error('Error accessing microphone:', error);
      toast.error('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.info('Recording stopped. Processing...');
    }
  };

  const processAudio = async (audioBlob) => {
    setIsProcessing(true);
    
    try {
      const formData = new FormData();
      formData.append('file', audioBlob, 'recording.webm');
      
      const response = await fetch(API_ENDPOINTS.TRANSCRIBE, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Transcription failed');
      }
      
      const result = await response.json();
      setTranscription(prev => prev + (prev ? '\n\n' : '') + result.text);
      toast.success('Transcription completed!');
      
    } catch (error) {
      console.error('Transcription error:', error);
      toast.error('Transcription failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const clearTranscription = () => {
    setTranscription('');
    toast.info('Transcription cleared');
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <Container>
      <Title>
        <TitleIcon>🎤</TitleIcon>
        Live Speech Transcription
      </Title>
      
      <RecordingContainer>
        <StatusText isRecording={isRecording}>
          {isRecording ? '🔴 Recording...' : '⏹️ Ready to Record'}
        </StatusText>
        
        <RecordButton 
          onClick={toggleRecording} 
          disabled={isProcessing}
          isRecording={isRecording}
        >
          <RecordIcon isRecording={isRecording}>
            {isRecording ? '⏹️' : '🎤'}
          </RecordIcon>
          {isRecording ? 'Stop' : 'Start'}
        </RecordButton>
        
        <AudioVisualizer>
          {audioLevels.map(bar => (
            <Bar
              key={bar.id}
              height={bar.height}
              isActive={bar.isActive}
            />
          ))}
        </AudioVisualizer>
        
        <p style={{ color: '#6c757d', fontSize: '14px' }}>
          {isRecording 
            ? 'Speak clearly into your microphone' 
            : 'Click the microphone to start recording'
          }
        </p>
      </RecordingContainer>

      {(transcription || isProcessing) && (
        <TranscriptionContainer>
          <TranscriptionTitle>
            📝 Live Transcription
            {isProcessing && <span style={{ fontSize: '14px', color: '#ffc107' }}> (Processing...)</span>}
          </TranscriptionTitle>
          
          <TranscriptionText>
            {transcription || (isProcessing ? 'Processing your speech...' : '')}
          </TranscriptionText>
          
          {transcription && (
            <ClearButton onClick={clearTranscription}>
              Clear Transcription
            </ClearButton>
          )}
        </TranscriptionContainer>
      )}
    </Container>
  );
};

export default LiveTranscription;
