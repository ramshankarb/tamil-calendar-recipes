import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AudioRecorder({ onRecordingComplete, isProcessing }) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioURL, setAudioURL] = useState('');
  const [error, setError] = useState('');
  
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = async () => {
    chunksRef.current = [];
    setError('');
    setAudioURL('');
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      
      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);
        onRecordingComplete(audioBlob);
        
        // Stop all tracks on the stream
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(250); // Capture data every 250ms
      setIsRecording(true);
      setRecordingTime(0);
      
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
      
    } catch (err) {
      console.error('Error starting audio recording:', err);
      setError('Microphone access denied or unsupported.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 border border-emerald-950/30 rounded-2xl bg-slate-900/40 backdrop-blur-xl">
      <div className="relative flex items-center justify-center">
        {isRecording && (
          <div className="absolute inset-0 w-24 h-24 bg-emerald-500/20 rounded-full animate-ping" />
        )}
        
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isProcessing}
          className={`relative z-10 flex items-center justify-center w-20 h-20 rounded-full transition-all duration-300 ${
            isRecording 
              ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-[0_0_20px_rgba(225,29,72,0.4)]' 
              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
          title={isRecording ? 'Stop Recording' : 'Start Recording'}
        >
          {isRecording ? (
            <Square className="w-8 h-8 fill-current" />
          ) : isProcessing ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : (
            <Mic className="w-8 h-8" />
          )}
        </button>
      </div>

      <div className="mt-4 text-center">
        {isRecording ? (
          <div className="flex flex-col items-center space-y-1">
            <span className="text-rose-400 font-medium text-sm animate-pulse">Recording Voice Note...</span>
            <span className="text-xl font-mono text-white">{formatTime(recordingTime)}</span>
          </div>
        ) : isProcessing ? (
          <span className="text-emerald-400 font-medium text-sm flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Transcribing and extracting recipe details...
          </span>
        ) : (
          <span className="text-slate-400 text-sm">
            Click to record a voice note (e.g. "For Pournami prepare Payasam with Milk, Rice, Sugar.")
          </span>
        )}
      </div>

      {/* Waveform Micro-Visualizer */}
      {isRecording && (
        <div className="flex items-center gap-1 h-6 mt-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((bar) => {
            const delay = Math.random() * 0.8;
            return (
              <div 
                key={bar} 
                className="w-1 bg-emerald-500 rounded-full animate-bounce" 
                style={{ 
                  height: `${Math.floor(Math.random() * 20) + 4}px`,
                  animationDuration: `${0.6 + delay}s`
                }} 
              />
            );
          })}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 mt-4 text-rose-400 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
