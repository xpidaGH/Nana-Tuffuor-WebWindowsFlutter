import React, { useState, useEffect, useRef } from 'react';
import { guideTranslations, GuideContent } from '../data/guideTranslations';
import { 
  X, Play, Pause, Square, Volume2, Globe, Shield, Radio, MapPin, HardDrive, 
  HelpCircle, AlertTriangle, MessageSquare, Info, ChevronRight, CheckCircle, Wifi,
  Video, VideoOff, Download
} from 'lucide-react';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserGuideModal({ isOpen, onClose }: UserGuideModalProps) {
  const [selectedLang, setSelectedLang] = useState<string>('en');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [systemVoices, setSystemVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [activeVoice, setActiveVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [currentReadingSection, setCurrentReadingSection] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Screen recording and audio synchronization state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingDuration, setRecordingDuration] = useState<number>(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<any>(null);

  // Load system voices for TTS
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setSystemVoices(voices);
    };

    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const content: GuideContent = guideTranslations[selectedLang] || guideTranslations['en'];

  // Identify matching voice for the selected language
  useEffect(() => {
    if (systemVoices.length === 0) return;

    let targetCode = content.voiceLangCode;
    
    // Explicit Wu (wuu) fallback to standard Chinese (zh) if wuu is unavailable
    if (selectedLang === 'wuu') {
      const wuVoice = systemVoices.find(v => v.lang.toLowerCase().startsWith('wuu') || v.lang.toLowerCase().includes('shanghai'));
      if (!wuVoice) {
        // Fallback to standard Chinese zh engine
        targetCode = 'zh-CN';
      }
    }

    // Try finding exact match or starting with prefix
    let matchedVoice = systemVoices.find(v => v.lang.toLowerCase() === targetCode.toLowerCase());
    if (!matchedVoice) {
      matchedVoice = systemVoices.find(v => v.lang.toLowerCase().startsWith(targetCode.toLowerCase().split('-')[0]));
    }
    // General fallback to system default
    if (!matchedVoice) {
      matchedVoice = systemVoices.find(v => v.default) || systemVoices[0];
    }

    setActiveVoice(matchedVoice || null);
  }, [selectedLang, systemVoices, content.voiceLangCode]);

  // Clean up synthesis on unmount or language swap
  useEffect(() => {
    stopSpeaking();
  }, [selectedLang]);

  // Handle Play/Stop/Pause
  const startSpeaking = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      alert("TTS SpeechSynthesis is not supported on this browser.");
      return;
    }

    // If currently paused, resume instead
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    window.speechSynthesis.cancel(); // Stop any ongoing speech

    // Prepare full text reading script structured down the inverted pyramid
    const script = `
      ${content.langName} User Guide.
      Executive Summary: ${content.executiveSummary}
      Phase 1: ${content.setupPhase.title}. UI Context: ${content.setupPhase.uiContext}. Action: ${content.setupPhase.action}
      Phase 2: ${content.triggerAlerts.title}. UI Context: ${content.triggerAlerts.uiContext}. Action: ${content.triggerAlerts.action}
      Phase 3: ${content.postActivation.title}. UI Context: ${content.postActivation.uiContext}. Action: ${content.postActivation.action}
      Troubleshooting: ${content.troubleshooting.title}. GPS diagnostics: ${content.troubleshooting.gpsText}. Updated contacts: ${content.troubleshooting.contactsText}
    `;

    const utterance = new SpeechSynthesisUtterance(script);
    if (activeVoice) {
      utterance.voice = activeVoice;
    }
    // Support correct voice tag
    utterance.lang = activeVoice ? activeVoice.lang : content.voiceLangCode;

    // Cross-browser mobile webview workarounds (resetting rate and pitch)
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
      setCurrentReadingSection("all");
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentReadingSection(null);
    };

    utterance.onerror = (e) => {
      console.error("SpeechSynthesis error:", e);
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentReadingSection(null);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const pauseSpeaking = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.pause();
    setIsPaused(true);
    setIsPlaying(false);
  };

  const stopSpeaking = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentReadingSection(null);
  };

  // Cleanup timers & streams on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startScreenRecording = async () => {
    if (typeof window === 'undefined' || !navigator.mediaDevices || !(navigator.mediaDevices as any).getDisplayMedia) {
      alert("Screen recording is not fully supported in this browser context. Please ensure you are using a modern desktop browser (Chrome, Safari, Firefox, Edge) over secure connection.");
      return;
    }

    try {
      // 1. Capture screen with user consent (enable system audio to capture played voiceover TTS)
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        },
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        }
      });

      streamRef.current = screenStream;
      const chunks: Blob[] = [];

      // Detect compatible media mimeType formats
      let options = { mimeType: 'video/webm;codecs=vp9,opus' };
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options = { mimeType: 'video/webm;codecs=vp8,opus' };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
          options = { mimeType: 'video/webm' };
        }
      }

      const mediaRecorder = new MediaRecorder(screenStream, options);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        
        // Auto trigger download of video walkthrough
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `nanasos_walkthrough_${selectedLang}_${new Date().toISOString().slice(0, 10)}.webm`;
        document.body.appendChild(a);
        a.click();
        
        setTimeout(() => {
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
        }, 150);

        // Terminate active screen streams
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }

        setIsRecording(false);
        setRecordingDuration(0);
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        
        stopSpeaking();
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingDuration(0);

      // Setup live seconds counter
      timerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);

      // Automatically play TTS Voiceover Narration in background to feed audio into stream
      startSpeaking();

      // Stop if browser "Stop Sharing" button is clicked
      screenStream.getVideoTracks()[0].onended = () => {
        stopScreenRecording();
      };

    } catch (err) {
      console.error("Screen recording setup failed:", err);
    }
  };

  const stopScreenRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center p-3 md:p-6 bg-slate-950/80 backdrop-blur-md">
      <div 
        id="nanasos-visual-guide-modal"
        className="relative w-full max-w-5xl h-[90vh] flex flex-col bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100"
      >
        {/* MODAL HEADER */}
        <div className="flex items-center justify-between px-5 py-4 bg-slate-950 border-b border-slate-850 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 text-amber-500 rounded-lg border border-amber-500/25">
              <HelpCircle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-widest text-slate-100 flex items-center gap-2">
                NanaSOS Multi-lingual User Guide
              </h2>
              <p className="text-[10px] text-slate-400 font-medium">Inverted Pyramid Visual Standard Guide &bull; 20 Languages</p>
            </div>
          </div>
          
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* TTS VOICE & AUDIO CONTROLS BAR */}
        <div className="bg-slate-950/40 px-5 py-3 border-b border-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs text-slate-400 font-bold flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-amber-500" /> Choose Guide Language:
            </label>
            <select
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg text-xs py-1 px-2 text-slate-100 font-bold focus:outline-none focus:border-amber-500"
            >
              {Object.keys(guideTranslations).map((code) => (
                <option key={code} value={code}>
                  {guideTranslations[code].langName} ({code.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          {/* TTS Player Panel */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-900/60 border border-slate-850 p-1.5 rounded-xl">
            <div className="text-[9px] px-2 font-mono text-emerald-400 font-bold flex items-center gap-1">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              Background Audio Enabled
            </div>
            
            <div className="h-4 w-[1px] bg-slate-800"></div>

            <button
              onClick={startSpeaking}
              disabled={isPlaying && !isPaused}
              title="Read Guide Out Loud"
              className="p-1 rounded bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-40 transition-colors flex items-center gap-1 text-[10px] font-bold cursor-pointer"
            >
              <Play className="w-3 h-3 fill-slate-950" /> Speak
            </button>

            <button
              onClick={pauseSpeaking}
              disabled={!isPlaying || isPaused}
              title="Pause Audio Synthesis"
              className="p-1 rounded bg-slate-800 text-slate-300 hover:text-white disabled:opacity-40 transition-colors flex items-center gap-1 text-[10px] cursor-pointer"
            >
              <Pause className="w-3 h-3" /> Pause
            </button>

            <button
              onClick={stopSpeaking}
              disabled={!isPlaying && !isPaused}
              title="Stop Audio Synthesis"
              className="p-1 rounded bg-red-950/50 text-red-400 hover:bg-red-950/80 border border-red-900/40 disabled:opacity-40 transition-colors flex items-center gap-1 text-[10px] cursor-pointer"
            >
              <Square className="w-3 h-3 fill-red-400" /> Stop
            </button>

            <div className="h-4 w-[1px] bg-slate-800"></div>
            
            <div className="text-[9px] text-slate-400 px-1 truncate max-w-[160px]" title={activeVoice ? `${activeVoice.name} (${activeVoice.lang})` : 'System Default Voice'}>
              Voice: <span className="font-mono text-amber-500 font-semibold">{activeVoice ? activeVoice.name : 'Detecting...'}</span>
              {selectedLang === 'wuu' && activeVoice?.lang.startsWith('zh') && (
                <span className="text-amber-600 ml-1">(Wu Fallback zh active)</span>
              )}
            </div>
          </div>
        </div>

        {/* COMPREHENSIVE GUIDE CORE CONTENT */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-8 bg-gradient-to-b from-slate-900 to-slate-950">
          
          {/* 🎥 WALKTHROUGH RECORDING STUDIO */}
          <section className="bg-slate-950 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-850">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500/10 text-red-500 rounded-lg border border-red-500/20">
                  <Video className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-100">
                    🎥 Interactive Walkthrough Recording Studio
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    Capture this application's interface with professional multi-lingual automated audio narration.
                  </p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                {isRecording ? (
                  <button
                    onClick={stopScreenRecording}
                    className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-[11px] uppercase tracking-wider px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg cursor-pointer transition-all animate-pulse"
                  >
                    <Square className="w-3.5 h-3.5 fill-white" />
                    <span>Stop & Download ({Math.floor(recordingDuration / 60)}:{(recordingDuration % 60).toString().padStart(2, '0')})</span>
                  </button>
                ) : (
                  <button
                    onClick={startScreenRecording}
                    className="bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-extrabold text-[11px] uppercase tracking-wider px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg cursor-pointer transition-all hover:scale-[1.02]"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Start Screen Recording</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-850 text-xs space-y-1.5 leading-relaxed">
                <span className="text-[9px] uppercase font-black text-amber-500 font-mono tracking-wider block">How to record & download</span>
                <p className="text-[10.5px] text-slate-300">
                  1. Choose your walkthrough language in the selector dropdown above.
                </p>
                <p className="text-[10.5px] text-slate-300">
                  2. Click <strong className="text-red-400">Start Screen Recording</strong>. Your browser will prompt you to select a screen, window, or browser tab to capture.
                </p>
                <p className="text-[10.5px] text-slate-300">
                  3. <strong>Crucial:</strong> Be sure to check the <span className="bg-slate-950 px-1 py-0.5 rounded text-amber-400 font-semibold font-mono">"Share system audio"</span> checkbox in the browser prompt. This allows the system to record the automated multi-lingual voiceover narration!
                </p>
                <p className="text-[10.5px] text-slate-300">
                  4. The recording starts automatically, and the selected language's professional voiceover begins playing out loud.
                </p>
                <p className="text-[10.5px] text-slate-300">
                  5. Once finished, click <strong className="text-slate-100">Stop & Download</strong> to process and save the high-quality walkthrough video directly to your downloads.
                </p>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-850 text-xs flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-[9px] uppercase font-black text-amber-500 font-mono tracking-wider block">Recording details & active settings</span>
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                    <div className="bg-slate-950 p-2 rounded border border-slate-850">
                      <span className="text-zinc-500 block">Target Language:</span>
                      <span className="text-slate-200 font-bold">{content.langName} ({selectedLang.toUpperCase()})</span>
                    </div>
                    <div className="bg-slate-950 p-2 rounded border border-slate-850">
                      <span className="text-zinc-500 block">TTS Narration Voice:</span>
                      <span className="text-amber-500 font-bold truncate block">{activeVoice ? activeVoice.name : 'Detecting...'}</span>
                    </div>
                    <div className="bg-slate-950 p-2 rounded border border-slate-850">
                      <span className="text-zinc-500 block">Recording Status:</span>
                      {isRecording ? (
                        <span className="text-red-500 font-bold animate-pulse flex items-center gap-1">🔴 RECORDING</span>
                      ) : (
                        <span className="text-zinc-400">IDLE</span>
                      )}
                    </div>
                    <div className="bg-slate-950 p-2 rounded border border-slate-850">
                      <span className="text-zinc-500 block">Output Format:</span>
                      <span className="text-emerald-400 font-bold">.webm (HTML5 Video)</span>
                    </div>
                  </div>
                </div>

                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-2.5 mt-2 flex gap-2">
                  <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[9.5px] text-amber-200 leading-normal">
                    This studio utilizes native browser Media APIs to capture and synthesize recordings locally. Rest assured, your screen recordings never leave your computer.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* LEVEL 1: EXECUTIVE SUMMARY (The Broad Apex of the Inverted Pyramid) */}
          <section className="bg-slate-950/50 p-5 rounded-2xl border border-slate-850 shadow-md">
            <div className="flex items-center gap-2 mb-2 text-amber-400">
              <Info className="w-4 h-4" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider font-sans">Executive Summary</h3>
              <span className="text-[8px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded border border-amber-500/20 font-mono font-bold">1. Critical Overview</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-sans font-medium">
              {content.executiveSummary}
            </p>
          </section>

          {/* PYRAMID FLOW STEPS CONTAINER */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* LEVEL 2.1: SETUP PHASE (Snapshot 1) */}
            <div className="flex flex-col bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden shadow">
              <div className="p-3 bg-slate-950/60 border-b border-slate-850 flex items-center justify-between">
                <span className="text-[9px] font-black text-amber-500 uppercase tracking-wider font-mono">Snapshot 1 &bull; Setup Phase</span>
                <span className="text-[8px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded font-mono font-bold">Config</span>
              </div>
              
              {/* STYLIZED SNAPSHOT 1 PREVIEW: Interactive UI Mockup */}
              <div className="bg-slate-950 p-4 h-48 flex flex-col justify-between border-b border-slate-850 font-mono text-[9px] text-slate-400">
                <div className="border border-slate-800 bg-slate-900/50 rounded p-2 space-y-1">
                  <div className="flex items-center justify-between text-slate-300 font-bold border-b border-slate-800 pb-1 mb-1 text-[8px]">
                    <span>⚙️ CONFIG_PANEL</span>
                    <span className="text-emerald-400 font-normal">Active</span>
                  </div>
                  <div className="flex items-center justify-between bg-slate-950/60 p-1 rounded">
                    <span>Email Config</span>
                    <span className="text-slate-200">tuffuornana@gmail.com</span>
                  </div>
                  <div className="flex items-center justify-between bg-slate-950/60 p-1 rounded">
                    <span>Primary Mobile</span>
                    <span className="text-slate-200">+233 24 412 8901</span>
                  </div>
                </div>

                <div className="space-y-1.5 bg-slate-900/30 p-2 rounded border border-slate-800">
                  <span className="text-slate-300 font-bold text-[8px] block">System Perms Flags:</span>
                  <div className="grid grid-cols-3 gap-1 text-[7px] text-center">
                    <div className="bg-emerald-950/30 text-emerald-400 border border-emerald-900/50 p-1 rounded font-bold flex items-center justify-center gap-0.5">
                      <MapPin className="w-2 h-2" /> GPS [ON]
                    </div>
                    <div className="bg-emerald-950/30 text-emerald-400 border border-emerald-900/50 p-1 rounded font-bold flex items-center justify-center gap-0.5">
                      <Radio className="w-2 h-2" /> MIC [ON]
                    </div>
                    <div className="bg-emerald-950/30 text-emerald-400 border border-emerald-900/50 p-1 rounded font-bold flex items-center justify-center gap-0.5">
                      <CheckCircle className="w-2 h-2" /> NOTIFS
                    </div>
                  </div>
                </div>
              </div>

              {/* ACTION DESCRIPTION */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-black text-slate-200 mb-1">{content.setupPhase.title}</h4>
                  <p className="text-[10px] text-amber-500 font-bold font-mono uppercase tracking-wider mb-2">
                    UI Context: {content.setupPhase.uiContext}
                  </p>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {content.setupPhase.action}
                  </p>
                </div>
              </div>
            </div>

            {/* LEVEL 2.2: TRIGGERING ALERTS (Snapshot 2) */}
            <div className="flex flex-col bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden shadow">
              <div className="p-3 bg-slate-950/60 border-b border-slate-850 flex items-center justify-between">
                <span className="text-[9px] font-black text-amber-500 uppercase tracking-wider font-mono">Snapshot 2 &bull; SOS Trigger</span>
                <span className="text-[8px] bg-red-500/10 text-red-500 px-1.5 py-0.5 rounded font-mono font-bold">Deploy</span>
              </div>
              
              {/* STYLIZED SNAPSHOT 2 PREVIEW: SOS Buttons Mockup */}
              <div className="bg-slate-950 p-4 h-48 flex flex-col justify-center items-center gap-3 border-b border-slate-850">
                <div className="flex gap-2 w-full">
                  <div className="flex-1 bg-red-950/40 border border-red-500/40 p-2.5 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-red-950/60 transition-colors">
                    <div className="w-7 h-7 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center font-bold text-xs animate-ping absolute"></div>
                    <div className="w-7 h-7 bg-red-600 text-white rounded-full flex items-center justify-center font-bold text-[10px] relative z-10">🚨</div>
                    <span className="text-[8px] font-mono font-extrabold text-red-400">ASSAULT SOS</span>
                  </div>
                  <div className="flex-1 bg-amber-950/40 border border-amber-500/40 p-2.5 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-amber-950/60 transition-colors">
                    <div className="w-7 h-7 bg-amber-600 text-white rounded-full flex items-center justify-center font-bold text-[10px]">🏠</div>
                    <span className="text-[8px] font-mono font-extrabold text-amber-400">INTRUDER</span>
                  </div>
                </div>

                <div className="w-full bg-slate-900/60 border border-slate-800 p-2 rounded-lg flex items-center justify-between text-[7px] font-mono text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="bg-slate-800 px-1 py-0.5 rounded text-slate-300">Double Tap</span>
                    <span>Status bar to trigger covert SOS</span>
                  </div>
                  <span className="text-emerald-400 font-bold">[READY]</span>
                </div>
              </div>

              {/* ACTION DESCRIPTION */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-black text-slate-200 mb-1">{content.triggerAlerts.title}</h4>
                  <p className="text-[10px] text-amber-500 font-bold font-mono uppercase tracking-wider mb-2">
                    UI Context: {content.triggerAlerts.uiContext}
                  </p>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {content.triggerAlerts.action}
                  </p>
                </div>
              </div>
            </div>

            {/* LEVEL 2.3: POST-ACTIVATION (Snapshot 3) */}
            <div className="flex flex-col bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden shadow">
              <div className="p-3 bg-slate-950/60 border-b border-slate-850 flex items-center justify-between">
                <span className="text-[9px] font-black text-amber-500 uppercase tracking-wider font-mono">Snapshot 3 &bull; Post-Activation</span>
                <span className="text-[8px] bg-sky-500/10 text-sky-500 px-1.5 py-0.5 rounded font-mono font-bold">Track</span>
              </div>
              
              {/* STYLIZED SNAPSHOT 3 PREVIEW: Emergency Live Map & Tracking */}
              <div className="bg-slate-950 p-4 h-48 flex flex-col justify-between border-b border-slate-850 text-slate-400 font-mono text-[8px]">
                <div className="bg-slate-900 border border-slate-800 rounded p-2 flex items-center justify-between text-[7px]">
                  <span className="text-red-400 font-bold flex items-center gap-1">
                    <span className="animate-ping inline-block w-1.5 h-1.5 rounded-full bg-red-400"></span> BROADCASTING LIVE SOS
                  </span>
                  <span className="bg-slate-800 px-1 text-slate-300">00:14 mins</span>
                </div>

                {/* Simulated Map Container with targets */}
                <div className="relative flex-1 bg-slate-900/40 border border-slate-850 rounded my-1.5 overflow-hidden flex items-center justify-center">
                  {/* Grid background */}
                  <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:12px_12px] opacity-60"></div>
                  
                  {/* Emergency pin */}
                  <div className="relative flex flex-col items-center">
                    <span className="absolute inline-flex h-6 w-6 rounded-full bg-red-400 opacity-30 animate-ping"></span>
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 z-10 border border-white"></div>
                    <span className="text-[6px] font-bold bg-slate-950 text-slate-300 py-0.5 px-1 rounded border border-slate-800 mt-1">My Location</span>
                  </div>

                  <div className="absolute top-1 left-1 bg-slate-950/70 py-0.5 px-1 rounded border border-slate-850 text-[6px] text-slate-400">
                    Accuracy: 4.8m
                  </div>
                </div>

                <div className="flex gap-1">
                  <span className="bg-emerald-950 text-emerald-400 text-[6px] px-1 py-0.5 rounded border border-emerald-900/30">SMSSent</span>
                  <span className="bg-emerald-950 text-emerald-400 text-[6px] px-1 py-0.5 rounded border border-emerald-900/30">WhatsAppSent</span>
                  <span className="bg-amber-950 text-amber-400 text-[6px] px-1 py-0.5 rounded border border-amber-900/30">MicRecActive</span>
                </div>
              </div>

              {/* ACTION DESCRIPTION */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-black text-slate-200 mb-1">{content.postActivation.title}</h4>
                  <p className="text-[10px] text-amber-500 font-bold font-mono uppercase tracking-wider mb-2">
                    UI Context: {content.postActivation.uiContext}
                  </p>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {content.postActivation.action}
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* LEVEL 3: TROUBLESHOOTING (The Supporting Foundation at the Bottom of the Pyramid) */}
          <section className="bg-slate-950/40 border border-slate-850 rounded-2xl p-5 space-y-4 shadow-md">
            <div className="flex items-center gap-2 text-rose-400">
              <AlertTriangle className="w-4 h-4" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider font-sans">{content.troubleshooting.title}</h3>
              <span className="text-[8px] bg-rose-500/10 text-rose-400 px-1.5 py-0.5 rounded border border-rose-500/20 font-mono font-bold">Diagnostics & Support</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-850 space-y-1">
                <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-rose-400" /> {content.troubleshooting.gpsTitle}
                </h4>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {content.troubleshooting.gpsText}
                </p>
              </div>

              <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-850 space-y-1">
                <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-rose-400" /> {content.troubleshooting.contactsTitle}
                </h4>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {content.troubleshooting.contactsText}
                </p>
              </div>
            </div>
          </section>

        </div>

        {/* MODAL FOOTER */}
        <div className="bg-slate-950 px-6 py-4 border-t border-slate-850 flex items-center justify-between shrink-0 font-mono text-[9px] text-slate-500">
          <span>NanaSOS Core v3.14 Standard Operation Protocol System</span>
          <button 
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer text-[10px]"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
}
