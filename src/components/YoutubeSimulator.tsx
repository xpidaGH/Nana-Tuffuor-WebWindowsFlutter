import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, SkipForward, RotateCcw, Youtube, Upload, User, CheckCircle, 
  Video, Smartphone, Settings, HelpCircle, X, ExternalLink, Lock, Shield,
  Volume2, Wifi, MapPin, FileText, RefreshCw, AlertTriangle, Check
} from 'lucide-react';

interface YoutubeSimulatorProps {
  onClose: () => void;
  lang?: string;
  addLog?: (type: 'info' | 'success' | 'warning' | 'alert', msg: string) => void;
}

interface Scene {
  id: number;
  timeRange: string;
  title: string;
  subtitle: string;
  narration: string;
  caption: string;
  overlayText: string[];
  leftAction: {
    title: string;
    description: string;
    visualType: 'network' | 'form' | 'trigger' | 'cloud' | 'map' | 'shield' | 'tower' | 'cleanup' | 'outro';
  };
  rightApp: {
    screenName: string;
    details: string;
  };
}

export const YoutubeSimulator: React.FC<YoutubeSimulatorProps> = ({ onClose, lang = 'en', addLog }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [sceneProgress, setSceneProgress] = useState(0); // 0 to 100%
  const [showOAuthModal, setShowOAuthModal] = useState(false);
  const [isOAuthConnected, setIsOAuthConnected] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadPercent, setUploadPercent] = useState(0);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [subscribers, setSubscribers] = useState(1420);
  const [videoTitle, setVideoTitle] = useState('NANA SOS: Ultimate Failsafe Mobile distress Beacon & Cyber Shield [Official Guide]');
  const [videoDescription, setVideoDescription] = useState(
    `Official step-by-step video guide for Nana SOS, the ultimate Android/Web/Windows distress beacon. \n\n` +
    `Chapters:\n` +
    `0:00 - The Hook & Core Failsafe Solution\n` +
    `0:45 - Initialization & WhatsApp Scan\n` +
    `2:00 - Covert Trigger & Crash Sensors\n` +
    `3:15 - Cloud Transmitters Docket\n` +
    `4:45 - Live GPS Telemetry map\n` +
    `6:00 - Cyber Shield & Heartbeat Vibrations\n` +
    `7:15 - Override DND Alarms\n` +
    `8:30 - TTS & Coordinate Purge\n` +
    `9:15 - Subscribe to @NanaTuffuor-c7z!`
  );

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const scenes: Scene[] = [
    {
      id: 1,
      timeRange: '0:00 - 0:45',
      title: 'Scene 1: The Hook & Core Failsafe Solution',
      subtitle: 'Unstable internet drops. Offline carrier SMS fallback secures your circle.',
      narration: 'In a critical distress scenario, every split second dictates survival. But traditional emergency apps rely heavily on unstable internet connections that drop in rural dead zones, leaving you vulnerable. Introducing Nana SOS—the most advanced, double-armored tactical distress beacon designed for absolute safety, featuring instant Carrier SMS fallbacks, military-grade end-to-end encryption, and live Google Cloud telemetry syncing.',
      caption: 'In a critical distress scenario, every split second dictates survival. Nana SOS provides offline Carrier SMS fallfalls with zero internet connection.',
      overlayText: [
        'NANA SOS: THE ULTIMATE EMERGENCY BEACON',
        'NATIVE CARRIER SMS FAILSAFE GATES',
        'WEB, MOBILE & WINDOWS STANDALONE CAPABLE'
      ],
      leftAction: {
        title: 'Network Dead Zone Simulated',
        description: 'Simulating active network loss. Celular internet drops to zero, while core carrier SMS fallback registers prime standby status.',
        visualType: 'network'
      },
      rightApp: {
        screenName: 'Nana SOS Active Console',
        details: 'GPS Lock active. Alert: Zero credits carrier warning flashing to protect user from carrier gaps.'
      }
    },
    {
      id: 2,
      timeRange: '0:45 - 2:00',
      title: 'Scene 2: First Boot & Initialization Wizard',
      subtitle: 'Dynamic device ID generation & interactive WhatsApp setup check.',
      narration: 'On first boot, Nana SOS generates a cryptographically secure, unique hardware Device ID. It immediately scans for local WhatsApp installation. If missing, a prominent system warning is raised prompting an immediate install. The setup wizard collects your vital credentials and those of your designated respondents, ensuring your network is locked in before any crisis occurs.',
      caption: 'Generates secure cryptographic Device ID, automatically scans WhatsApp, and structures vital credentials setup.',
      overlayText: [
        'CRYPTO DEVICE ID INITIALIZATION',
        'AUTOMATIC WHATSAPP INSTANT SCANNING',
        'ENCRYPTED RESPONDENT MATRIX'
      ],
      leftAction: {
        title: 'WhatsApp Scan Handshake',
        description: 'Initiating local phone scan. Detecting WhatsApp binaries... Scan complete. Warning prompt initialized to install companion app.',
        visualType: 'form'
      },
      rightApp: {
        screenName: 'Setup Wizard Module',
        details: 'Collecting User Mobile, WhatsApp, and Emails alongside 3 Registered Respondent profiles.'
      }
    },
    {
      id: 3,
      timeRange: '2:00 - 3:15',
      title: 'Scene 3: Covert Activation & Crash Detection',
      subtitle: 'Volume key long-press and accelerometer collision trigger guides.',
      narration: 'When speed is paramount, Nana SOS offers two covert trigger vectors. First, a simple long-press of physical volume keys initiates a covert General Emergency. Second, the real-time accelerometer monitors sudden velocity differentials—such as vehicle crashes. Both actions prompt a 10-second cancel dialog. If left untouched, the system automatically engages vibrate-only silent mode, overrides system volumes, locks application priority, and transmits.',
      caption: 'Volume keys long-press triggers covert distress. Acceleration crash sensors trigger 10s automatic cancel countdown.',
      overlayText: [
        'COVERT VOLUME KEY PRESS TRACE',
        '10-SECOND FAILSAFE CANCEL DIALOG',
        'ACCELEROMETER VEHICLE CRASH SENSORS'
      ],
      leftAction: {
        title: 'G-Force Threshold Triggered',
        description: 'Sudden deceleration spike of 6.2G detected. Vehicle crash loop engaged. Dispatching 10s cancel safety dialog override.',
        visualType: 'trigger'
      },
      rightApp: {
        screenName: 'Auto-Distress Failsafe Timer',
        details: 'COUNTDOWN ACTIVE: 07 seconds remaining to stop automatic responder dispatch.'
      }
    },
    {
      id: 4,
      timeRange: '3:15 - 4:45',
      title: 'Scene 4: Emergencies Subpages & The Cloud Transmitters',
      subtitle: 'Selective whistleblower credentials transmission and live voice grabs.',
      narration: 'Each emergency subpage—from Assault and Intruder to Medical, Road, Fire, and Anxious Trips—is fully customizable. For whistleblower and critical high-threat profiles, we have implemented the Cloud Transmitters Docket. Choose exactly which encrypted dossiers, vCards, or ledgers to transmit. Pair them with specific contacts. Clicking the Master Panic button instantly triggers a background audio capturer and camera lens frame-grab, uploading compressed files directly to Google Cloud Storage while streaming GPS coordinates.',
      caption: 'Select precise whistleblower credentials to dispatch. Instant silent voice recording streams directly to cloud storage.',
      overlayText: [
        'GRANULAR CLOUD TRANSMITTERS DOCKET',
        'SILENT BACKGROUND VOICE RECORDINGS',
        'SINGLE-TAP PANIC TRANSMISSION GATE'
      ],
      leftAction: {
        title: 'Evidence Packager Active',
        description: 'Securing legal dossiers and capturing 10s audio segment. File compiled & SHA-256 integrity hash sealed: SHA-256::AE39BF18...',
        visualType: 'cloud'
      },
      rightApp: {
        screenName: 'Assault / Intruder Subpage Portal',
        details: 'Select file dossier. Toggle: Save to GCS. Master Panic Dispatch active.'
      }
    },
    {
      id: 5,
      timeRange: '4:45 - 6:00',
      title: 'Scene 5: Dynamic GPS Telemetry & Live Map Trace',
      subtitle: 'High-frequency Firestore breadcrumbs and distance calculation.',
      narration: 'Once dispatched, Nana SOS streams real-time GPS coordinates directly to Firestore every 4 seconds. The Receiver Console processes these coordinates using the Haversine formula to compute cumulative distance and average velocity. With a single click, dispatchers can compile a highly detailed forensic PDF report containing incident overview timelines, decrypted files, and route analytics.',
      caption: 'Receivers trace breadcrumbs via 4-second Firestore coordinate sockets. Calculates live velocity and generates forensic PDFs.',
      overlayText: [
        'DYNAMIC FIRESTORE COORDINATE SOCKETS',
        'HAVERSINE DISTANCE & VELOCITY ENGINE',
        'ONE-CLICK PDF FORENSIC REPORT GENERATION'
      ],
      leftAction: {
        title: 'Haversine Breadcrumb Stream',
        description: 'Tracking live movement. Pin coordinate shifted. Recalculating velocity: 45.2 km/h. Running cumulative distance: 1.48 KM.',
        visualType: 'map'
      },
      rightApp: {
        screenName: 'Receive Emergencies Dashboard',
        details: 'Live Map visualizer plotting 5 coordinate logs. PDF Report Builder active.'
      }
    },
    {
      id: 6,
      timeRange: '6:00 - 7:15',
      title: 'Scene 6: Cyber Shield & Tactical Silent Vibrations',
      subtitle: 'Strict permissions fence and vibration heartbeats.',
      narration: 'Your physical security is protected by tactical silence. If your device is in active distress, the app suppresses all incoming alarms that could betray your hiding spot. Instead, it pulses gentle vibration heartbeats. Once the threat stands down, a customizable countdown ensures you remain safe before sounding any loud sirens. Backed by our Cyber Shield, permissions like camera and GPS are strictly fenced, preventing passive telemetry intercepts or MITM sniffing.',
      caption: 'Suppress incoming sirens to hide from threats. Cyber Shield locks permissions to prevent passive telemetry hacks.',
      overlayText: [
        'STRICT APP PERMISSION GATING',
        'TACTICAL SILENT DISTRESS VIBRATIONS',
        'INTEGRITY RUNTIME ENVIRONMENT SCANNERS'
      ],
      leftAction: {
        title: 'Siren Alarm Suppressor Engaged',
        description: 'Physical sensor detects intruder. Audible alarms are muted completely. Simulating subtle vibration pulsing on user skin.',
        visualType: 'shield'
      },
      rightApp: {
        screenName: 'Cyber Shield Guard controls',
        details: 'Toggles: GPS Permission Gate, Microphone Gate, Vibration-only Distress, Stand-down Countdown: 30s.'
      }
    },
    {
      id: 7,
      timeRange: '7:15 - 8:30',
      title: 'Scene 7: Receive Emergencies & Silent Override Config',
      subtitle: 'DND bypass, silent mode override, and loop sirens.',
      narration: 'For dispatchers and loved ones, checking Receive Emergencies enables the background socket. Received alerts are structured into neat timestamped database folders. If configured via MacroDroid or Tasker, specific incoming text codewords bypass Do Not Disturb, override phone silent modes, maximize alarm volumes to 100%, and loop a continuous high-frequency distress siren until dismissed.',
      caption: 'Incoming alerts trigger silent bypass, forcing device out of silent mode to sound emergency alarms.',
      overlayText: [
        'AUTOMATED TIMESTAMPED ARCHIVE TREE',
        'CARRIER DND & SILENT-MODE BYPASS',
        'EMERGENCY COVERT PHONE ALARM OVERLAYS'
      ],
      leftAction: {
        title: 'Silent Bypass Codeword Sent',
        description: 'Carrier network receives alert token. Suppressing DND. Overriding system audio channels. Bumping volume to 100% max.',
        visualType: 'tower'
      },
      rightApp: {
        screenName: 'Receiver Alarms Console',
        details: 'Alert Received! Trigger caller: Nana Tuffuor. Distress loop sounding. Button: Dismiss and Mute Siren.'
      }
    },
    {
      id: 8,
      timeRange: '8:30 - 9:15',
      title: 'Scene 8: App Invite, TTS & Cloud Privacy Guard',
      subtitle: 'One-click invite broadcasts and auto 24-hour cloud purging.',
      narration: 'To build your defensive grid, a dedicated invite button broadcasts live location and secure app install links to all contacts. Additionally, the integrated multi-lingual Text-To-Speech engine supports 20 major languages, guiding visually impaired users. Finally, our automated Cloud Privacy Guard runs cron purging scripts every 24 hours to wipe old telemetry coordinates from Google Cloud, securing whistleblower anonymity permanently.',
      caption: 'Broadcast secure app install links to contacts. Cloud Privacy Guard deletes GPS logs every 24h for total anonymity.',
      overlayText: [
        'BROADCAST REGISTERED DOWNLOAD INVITES',
        '20-LANGUAGE TEXT-TO-SPEECH SYNTHESIZER',
        '24-HOUR AUTOMATIC CLOUD TELEMETRY PURGE'
      ],
      leftAction: {
        title: 'Coordinates Purge Script Running',
        description: 'Initiating cron purging. Locating coordinates older than 24h... 142 records found. Wiping... Wiped. Anonymity intact.',
        visualType: 'cleanup'
      },
      rightApp: {
        screenName: 'Broadcaster & Speech settings',
        details: 'Broadcast Invite link. Language Select: French. Speech Synthesizer playing voice overview.'
      }
    },
    {
      id: 9,
      timeRange: '9:15 - 10:00',
      title: 'Scene 9: Outro & Call to Action',
      subtitle: 'Protect your circle. Subscribe to @NanaTuffuor-c7z on YouTube!',
      narration: 'Nana SOS is your ultimate, bulletproof digital shield. Keep your circles, families, and whistleblower grids protected from hostile actions, vehicle crashes, and rural dead zones. Subscribe to @NanaTuffuor-c7z now on YouTube, configure your database channels, and build your indestructible safety shield. Stand safe, stand secure.',
      caption: 'Subscribe to @NanaTuffuor-c7z and protect your family circle with Nana SOS. Stand safe, stand secure.',
      overlayText: [
        'PROTECT YOUR CIRCLE SECURELY',
        'SUBSCRIBE TO @NANATUFFUOR-C7Z',
        'DOWNLOAD NANA SOS NOW'
      ],
      leftAction: {
        title: 'Subscribe Banner Active',
        description: 'Thank you for reviewing Nana SOS. Supporting Nana Tuffuors YouTube channel secures ongoing high-tech safety guides.',
        visualType: 'outro'
      },
      rightApp: {
        screenName: 'Home Screen Standby Dashboard',
        details: 'System SOS state: SAFE & SECURE. Passive telemetry scanning active.'
      }
    }
  ];

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setSceneProgress(prev => {
          if (prev >= 100) {
            // Next Scene
            setCurrentSceneIndex(curr => {
              const next = curr + 1;
              if (next >= scenes.length) {
                setIsPlaying(false);
                if (addLog) addLog('success', '🎬 Interactive YouTube Video Guide Playback complete!');
                return 0;
              } else {
                if (addLog) addLog('info', `🎬 Transitioning to Chapter ${next + 1}: ${scenes[next].title}`);
                return next;
              }
            });
            return 0;
          }
          return prev + 2.5; // Increments to change speed
        });
      }, 250);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, currentSceneIndex]);

  const selectScene = (index: number) => {
    setCurrentSceneIndex(index);
    setSceneProgress(0);
    setIsPlaying(true);
    if (addLog) addLog('info', `🎬 Switched to Chapter ${index + 1}: ${scenes[index].title}`);
  };

  const handleOAuthConnect = () => {
    setIsPlaying(false);
    setShowOAuthModal(true);
  };

  const confirmOAuth = () => {
    setIsOAuthConnected(true);
    setShowOAuthModal(false);
    if (addLog) addLog('success', '✅ Google API YouTube Scope authorized: https://www.googleapis.com/auth/youtube.upload linked with @NanaTuffuor-c7z!');
  };

  const handleUploadVideo = () => {
    if (!isOAuthConnected) {
      if (addLog) addLog('warning', '⚠️ YouTube API connection required. Please connect your channel via OAuth first!');
      return;
    }

    setIsUploading(true);
    setUploadPercent(0);
    setUploadSuccess(false);
    if (addLog) addLog('info', '📡 Packaging generated video assets, subtitle overlays, and audio track narration...');

    const interval = setInterval(() => {
      setUploadPercent(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setUploadSuccess(true);
          setSubscribers(s => s + 1); // Mock sub growth!
          if (addLog) addLog('success', `🚀 Video successfully uploaded! Live on YouTube channel: @NanaTuffuor-c7z (Nana Tuffuor). Check Creator Studio dashboard.`);
          return 100;
        }
        return prev + 5;
      });
    }, 200);
  };

  const currentScene = scenes[currentSceneIndex];

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-4 overflow-y-auto select-none text-left">
      {/* Header bar */}
      <div className="flex justify-between items-center pb-3 border-b border-slate-800/80 shrink-0 mb-4">
        <div className="flex items-center gap-1.5">
          <Youtube className="w-5 h-5 text-red-500 animate-pulse" />
          <div className="leading-none">
            <h1 className="text-xs font-black uppercase tracking-widest text-slate-100">YouTube Video Production Suite</h1>
            <span className="text-[7.5px] font-mono text-slate-500 uppercase">Interactive Simulation & Channel Publisher</span>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 rounded-lg bg-slate-950 border border-slate-850 hover:text-white cursor-pointer hover:bg-slate-800 transition-colors"
        >
          <X className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>

      {/* Main Grid: Left Side Simulator, Right Side Creator Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* LEFT COLUMN: INTERACTIVE SPLIT SCREEN SIMULATOR (8 Columns) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-slate-950 border border-slate-850 p-3 rounded-2xl space-y-3">
            <div className="flex justify-between items-center border-b border-slate-900 pb-2">
              <span className="text-[8px] font-mono font-black text-rose-500 uppercase tracking-widest">
                📺 Scene Video Guide Simulator (Based on /YOUTUBE_VIDEO_GUIDE.md)
              </span>
              <div className="flex items-center gap-1.5 text-[8px] text-zinc-400 font-mono">
                <span className="px-1.5 py-0.2 rounded bg-slate-900 uppercase border border-slate-800">
                  Chapter {currentScene.id} / 9
                </span>
                <span>{currentScene.timeRange}</span>
              </div>
            </div>

            {/* Split Screen Container */}
            <div className="relative border-2 border-slate-850 rounded-xl overflow-hidden aspect-video bg-slate-900 flex flex-col justify-between p-3.5">
              
              {/* Split view headers */}
              <div className="grid grid-cols-2 gap-4 text-center text-[7.5px] font-mono font-black text-slate-500 uppercase tracking-wider mb-2 shrink-0">
                <div className="border-b border-rose-500/30 pb-1">👤 User Action & Physical State</div>
                <div className="border-b border-teal-500/30 pb-1">📱 Nana SOS App Console</div>
              </div>

              {/* Main animations */}
              <div className="grid grid-cols-2 gap-4 flex-1 items-center min-h-0">
                
                {/* Left Screen: Action / Physical Simulation */}
                <div className="h-full bg-slate-950 border border-slate-900 rounded-lg p-3 flex flex-col justify-between relative overflow-hidden">
                  <div className="text-[8px] font-mono font-black text-rose-400 border-b border-rose-950 pb-1 uppercase tracking-wider flex items-center gap-1 leading-none">
                    <Video className="w-2.5 h-2.5 text-rose-500" />
                    <span>{currentScene.leftAction.title}</span>
                  </div>

                  {/* Physical state graphic renderer */}
                  <div className="flex-1 flex items-center justify-center py-2">
                    {currentScene.leftAction.visualType === 'network' && (
                      <div className="text-center space-y-2">
                        <Wifi className="w-8 h-8 text-rose-500 animate-ping mx-auto" />
                        <span className="text-[8.5px] font-mono text-rose-450 uppercase block">INTERNET CARRIER OFFLINE</span>
                      </div>
                    )}
                    {currentScene.leftAction.visualType === 'form' && (
                      <div className="text-center space-y-2">
                        <div className="w-10 h-10 rounded-xl border border-dashed border-teal-500/50 flex items-center justify-center mx-auto text-teal-400 animate-pulse font-mono text-xs">
                          WA
                        </div>
                        <span className="text-[8.5px] font-mono text-teal-400 uppercase block">BINARY DETECT MATCH</span>
                      </div>
                    )}
                    {currentScene.leftAction.visualType === 'trigger' && (
                      <div className="text-center space-y-2 animate-bounce">
                        <AlertTriangle className="w-9 h-9 text-yellow-500 mx-auto" />
                        <span className="text-[8.5px] font-mono text-yellow-500 uppercase block">G-FORCE IMPACT EXCEEDED</span>
                      </div>
                    )}
                    {currentScene.leftAction.visualType === 'cloud' && (
                      <div className="text-center space-y-2">
                        <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-rose-500 animate-pulse">
                          🎙️
                        </div>
                        <span className="text-[8.5px] font-mono text-zinc-400 uppercase block">EVIDENCE DISPATCH HOOK</span>
                      </div>
                    )}
                    {currentScene.leftAction.visualType === 'map' && (
                      <div className="text-center space-y-2 relative">
                        <MapPin className="w-9 h-9 text-rose-500 animate-bounce mx-auto" />
                        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-rose-500/20 rounded-full animate-ping" />
                        <span className="text-[8.5px] font-mono text-rose-400 uppercase block">4S FIRESTORE STREAM</span>
                      </div>
                    )}
                    {currentScene.leftAction.visualType === 'shield' && (
                      <div className="text-center space-y-2">
                        <Shield className="w-9 h-9 text-rose-500 mx-auto animate-pulse" />
                        <span className="text-[8.5px] font-mono text-teal-400 uppercase block">SIREN MUTING ACTIVE</span>
                      </div>
                    )}
                    {currentScene.leftAction.visualType === 'tower' && (
                      <div className="text-center space-y-2">
                        <Volume2 className="w-8 h-8 text-amber-500 animate-bounce mx-auto" />
                        <span className="text-[8.5px] font-mono text-amber-400 uppercase block">DND BYPASS OVERLAY</span>
                      </div>
                    )}
                    {currentScene.leftAction.visualType === 'cleanup' && (
                      <div className="text-center space-y-2">
                        <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
                        <span className="text-[8.5px] font-mono text-emerald-400 uppercase block">24H TELEMETRY CRON PURGE</span>
                      </div>
                    )}
                    {currentScene.leftAction.visualType === 'outro' && (
                      <div className="text-center space-y-2">
                        <Youtube className="w-10 h-10 text-red-500 animate-pulse mx-auto" />
                        <span className="text-[8.5px] font-mono text-red-400 uppercase block">@NanaTuffuor-c7z</span>
                      </div>
                    )}
                  </div>

                  <p className="text-[8px] text-slate-400 text-left leading-normal border-t border-slate-900 pt-1">
                    {currentScene.leftAction.description}
                  </p>
                </div>

                {/* Right Screen: App Screen Simulator */}
                <div className="h-full bg-slate-950 border border-slate-900 rounded-lg p-3 flex flex-col justify-between relative overflow-hidden">
                  <div className="text-[8px] font-mono font-black text-teal-400 border-b border-teal-950 pb-1 uppercase tracking-wider flex items-center gap-1 leading-none">
                    <Smartphone className="w-2.5 h-2.5 text-teal-500" />
                    <span>{currentScene.rightApp.screenName}</span>
                  </div>

                  {/* App UI State emulator */}
                  <div className="flex-1 flex flex-col justify-center py-2 space-y-1.5">
                    <div className="p-2 bg-slate-900 border border-slate-850 rounded-lg space-y-1">
                      <div className="flex justify-between items-center border-b border-slate-800 pb-0.5 leading-none">
                        <span className="text-[7.5px] font-mono text-zinc-500 uppercase">TELEMETRY CONSOLE</span>
                        <span className="text-[6.5px] bg-red-950 text-red-400 px-1 py-0.2 rounded font-black font-mono">
                          ACTIVE
                        </span>
                      </div>
                      <p className="text-[8.5px] text-slate-200 leading-snug">
                        {currentScene.rightApp.details}
                      </p>
                    </div>

                    {/* Dynamic graphic HUD elements */}
                    <div className="grid grid-cols-2 gap-1.5 text-[7px] font-mono">
                      <div className="bg-slate-900 p-1 rounded border border-slate-850 text-left">
                        <span className="text-zinc-500 uppercase block leading-none mb-0.5">LAT/LNG GPS:</span>
                        <span className="text-zinc-300 font-bold">5.6037N, 0.1870W</span>
                      </div>
                      <div className="bg-slate-900 p-1 rounded border border-slate-850 text-left">
                        <span className="text-zinc-500 uppercase block leading-none mb-0.5">DEVICE HASH:</span>
                        <span className="text-rose-400 font-bold">SHA-256::AE9</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900/60 border border-slate-900 p-1.5 rounded text-[7px] font-mono leading-none flex justify-between items-center shrink-0 text-slate-500">
                    <span>SYSTEM LOOP CODE: 0x88F</span>
                    <span>BATTERY: 74%</span>
                  </div>
                </div>

              </div>

              {/* Caption Overlay (Synchronized subtitles) */}
              <div className="mt-3 bg-black/85 border border-rose-500/20 p-2.5 rounded-lg text-center select-none shadow shrink-0">
                <span className="text-[7px] font-mono font-black text-rose-400 uppercase tracking-widest block mb-0.5">
                  [ SUBTITLE CAPTION ]
                </span>
                <p className="text-[10px] font-black text-white leading-normal uppercase tracking-wide">
                  {currentScene.caption}
                </p>
              </div>

              {/* Progress bar inside video frame */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-900">
                <div 
                  className="bg-red-600 h-1 transition-all duration-300"
                  style={{ width: `${sceneProgress}%` }}
                />
              </div>

            </div>

            {/* Video Simulator control dock */}
            <div className="flex items-center justify-between gap-3 bg-slate-950 p-2.5 rounded-xl border border-slate-900 shrink-0">
              <div className="flex gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-slate-850 hover:text-white border border-slate-800 cursor-pointer transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 text-rose-400" />
                  ) : (
                    <Play className="w-4 h-4 text-teal-400" />
                  )}
                </button>
                <button
                  onClick={() => selectScene(currentSceneIndex)}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 cursor-pointer transition-colors"
                  title="Replay scene"
                >
                  <RotateCcw className="w-4 h-4 text-slate-400" />
                </button>
                <button
                  onClick={() => {
                    const next = (currentSceneIndex + 1) % scenes.length;
                    selectScene(next);
                  }}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 cursor-pointer transition-colors"
                  title="Skip to next scene"
                >
                  <SkipForward className="w-4 h-4 text-slate-400" />
                </button>
              </div>

              {/* Chapter info ticker */}
              <div className="text-left leading-none flex-1 max-w-[260px] truncate">
                <span className="text-[7px] font-mono font-black text-slate-500 uppercase tracking-wide block">
                  NOW PLAYING CHAPTER SCRIPT:
                </span>
                <span className="text-[9.5px] font-extrabold text-slate-300">
                  {currentScene.title}
                </span>
              </div>

              {/* Live Narrator voice toggle simulation */}
              <div className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 text-right leading-none shrink-0">
                <span className="text-[7px] font-mono text-zinc-500 uppercase block">NARRATOR STATE</span>
                <span className="text-[9.5px] font-black text-rose-450 uppercase animate-pulse">
                  🎙️ Narrating...
                </span>
              </div>
            </div>

            {/* Narration Script full readout */}
            <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl space-y-1.5">
              <span className="text-[7.5px] font-mono font-black text-teal-400 uppercase tracking-widest block">
                🎙️ Teleprompter voiceover (Full Script Text)
              </span>
              <p className="text-[10px] text-zinc-300 leading-normal font-medium bg-slate-900/60 p-2.5 rounded border border-slate-900 max-h-[110px] overflow-y-auto">
                {currentScene.narration}
              </p>
            </div>

          </div>

          {/* CHAPTER SELECT PANEL */}
          <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl text-left">
            <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2.5">
              📚 YouTube Timeline chapters (Select to preview)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {scenes.map((sc, i) => {
                const isActive = currentSceneIndex === i;
                return (
                  <button
                    key={sc.id}
                    onClick={() => selectScene(i)}
                    className={`p-2.5 rounded-xl border transition-all text-left space-y-1 cursor-pointer flex flex-col justify-between h-[85px] ${
                      isActive 
                        ? 'bg-rose-950/20 border-rose-500 text-rose-400 font-black shadow-md' 
                        : 'bg-slate-900 border-slate-850 text-slate-400 hover:bg-slate-850 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex justify-between items-start leading-none gap-1">
                      <span className="text-[9px] font-black uppercase tracking-tight truncate max-w-[125px]">
                        {sc.title.split(': ')[1]}
                      </span>
                      <span className="text-[7.5px] font-mono text-zinc-500 shrink-0">
                        {sc.timeRange.split(' ')[0]}
                      </span>
                    </div>
                    <p className="text-[8px] text-slate-500 leading-tight line-clamp-2">
                      {sc.subtitle}
                    </p>
                    <span className="text-[6.5px] font-mono bg-slate-950 px-1 py-0.2 rounded border border-slate-900 font-bold max-w-max">
                      CH. {sc.id}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: CREATOR STUDIO & OAUTH DASHBOARD (4 Columns) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-slate-900 pb-2 shrink-0">
              <span className="text-[8px] font-mono font-black text-red-500 uppercase tracking-widest">
                🚨 YouTube Creator Studio
              </span>
              <span className="text-[7.5px] font-mono bg-red-950 text-red-400 border border-red-900/40 px-1.5 py-0.2 rounded">
                Creator Panel
              </span>
            </div>

            {/* Nana Tuffuor Channel Badge */}
            <div className="p-3 bg-slate-900 border border-slate-850 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-left">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-red-600 to-rose-500 flex items-center justify-center font-black text-white text-sm shadow">
                  NT
                </div>
                <div className="leading-none">
                  <h4 className="text-[11.5px] font-black text-white">Nana Tuffuor</h4>
                  <span className="text-[7.5px] font-mono text-zinc-500">@NanaTuffuor-c7z</span>
                </div>
              </div>
              <div className="text-right leading-none shrink-0">
                <span className="text-[12.5px] font-black text-red-500 font-mono block">{subscribers}</span>
                <span className="text-[7px] font-mono text-zinc-500 uppercase">SUBSCRIBERS</span>
              </div>
            </div>

            {/* YouTube Google API Scope Connector */}
            <div className="p-3 bg-slate-900 border border-slate-850 rounded-xl space-y-2.5 text-left">
              <div className="flex flex-col">
                <span className="text-[8px] font-mono font-black text-teal-400 uppercase tracking-wider">
                  OAuth Integration Gateway
                </span>
                <span className="text-[9px] text-zinc-400 leading-tight mt-0.5">
                  Authenticate secure channel upload credentials.
                </span>
              </div>

              {isOAuthConnected ? (
                <div className="bg-slate-950 border border-teal-500/20 p-2.5 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-teal-400">
                    <CheckCircle className="w-4 h-4" />
                    <div className="leading-none text-left">
                      <span className="text-[9px] font-black uppercase">API LINK CONNECTED</span>
                      <p className="text-[7px] text-zinc-500 font-mono mt-0.5">SCOPES: youtube.upload</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setIsOAuthConnected(false);
                      if (addLog) addLog('info', 'Disassociated YouTube Channel scope credentials.');
                    }}
                    className="text-[7.5px] font-mono text-red-400 underline hover:text-red-300 uppercase cursor-pointer"
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleOAuthConnect}
                  className="w-full py-2 bg-red-600 hover:bg-red-550 text-white text-[9.5px] font-black uppercase tracking-wider rounded-lg shadow cursor-pointer flex items-center justify-center gap-1 active:scale-98 transition-all"
                >
                  <Lock className="w-3 h-3" />
                  Connect YouTube via OAuth
                </button>
              )}
            </div>

            {/* Publish Form controls */}
            <div className="space-y-3 pt-1">
              <div className="space-y-1">
                <label className="text-[8.5px] font-mono font-black text-slate-400 uppercase">Video Upload Title</label>
                <input
                  type="text"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-[10px] text-slate-200 focus:outline-none focus:border-red-500 font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[8.5px] font-mono font-black text-slate-400 uppercase">Video Description</label>
                <textarea
                  value={videoDescription}
                  onChange={(e) => setVideoDescription(e.target.value)}
                  className="w-full h-32 bg-slate-900 border border-slate-800 rounded-lg p-2 text-[10px] text-slate-200 focus:outline-none focus:border-red-500 font-mono resize-none leading-snug"
                />
              </div>

              {/* Upload Action buttons */}
              {isUploading ? (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[8.5px] font-mono">
                    <span className="text-amber-400 uppercase flex items-center gap-1 animate-pulse">
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      Uploading segment assets...
                    </span>
                    <span className="font-extrabold text-white">{uploadPercent}%</span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-800">
                    <div 
                      className="bg-red-500 h-1.5 transition-all duration-200"
                      style={{ width: `${uploadPercent}%` }}
                    />
                  </div>
                </div>
              ) : uploadSuccess ? (
                <div className="bg-slate-900 border border-emerald-500/20 p-3 rounded-xl space-y-1.5 text-center animate-[fadeIn_0.2s_ease-out]">
                  <div className="w-8 h-8 rounded-full bg-emerald-950 border border-emerald-900/60 flex items-center justify-center mx-auto text-emerald-400 text-xs">
                    ✓
                  </div>
                  <div>
                    <h5 className="text-[10px] font-black text-white uppercase leading-none">PUBLISHED ON YOUTUBE!</h5>
                    <p className="text-[8px] text-slate-550 font-mono mt-1">
                      Video ID: YT-{Math.random().toString(36).substring(2, 8).toUpperCase()}
                    </p>
                  </div>
                  <button
                    onClick={() => setUploadSuccess(false)}
                    className="text-[7.5px] text-emerald-400 underline font-black block uppercase tracking-wider mx-auto cursor-pointer"
                  >
                    Upload Another Version
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleUploadVideo}
                  disabled={!isOAuthConnected}
                  className={`w-full py-2.5 text-[10px] font-black uppercase tracking-wider rounded-xl shadow-lg flex items-center justify-center gap-1 transition-all ${
                    isOAuthConnected 
                      ? 'bg-red-600 hover:bg-red-550 text-white cursor-pointer active:scale-98 shadow-red-950/20' 
                      : 'bg-slate-900 border border-slate-800 text-zinc-600 cursor-not-allowed'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  Publish Video to Channel
                </button>
              )}
            </div>

            {/* YouTube publishing instructions */}
            <div className="bg-slate-950/40 border border-slate-900 p-3 rounded-xl space-y-1.5 text-left">
              <span className="text-[8px] font-mono font-black text-slate-400 uppercase tracking-widest block">
                📖 Publishing Instructions
              </span>
              <p className="text-[8px] text-slate-500 leading-normal">
                To link your physical live channel, compile this application with Google Workspace OAuth enabled. Under settings, toggle developer variables to authorize write access to Creator Studio. You can then broadcast guides directly from user terminals seamlessly.
              </p>
            </div>

          </div>
        </div>

      </div>

      {/* MOCK GOOGLE WORKSPACE OAUTH MODAL DIALOG */}
      {showOAuthModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl animate-[scaleIn_0.18s_ease-out] text-left">
            <div className="flex items-center gap-2 text-red-500 border-b border-slate-800 pb-2.5">
              <Youtube className="w-5 h-5" />
              <div className="leading-none">
                <h4 className="text-xs font-black uppercase text-slate-200">Google API Authorization</h4>
                <span className="text-[7.5px] font-mono text-zinc-500">SIGN-IN WITH GOOGLE CLIENT</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-1.5">
                <span className="text-[8px] font-mono font-black text-slate-400 uppercase block">Selected Channel Account</span>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-red-600 flex items-center justify-center font-bold text-white text-[11px]">
                    NT
                  </div>
                  <div className="leading-none">
                    <p className="text-[10px] font-bold text-white">Nana Tuffuor</p>
                    <p className="text-[7.5px] text-zinc-500">@NanaTuffuor-c7z</p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-1 text-slate-300">
                <span className="text-[8px] font-mono font-black text-slate-400 uppercase block mb-1">Requested Permissions</span>
                <div className="flex items-start gap-1.5 text-[9px] leading-snug">
                  <Check className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-200">Manage your YouTube videos and account</span>
                    <p className="text-[7.5px] text-zinc-500">Provides write access to directly upload completed video guides, edit timelines, metadata chapters, and thumbnail assets.</p>
                  </div>
                </div>
              </div>

              <p className="text-[7.5px] text-slate-550 leading-relaxed font-sans">
                By clicking "Grant Authorization", you authorize this local application sandbox client to make API calls to your Creator Studio channel on your behalf using Secure Tokens. No credentials are saved on external servers.
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowOAuthModal(false)}
                className="flex-1 py-1.5 bg-slate-950 border border-slate-800 text-[10px] font-black uppercase text-zinc-400 rounded-lg hover:text-white cursor-pointer transition-colors text-center"
              >
                Cancel
              </button>
              <button
                onClick={confirmOAuth}
                className="flex-1 py-1.5 bg-red-600 hover:bg-red-550 text-white text-[10px] font-black uppercase rounded-lg cursor-pointer transition-all text-center"
              >
                Grant Authorization
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
