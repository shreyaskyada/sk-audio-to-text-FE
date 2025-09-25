import React, { useState, useCallback } from 'react';
import styled from 'styled-components';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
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
  animation: bounce 2s infinite;
  
  @keyframes bounce {
    0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
    40% { transform: translateY(-10px); }
    60% { transform: translateY(-5px); }
  }
`;

const DropzoneContainer = styled.div`
  border: 3px dashed ${props => props.isDragActive ? '#667eea' : '#e9ecef'};
  border-radius: 12px;
  padding: 40px 20px;
  text-align: center;
  background: ${props => props.isDragActive ? '#f8f9ff' : '#fafafa'};
  transition: all 0.3s ease;
  cursor: pointer;
  margin-bottom: 20px;
  
  &:hover {
    border-color: #667eea;
    background: #f8f9ff;
  }
`;

const DropzoneText = styled.div`
  color: #6c757d;
  font-size: 16px;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

const DropzoneIcon = styled.div`
  font-size: 20px;
  animation: wiggle 1.5s ease-in-out infinite;
  
  @keyframes wiggle {
    0%, 7% { transform: rotateZ(0); }
    15% { transform: rotateZ(-15deg); }
    20% { transform: rotateZ(10deg); }
    25% { transform: rotateZ(-10deg); }
    30% { transform: rotateZ(6deg); }
    35% { transform: rotateZ(-4deg); }
    40%, 100% { transform: rotateZ(0); }
  }
`;

const DropzoneSubtext = styled.div`
  color: #adb5bd;
  font-size: 14px;
`;

const FileInfo = styled.div`
  background: #e3f2fd;
  border: 1px solid #bbdefb;
  border-radius: 8px;
  padding: 15px;
  margin: 20px 0;
  display: flex;
  align-items: center;
  gap: 15px;
`;

const FileIcon = styled.div`
  font-size: 24px;
`;

const FileDetails = styled.div`
  flex: 1;
`;

const FileName = styled.div`
  font-weight: 600;
  color: #1976d2;
  margin-bottom: 5px;
`;

const FileSize = styled.div`
  color: #666;
  font-size: 14px;
`;

const UploadButton = styled.button`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 12px 30px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 20px auto;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const Spinner = styled.div`
  width: 20px;
  height: 20px;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #ffffff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const ResultContainer = styled.div`
  margin-top: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #28a745;
`;

const ResultTitle = styled.h3`
  color: #28a745;
  margin-bottom: 15px;
  font-size: 18px;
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
  max-height: 400px;
  overflow-y: auto;
`;

const Metadata = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-top: 15px;
`;

const MetadataItem = styled.div`
  background: white;
  padding: 10px 15px;
  border-radius: 6px;
  border: 1px solid #dee2e6;
`;

const MetadataLabel = styled.div`
  font-weight: 600;
  color: #666;
  font-size: 12px;
  text-transform: uppercase;
  margin-bottom: 5px;
`;

const MetadataValue = styled.div`
  color: #333;
  font-size: 14px;
`;

const ClearButton = styled.button`
  background: #6c757d;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  margin-left: auto;
  
  &:hover {
    background: #5a6268;
  }
`;

const CopyButton = styled.button`
  background: #28a745;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 15px;
  transition: all 0.3s ease;
  
  &:hover {
    background: #218838;
    transform: translateY(-1px);
  }
  
  &:active {
    transform: translateY(0);
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 15px;
  justify-content: flex-end;
`;

