import React, { useEffect, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "react-toastify";
import styled from "styled-components";
import { API_ENDPOINTS } from "../config/api";
import DetailedFeedbackForm from "./DetailedFeedbackForm";

const Container = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  padding: 25px;
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e9ecef;
`;

const Title = styled.h3`
  color: #333;
  font-size: 18px;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const TabContainer = styled.div`
  display: flex;
  gap: 5px;
  background: #f8f9fa;
  border-radius: 6px;
  padding: 4px;
`;

const TabButton = styled.button`
  background: ${(props) => (props.active ? "white" : "transparent")};
  color: ${(props) => (props.active ? "#667eea" : "#6c757d")};
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${(props) =>
      props.active ? "white" : "rgba(255, 255, 255, 0.5)"};
  }
`;

const ContentArea = styled.div`
  min-height: 200px;
`;

// File Upload Styles
const DropzoneContainer = styled.div`
  border: 2px dashed ${(props) => (props.isDragActive ? "#667eea" : "#e9ecef")};
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  background: ${(props) => (props.isDragActive ? "#f8f9ff" : "#fafafa")};
  transition: all 0.3s ease;
  cursor: pointer;
  margin-bottom: 15px;

  &:hover {
    border-color: #667eea;
    background: #f8f9ff;
  }
`;

const DropzoneText = styled.div`
  color: #6c757d;
  font-size: 14px;
  margin-bottom: 5px;
`;

const DropzoneSubtext = styled.div`
  color: #adb5bd;
  font-size: 12px;
`;

const FileInfo = styled.div`
  background: #e3f2fd;
  border: 1px solid #bbdefb;
  border-radius: 6px;
  padding: 12px;
  margin: 15px 0;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const FileIcon = styled.div`
  font-size: 20px;
`;

const FileDetails = styled.div`
  flex: 1;
`;

const FileName = styled.div`
  font-weight: 600;
  color: #1976d2;
  font-size: 14px;
`;

const FileSize = styled.div`
  color: #666;
  font-size: 12px;
`;

const ActionButton = styled.button`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 15px auto;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const Spinner = styled.div`
  width: 16px;
  height: 16px;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #ffffff;
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
`;

// Live Recording Styles
const RecordingContainer = styled.div`
  text-align: center;
  margin-bottom: 20px;
`;

const RecordButton = styled.button`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: none;
  background: ${(props) =>
    props.isRecording
      ? "#ff4757"
      : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"};
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  margin: 0 auto 15px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const RecordIcon = styled.div`
  font-size: 24px;
  animation: ${(props) => (props.isRecording ? "pulse 1s infinite" : "none")};
`;

const StatusText = styled.div`
  color: ${(props) => (props.isRecording ? "#ff4757" : "#667eea")};
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 10px;
`;

const AudioVisualizer = styled.div`
  display: flex;
  justify-content: center;
  align-items: end;
  gap: 2px;
  height: 40px;
  margin: 15px 0;
`;

const Bar = styled.div`
  width: 3px;
  background: ${(props) => (props.isActive ? "#667eea" : "#e9ecef")};
  border-radius: 2px;
  transition: all 0.1s ease;
  height: ${(props) => props.height}px;
  animation: ${(props) =>
    props.isActive ? "barPulse 0.5s infinite alternate" : "none"};

  @keyframes barPulse {
    0% {
      opacity: 0.7;
    }
    100% {
      opacity: 1;
    }
  }
`;

// Result Styles
const ResultContainer = styled.div`
  margin-top: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 3px solid #28a745;
`;

const ResultTitle = styled.h4`
  color: #28a745;
  margin-bottom: 10px;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
`;

const TranscriptionText = styled.div`
  background: white;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  padding: 15px;
  font-size: 14px;
  line-height: 1.5;
  color: #333;
  white-space: pre-wrap;
  min-height: 80px;
  max-height: 300px;
  overflow-y: auto;
`;

const ClearButton = styled.button`
  background: #6c757d;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  margin-top: 10px;

  &:hover {
    background: #5a6268;
  }
`;

const CompactTranscription = ({ authToken }) => {
  const [activeTab, setActiveTab] = useState("live");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  // Separate transcription states for each tab
  const [liveTranscription, setLiveTranscription] = useState("");
  const [uploadTranscription, setUploadTranscription] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioLevels, setAudioLevels] = useState([]);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [lastTranscriptionText, setLastTranscriptionText] = useState("");
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [showTranscription, setShowTranscription] = useState(true);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Supported file types for processing
  const supportedTypes = {
    "audio/mp3": [".mp3"],
    "audio/mpeg": [".mp3"],
    "audio/wav": [".wav"],
    "audio/m4a": [".m4a"],
    "audio/mp4": [".mp4"],
    "audio/webm": [".webm"],
    "audio/ogg": [".ogg", ".opus"],
    "audio/opus": [".opus"],
    "audio/flac": [".flac"],
  };

  // Initialize audio visualization bars
  useEffect(() => {
    setAudioLevels(
      Array.from({ length: 15 }, (_, i) => ({
        id: i,
        height: Math.random() * 30 + 5,
        isActive: false,
      }))
    );
  }, []);

  // Tab visibility detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsTabVisible(!document.hidden);
      if (document.hidden) {
        setShowTranscription(false);
      } else {
        setShowTranscription(true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Handle tab switching - clear other transcription when switching tabs
  useEffect(() => {
    if (activeTab === "live") {
      setUploadTranscription(""); // Clear upload transcription when switching to live
    } else if (activeTab === "upload") {
      setLiveTranscription(""); // Clear live transcription when switching to upload
    }
  }, [activeTab]);

  // Audio visualization animation
  useEffect(() => {
    if (isRecording && analyserRef.current) {
      const updateVisualization = () => {
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);

        setAudioLevels((prev) =>
          prev.map((bar, index) => ({
            ...bar,
            height: Math.random() * 30 + 5,
            isActive: dataArray[index % dataArray.length] > 50,
          }))
        );

        animationFrameRef.current = requestAnimationFrame(updateVisualization);
      };

      updateVisualization();
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      setAudioLevels((prev) =>
        prev.map((bar) => ({ ...bar, isActive: false }))
      );
    }
  }, [isRecording]);

  // File upload handlers
  const onDrop = (acceptedFiles, rejectedFiles) => {
    // Check for rejected files
    if (rejectedFiles && rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors && rejection.errors.length > 0) {
        const error = rejection.errors[0];
        if (error.code === "file-too-large") {
          toast.error("File size must be less than 100MB");
        } else if (error.code === "file-invalid-type") {
          toast.error(
            "Unsupported file format. Please use audio files (MP3, WAV, M4A, WebM, or Opus)."
          );
        } else {
          toast.error(`File error: ${error.message}`);
        }
      }
      return;
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];

      // Validate file exists and has content
      if (!file || file.size === 0) {
        toast.error("Invalid file: file is empty or corrupted");
        return;
      }

      // Check if file has an extension
      const fileExtension = file.name.split(".").pop()?.toLowerCase();
      const isOpusFile = fileExtension === "opus";

      // Validate file type - also allow Opus files by extension if MIME type detection fails
      if (
        !file.type ||
        (!Object.keys(supportedTypes).includes(file.type) && !isOpusFile)
      ) {
        toast.error(
          "Unsupported file format. Please use MP3, WAV, M4A, WebM, or Opus files."
        );
        return;
      }

      // Validate file size (100MB limit)
      const maxSize = 100 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error("File size must be less than 100MB");
        return;
      }

      setSelectedFile(file);
      toast.success(
        `File selected: ${file.name} (${formatFileSize(file.size)})`
      );
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: supportedTypes,
    maxFiles: 1,
  });

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Transcription copied to clipboard!");
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      toast.success("Transcription copied to clipboard!");
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file first");
      return;
    }

    setIsUploading(true);
    setUploadTranscription(""); // Clear previous upload transcription

    try {
      const formData = new FormData();
      // Ensure filename is set explicitly for Vercel compatibility
      formData.append("file", selectedFile, selectedFile.name);

      // Log the API endpoint and request details
      console.log("🚀 Upload Request Details:");
      console.log("API Endpoint:", API_ENDPOINTS.TRANSCRIBE);
      console.log(
        "Auth Token:",
        authToken ? `${authToken.substring(0, 20)}...` : "No token"
      );
      console.log("File Name:", selectedFile.name);
      console.log("File Size:", selectedFile.size);
      console.log("File Type:", selectedFile.type);

      // Create an AbortController for timeout handling (e.g., 5 minutes for large files)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5 * 60 * 1000); // 5 minutes

      const response = await fetch(API_ENDPOINTS.TRANSCRIBE, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${authToken}`,
          // DON'T set Content-Type header - browser must set it with boundary for FormData
        },
        body: formData,
        signal: controller.signal,
      }).catch((error) => {
        clearTimeout(timeoutId);

        // Handle AbortError (timeout)
        if (error.name === "AbortError") {
          throw new Error(
            "Upload timeout: File upload took too long. Please try a smaller file or check your connection."
          );
        }

        // Handle other network errors (CORS, etc.)
        console.error("Network error during upload:", error);
        throw new Error(
          `Network error: ${error.message}. Please check your connection and try again.`
        );
      });

      clearTimeout(timeoutId);

      // Log response details
      console.log("📡 Upload Response Details:");
      console.log("Status:", response.status);
      console.log("Status Text:", response.statusText);
      console.log("Headers:", Object.fromEntries(response.headers.entries()));

      if (response.status === 401) {
        // Token expired or invalid - redirect to login
        localStorage.removeItem("authToken");
        toast.error("Session expired. Please login again.");
        window.location.reload(); // This will trigger the login form
        return;
      }

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `Upload failed (${response.status}): `;

        try {
          const errorData = JSON.parse(errorText);
          errorMessage += errorData.detail || errorData.message || errorText;
        } catch {
          errorMessage += errorText || "Unknown error occurred";
        }

        throw new Error(errorMessage);
      }

      const result = await response.json();
      setUploadTranscription(
        (prev) => prev + (prev ? "\n\n" : "") + result.text
      );

      // Store transcription text for feedback
      setLastTranscriptionText(result.text);

      toast.success("Transcription completed!");

      // Feedback popup removed - user will click feedback link when needed
    } catch (error) {
      console.error("Upload error:", error);
      // Show detailed error message in popup
      toast.error(error.message || "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  // Live recording handlers
  const startRecording = async () => {
    try {
      setLiveTranscription(""); // Clear previous live transcription
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        },
      });

      audioContextRef.current = new (window.AudioContext ||
        window.webkitAudioContext)();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      source.connect(analyserRef.current);

      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: "audio/webm;codecs=opus",
      });

      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm",
        });
        await processAudio(audioBlob);

        stream.getTracks().forEach((track) => track.stop());
        if (audioContextRef.current) {
          audioContextRef.current.close();
        }
      };

      mediaRecorderRef.current.start(1000);
      setIsRecording(true);
      toast.success("Recording started!");
    } catch (error) {
      console.error("Error accessing microphone:", error);
      toast.error("Could not access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.info("Processing...");
    }
  };

  const processAudio = async (audioBlob) => {
    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.append("file", audioBlob, "recording.webm");

      const response = await fetch(API_ENDPOINTS.TRANSCRIBE, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
        body: formData,
      });

      if (response.status === 401) {
        // Token expired or invalid - redirect to login
        localStorage.removeItem("authToken");
        toast.error("Session expired. Please login again.");
        window.location.reload(); // This will trigger the login form
        return;
      }

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `Transcription failed (${response.status}): `;

        try {
          const errorData = JSON.parse(errorText);
          errorMessage += errorData.detail || errorData.message || errorText;
        } catch {
          errorMessage += errorText || "Unknown error occurred";
        }

        throw new Error(errorMessage);
      }

      const result = await response.json();
      const newText = result.text;
      setLiveTranscription((prev) => prev + (prev ? "\n\n" : "") + newText);

      // Store transcription text for feedback
      setLastTranscriptionText(newText);

      toast.success("Transcription completed!");

      // Feedback popup removed - user will click feedback link when needed
    } catch (error) {
      console.error("Transcription error:", error);
      // Show detailed error message in popup
      toast.error(error.message || "Transcription failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Helper functions to get current transcription based on active tab
  const getCurrentTranscription = () => {
    return activeTab === "live" ? liveTranscription : uploadTranscription;
  };

  const setCurrentTranscription = (text) => {
    if (activeTab === "live") {
      setLiveTranscription(text);
    } else {
      setUploadTranscription(text);
    }
  };

  const clearTranscription = () => {
    if (activeTab === "live") {
      setLiveTranscription("");
    } else {
      setUploadTranscription("");
    }
    setSelectedFile(null);
    setShowFeedbackForm(false);
    toast.info("Cleared");
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <Container>
      <Header>
        <Title>🎤 Audio Transcription</Title>

        <TabContainer>
          <TabButton
            active={activeTab === "live"}
            onClick={() => setActiveTab("live")}
          >
            🎤 Live
          </TabButton>
          <TabButton
            active={activeTab === "upload"}
            onClick={() => setActiveTab("upload")}
          >
            📁 Upload
          </TabButton>
        </TabContainer>
      </Header>

      <ContentArea>
        {activeTab === "live" ? (
          <RecordingContainer>
            <StatusText isRecording={isRecording}>
              {isRecording ? "🔴 Recording..." : "⏹️ Ready"}
            </StatusText>

            <RecordButton
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isProcessing}
              isRecording={isRecording}
            >
              <RecordIcon isRecording={isRecording}>
                {isRecording ? "⏹️" : "🎤"}
              </RecordIcon>
              {isRecording ? "Stop" : "Start"}
            </RecordButton>

            <AudioVisualizer>
              {audioLevels.map((bar) => (
                <Bar key={bar.id} height={bar.height} isActive={bar.isActive} />
              ))}
            </AudioVisualizer>

            <p style={{ color: "#6c757d", fontSize: "12px", margin: 0 }}>
              {isRecording ? "Speak clearly" : "Click to start recording"}
            </p>
          </RecordingContainer>
        ) : (
          <>
            <DropzoneContainer {...getRootProps()} isDragActive={isDragActive}>
              <input {...getInputProps()} />
              <DropzoneText>
                {isDragActive
                  ? "Drop audio file here..."
                  : "Drag & drop or click to select"}
              </DropzoneText>
              <DropzoneSubtext>
                MP3, WAV, M4A, WebM, Opus (Max 100MB)
              </DropzoneSubtext>
            </DropzoneContainer>

            {selectedFile && (
              <FileInfo>
                <FileIcon>🎵</FileIcon>
                <FileDetails>
                  <FileName>{selectedFile.name}</FileName>
                  <FileSize>{formatFileSize(selectedFile.size)}</FileSize>
                </FileDetails>
              </FileInfo>
            )}

            {selectedFile && (
              <ActionButton onClick={handleFileUpload} disabled={isUploading}>
                {isUploading ? (
                  <>
                    <Spinner />
                    Processing...
                  </>
                ) : (
                  <>🎯 Transcribe</>
                )}
              </ActionButton>
            )}
          </>
        )}

        {(getCurrentTranscription() || isProcessing) && (
          <ResultContainer>
            <ResultTitle>
              📝 Transcription
              {isProcessing && (
                <span style={{ fontSize: "12px", color: "#ffc107" }}>
                  {" "}
                  (Processing...)
                </span>
              )}
              {!isTabVisible && (
                <span
                  style={{
                    fontSize: "12px",
                    color: "#dc3545",
                    marginLeft: "10px",
                  }}
                >
                  🔒 Hidden (tab not active)
                </span>
              )}
            </ResultTitle>

            <TranscriptionText>
              {showTranscription && isTabVisible
                ? getCurrentTranscription() ||
                  (isProcessing ? "Processing..." : "")
                : "🔒 Transcription hidden for privacy (switch to this tab to view)"}
            </TranscriptionText>

            {getCurrentTranscription() && (
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  marginTop: "10px",
                  flexWrap: "wrap",
                }}
              >
                <ClearButton onClick={clearTranscription}>Clear</ClearButton>
                <button
                  onClick={() => copyToClipboard(getCurrentTranscription())}
                  style={{
                    padding: "6px 12px",
                    backgroundColor: "#007bff",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "12px",
                  }}
                >
                  📋 Copy Text
                </button>
                <button
                  onClick={() => setShowFeedbackForm(true)}
                  style={{
                    padding: "6px 12px",
                    backgroundColor: "#28a745",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "12px",
                  }}
                >
                  📝 Report Errors
                </button>
              </div>
            )}
          </ResultContainer>
        )}
      </ContentArea>

      {/* Detailed Feedback Modal */}
      {showFeedbackForm && (
        <DetailedFeedbackForm
          transcriptionText={lastTranscriptionText}
          onClose={() => setShowFeedbackForm(false)}
        />
      )}
    </Container>
  );
};

export default CompactTranscription;
