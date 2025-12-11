import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { Mic, MicOff, X, Activity, Volume2, Loader2, Play } from 'lucide-react';

function float32ToInt16(float32: Float32Array): Int16Array {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    let s = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  return int16;
}

function base64ToBytes(base64: string): Uint8Array {
  const binString = atob(base64);
  return Uint8Array.from(binString, (m) => m.codePointAt(0)!);
}

function bytesToBase64(bytes: Uint8Array): string {
  const binString = Array.from(bytes, (x) => String.fromCodePoint(x)).join("");
  return btoa(binString);
}

async function decodeAudioData(
  bytes: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  channels: number
): Promise<AudioBuffer> {
    const pcm16 = new Int16Array(bytes.buffer);
    const buffer = ctx.createBuffer(channels, pcm16.length / channels, sampleRate);
    for (let c = 0; c < channels; c++) {
        const channelData = buffer.getChannelData(c);
        for (let i = 0; i < buffer.length; i++) {
             channelData[i] = pcm16[i * channels + c] / 32768.0;
        }
    }
    return buffer;
}

interface VoiceAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ isOpen, onClose, userName }) => {
  const [status, setStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  const [isSpeaking, setIsSpeaking] = useState(false); 
  const [isListening, setIsListening] = useState(false); 
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const analyserRef = useRef<AnalyserNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>(0);

  useEffect(() => {
    if (isOpen) {
      connectToLiveAPI();
    } else {
      disconnect();
    }
    return () => {
      disconnect();
    };
  }, [isOpen]);

  // Visualizer Loop
  useEffect(() => {
    if (!isOpen || status !== 'connected') return;

    const draw = () => {
      if (!canvasRef.current || !analyserRef.current) return;
      
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyserRef.current.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] / 2;
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
        gradient.addColorStop(0, '#0ea5e9'); 
        gradient.addColorStop(1, '#22d3ee'); 

        ctx.fillStyle = gradient;
        const centeredX = (canvas.width / 2) - ((bufferLength * barWidth) / 4) + x; 
        
        ctx.beginPath();
        ctx.roundRect(x, canvas.height - barHeight, barWidth - 2, barHeight, 4);
        ctx.fill();

        x += barWidth + 1;
      }

      animationFrameRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animationFrameRef.current);
  }, [isOpen, status]);

  const connectToLiveAPI = async () => {
    setStatus('connecting');
    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) throw new Error("API Key missing");
      const ai = new GoogleGenAI({ apiKey });
      
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      if (outputCtx.state === 'suspended') {
        await outputCtx.resume();
      }
      audioContextRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const analyser = outputCtx.createAnalyser();
      analyser.fftSize = 64; 
      analyserRef.current = analyser;

      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      if (inputCtx.state === 'suspended') {
        await inputCtx.resume();
      }
      inputAudioContextRef.current = inputCtx;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: `You are Cognix, a friendly AI career counselor. User: ${userName || 'Student'}. Keep responses concise.`,
        },
        callbacks: {
          onopen: async () => {
            console.log('Gemini Live Connection Opened');
            setStatus('connected');
            await startMicrophone(sessionPromise);
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              setIsSpeaking(true);
              const audioCtx = audioContextRef.current;
              if (audioCtx) {
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioCtx.currentTime);
                const audioBuffer = await decodeAudioData(base64ToBytes(base64Audio), audioCtx, 24000, 1);
                const source = audioCtx.createBufferSource();
                source.buffer = audioBuffer;
                
                if (analyserRef.current) {
                    source.connect(analyserRef.current);
                    analyserRef.current.connect(audioCtx.destination);
                } else {
                    source.connect(audioCtx.destination);
                }
                
                source.onended = () => {
                    audioSourcesRef.current.delete(source);
                    if (audioSourcesRef.current.size === 0) {
                        setIsSpeaking(false);
                    }
                };

                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                audioSourcesRef.current.add(source);
              }
            }

            const interrupted = message.serverContent?.interrupted;
            if (interrupted) {
                console.log("Model interrupted");
                audioSourcesRef.current.forEach(src => {
                    try { src.stop(); } catch(e) {}
                });
                audioSourcesRef.current.clear();
                if (audioContextRef.current) {
                    nextStartTimeRef.current = audioContextRef.current.currentTime;
                }
                setIsSpeaking(false);
            }
          },
          onclose: () => {
            console.log('Gemini Live Connection Closed');
            if (isOpen) setStatus('disconnected');
          },
          onerror: (err) => {
            console.error('Gemini Live Error:', err);
            setStatus('error');
          }
        }
      });
      
    } catch (error) {
      console.error('Failed to connect:', error);
      setStatus('error');
    }
  };

  const startMicrophone = async (sessionPromise: Promise<any>) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const inputCtx = inputAudioContextRef.current;
      if (!inputCtx) return;

      const source = inputCtx.createMediaStreamSource(stream);
      sourceRef.current = source;

      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmData = float32ToInt16(inputData);
        const pcmBytes = new Uint8Array(pcmData.buffer);
        const base64Audio = bytesToBase64(pcmBytes);

        sessionPromise.then(session => {
            if (isOpen) { 
                 session.sendRealtimeInput({
                    media: {
                        mimeType: 'audio/pcm;rate=16000',
                        data: base64Audio
                    }
                 });
                 const sum = inputData.reduce((a, b) => a + Math.abs(b), 0);
                 setIsListening(sum > 0.05); 
            }
        }).catch(err => console.error("Session send failed", err));
      };

      source.connect(processor);
      processor.connect(inputCtx.destination);
      
    } catch (err) {
      console.error('Microphone error:', err);
      setStatus('error');
    }
  };

  const disconnect = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (sourceRef.current) {
        sourceRef.current.disconnect();
        sourceRef.current = null;
    }
    if (processorRef.current) {
        processorRef.current.disconnect();
        processorRef.current.onaudioprocess = null;
        processorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close();
      inputAudioContextRef.current = null;
    }
    audioSourcesRef.current.clear();
    analyserRef.current = null;
    cancelAnimationFrame(animationFrameRef.current);

    setStatus('disconnected');
    setIsSpeaking(false);
    setIsListening(false);
    nextStartTimeRef.current = 0;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/95 backdrop-blur-2xl animate-in fade-in duration-300">
      <div className="relative w-full max-w-lg mx-auto p-6 flex flex-col items-center">
        <button 
            onClick={onClose}
            className="absolute top-0 right-6 p-3 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 z-50"
        >
            <X className="w-6 h-6" />
        </button>

        <div className="absolute top-0 left-6 flex flex-col justify-center h-12">
            <h2 className="text-xl font-bold text-white tracking-tight animate-[fadeIn_0.5s_ease-out]">
                {status === 'connecting' && "Initializing..."}
                {status === 'connected' && (isSpeaking ? "Cognix" : isListening ? "You" : "Connected")}
                {status === 'error' && "Error"}
                {status === 'disconnected' && "Offline"}
            </h2>
        </div>

        <div className="relative w-full h-80 mb-8 flex items-center justify-center">
            <canvas 
                ref={canvasRef} 
                width={400} 
                height={200}
                className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${isSpeaking ? 'opacity-100' : 'opacity-0'}`}
            />
            <div className={`relative z-10 w-48 h-48 rounded-full flex items-center justify-center shadow-2xl transition-all duration-700 
                ${isSpeaking ? 'scale-75 opacity-50 blur-sm' : 'scale-100 opacity-100'}
                ${status === 'connected' ? 'bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700' : 'bg-slate-900'}
            `}>
                {status === 'connected' && isListening && !isSpeaking && (
                    <div className="absolute inset-0 rounded-full border-4 border-emerald-500/50 animate-[ping_1.5s_cubic-bezier(0,0,0.2,1)_infinite]" />
                )}
                <div className={`relative z-20 transition-transform duration-300 ${isListening ? 'scale-110' : 'scale-100'}`}>
                    {status === 'connecting' ? (
                        <Loader2 className="w-16 h-16 text-sky-500 animate-spin" />
                    ) : status === 'error' ? (
                        <MicOff className="w-16 h-16 text-red-400" />
                    ) : (
                        <Mic className={`w-16 h-16 transition-colors duration-300 ${isListening ? 'text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.6)]' : 'text-slate-400'}`} />
                    )}
                </div>
                <div className={`absolute -inset-4 rounded-full blur-2xl -z-10 transition-all duration-1000 ${status === 'connected' ? 'bg-sky-500/20' : 'bg-transparent'}`} />
            </div>
        </div>

        <div className="text-center space-y-4 max-w-sm">
            <p className="text-slate-300 text-lg leading-relaxed font-light animate-[fadeIn_1s_ease-out]">
                {status === 'connected' 
                    ? isSpeaking 
                        ? "Analyzing profile..." 
                        : isListening 
                            ? "Listening..." 
                            : "Ask me: \"What career fits my personality?\"" 
                    : "Establishing secure neural link..."}
            </p>
        </div>

        <div className="mt-12 flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700/50 backdrop-blur-md">
            <div className={`w-2 h-2 rounded-full ${
                status === 'connected' ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 
                status === 'connecting' ? 'bg-amber-400 animate-pulse' : 'bg-red-500'
            }`} />
            <span className="text-xs font-medium text-slate-400 uppercase tracking-widest">
                {status === 'connected' ? 'Live 24kHz' : status}
            </span>
            {status === 'connected' && <Activity className="w-3 h-3 text-emerald-500 ml-2" />}
        </div>
      </div>
    </div>
  );
};