const CopySuccessMessage = styled.div`
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
  border-radius: 6px;
  padding: 10px 15px;
  margin-top: 10px;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const AudioTranscription = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [transcription, setTranscription] = useState(null);
  const [copySuccess, setCopySuccess] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      
      // Validate file type
      if (!file.type.startsWith('audio/')) {
        toast.error('Please select an audio file');
        return;
      }
      
      // Validate file size (100MB limit)
      const maxSize = 100 * 1024 * 1024; // 100MB
      if (file.size > maxSize) {
        toast.error('File size must be less than 100MB');
        return;
      }
      
      setSelectedFile(file);
      setTranscription(null); // Clear previous transcription when new file is selected
      setCopySuccess(false); // Reset copy success message
      toast.success('File selected successfully - Previous transcription cleared');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'audio/*': ['.mp3', '.wav', '.m4a', '.ogg', '.flac', '.aac', '.wma']
    },
    maxFiles: 1
  });

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select a file first');
      return;
    }

    setIsUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await axios.post(API_ENDPOINTS.TRANSCRIBE, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setTranscription(response.data);
      toast.success('Transcription completed successfully!');
      
    } catch (error) {
      console.error('Upload error:', error);
      const message = error.response?.data?.detail || 'Upload failed. Please try again.';
      toast.error(message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setTranscription(null);
    setCopySuccess(false);
  };

  const handleCopyTranscription = async () => {
    if (!transcription?.text) {
      toast.error('No transcription to copy');
      return;
    }

    try {
      await navigator.clipboard.writeText(transcription.text);
      setCopySuccess(true);
      toast.success('Transcription copied to clipboard!');
      
      // Hide success message after 3 seconds
      setTimeout(() => {
        setCopySuccess(false);
      }, 3000);
    } catch (error) {
      console.error('Failed to copy:', error);
      toast.error('Failed to copy transcription');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds) => {
    if (!seconds) return 'Unknown';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <Container>
      <Title>
        <TitleIcon>🎧</TitleIcon>
        Audio Transcription
      </Title>
      
      <DropzoneContainer {...getRootProps()} isDragActive={isDragActive}>
        <input {...getInputProps()} />
        <DropzoneText>
          <DropzoneIcon>🎵</DropzoneIcon>
          {isDragActive ? 'Drop the audio file here...' : 'Drag & drop an audio file here, or click to select'}
        </DropzoneText>
        <DropzoneSubtext>
          Supports MP3, WAV, M4A, OGG, FLAC, AAC, WMA (Max 100MB)
        </DropzoneSubtext>
      </DropzoneContainer>

      {selectedFile && (
        <FileInfo>
          <FileIcon>🎵</FileIcon>
          <FileDetails>
            <FileName>{selectedFile.name}</FileName>
            <FileSize>{formatFileSize(selectedFile.size)}</FileSize>
          </FileDetails>
          <ClearButton onClick={handleClear}>Clear</ClearButton>
        </FileInfo>
      )}

      {selectedFile && (
        <UploadButton onClick={handleUpload} disabled={isUploading}>
          {isUploading ? (
            <>
              <Spinner />
              Transcribing...
            </>
          ) : (
            <>
              🎤 Transcribe Audio
            </>
          )}
        </UploadButton>
      )}

      {transcription && (
        <ResultContainer>
          <ResultTitle>✅ Transcription Complete</ResultTitle>
          
          <TranscriptionText>
            {transcription.text}
          </TranscriptionText>
          
          <ButtonContainer>
            <CopyButton onClick={handleCopyTranscription}>
              📋 Copy Transcription
            </CopyButton>
          </ButtonContainer>
          
          {copySuccess && (
            <CopySuccessMessage>
              ✅ Copied to clipboard successfully!
            </CopySuccessMessage>
          )}
          
          <Metadata>
            <MetadataItem>
              <MetadataLabel>Language</MetadataLabel>
              <MetadataValue>{transcription.language}</MetadataValue>
            </MetadataItem>
            
            <MetadataItem>
              <MetadataLabel>Confidence</MetadataLabel>
              <MetadataValue>{Math.round(transcription.confidence * 100)}%</MetadataValue>
            </MetadataItem>
            
            <MetadataItem>
              <MetadataLabel>Duration</MetadataLabel>
              <MetadataValue>{formatDuration(transcription.duration)}</MetadataValue>
            </MetadataItem>
            
            <MetadataItem>
              <MetadataLabel>Completed</MetadataLabel>
              <MetadataValue>{new Date(transcription.created_at).toLocaleString()}</MetadataValue>
            </MetadataItem>
          </Metadata>
        </ResultContainer>
      )}
    </Container>
  );
};

export default AudioTranscription;

