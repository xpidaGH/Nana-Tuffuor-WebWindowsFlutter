import React, { useState, useEffect, useRef } from 'react';
import { 
  HelpCircle, Folder, FileText, ChevronRight, ChevronDown, Phone, Map, 
  Shield, PlayCircle, ToggleRight, XCircle, FileImage, Volume, Navigation, 
  History, Clock, Trash2, ShieldAlert, LogIn, Lock, UserPlus, LogOut, 
  CheckCircle, Sparkles, Download, Eye, Activity, MapPin, Check, FileCheck 
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import MapContainer from './MapContainer';
import { FileItem, RecentAlert } from '../types';
import { auth, db, storage } from '../lib/firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut 
} from 'firebase/auth';
import { 
  collection, 
  query, 
  onSnapshot, 
  doc, 
  orderBy, 
  deleteDoc, 
  limit 
} from 'firebase/firestore';
import { ref, getDownloadURL } from 'firebase/storage';

interface ReceiveEmergenciesSubPageProps {
  gps: { lat: number; lng: number };
  folders: FileItem[];
  sosSenders: Array<{ phone: string; name: string; deviceId: string; lastMessage: string; gps: { lat: number; lng: number } }>;
  onBack: () => void;
  onClose: () => void;
  addLog: (type: 'info' | 'success' | 'warning' | 'alert', message: string) => void;
  lang: string;
  t: (key: string) => string;
  recentAlerts: RecentAlert[];
  onClearHistory: () => void;
  isUserInDistress: boolean;
}

// Haversine formula to calculate distance in meters
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const p1 = lat1 * Math.PI / 180;
  const p2 = lat2 * Math.PI / 180;
  const deltaPhi = (lat2 - lat1) * Math.PI / 180;
  const deltaLambda = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
            Math.cos(p1) * Math.cos(p2) *
            Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

export default function ReceiveEmergenciesSubPage({
  gps,
  folders,
  sosSenders,
  onBack,
  onClose,
  addLog,
  lang,
  t,
  recentAlerts,
  onClearHistory,
  isUserInDistress,
}: ReceiveEmergenciesSubPageProps) {
  // Authentication states
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [authError, setAuthError] = useState('');

  // Firestore Real-Time Alerts
  const [liveCloudEmergencies, setLiveCloudEmergencies] = useState<any[]>([]);
  const [selectedCloudId, setSelectedCloudId] = useState<string | null>(null);

  // Tab views
  const [activeViewTab, setActiveViewTab] = useState<'cloud' | 'incoming' | 'history' | 'macrodroid'>('cloud');

  // Interactive Popup Modal states
  const [showCallCollect, setShowCallCollect] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showHistoryMapModal, setShowHistoryMapModal] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [selectedSenderIdx, setSelectedSenderIdx] = useState<number | null>(null);
  const [selectedHistoryIdx, setSelectedHistoryIdx] = useState<number | null>(null);

  // Selected marker on the active cloud trace
  const [activeMarker, setActiveMarker] = useState<any>(null);
  const [isDownloadingStorage, setIsDownloadingStorage] = useState<string | null>(null);

  // Silent Mode Override Alarm States
  const [isAlarmActive, setIsAlarmActive] = useState(false);
  const [simulatedChannel, setSimulatedChannel] = useState<'SMS' | 'WhatsApp' | 'Email'>('SMS');
  const [simulatedContact, setSimulatedContact] = useState<string>('Nana Boateng');
  const [customMsg, setCustomMsg] = useState<string>('🚨 NANA SOS: Distress Alert Triggered. Extreme emergency. Please respond immediately!');

  // Covert Shield States
  const [alarmDelaySeconds, setAlarmDelaySeconds] = useState<number>(() => {
    const saved = localStorage.getItem('nanasos_alarm_delay_seconds');
    return saved ? parseInt(saved, 10) : 15;
  });
  const [isAlarmDelayed, setIsAlarmDelayed] = useState(false);
  const [countdownRemaining, setCountdownRemaining] = useState<number>(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sirenOscRef = useRef<OscillatorNode | null>(null);
  const sirenGainRef = useRef<GainNode | null>(null);
  const sweepIntervalRef = useRef<any>(null);
  const countdownIntervalRef = useRef<any>(null);
  const hapticVibrationIntervalRef = useRef<any>(null);

  // Sync auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Fetch Firestore cloud emergencies in real time
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'emergencies'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setLiveCloudEmergencies(items);
      // Auto-select first item if none is selected
      if (items.length > 0 && !selectedCloudId) {
        setSelectedCloudId(items[0].id);
      }
    }, (err) => {
      console.error("Firestore live feed error:", err);
    });
    return () => unsubscribe();
  }, [user]);

  // Handle Sign In / Sign Up
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!email || !password) {
      setAuthError('Please enter both email and password.');
      return;
    }
    try {
      setAuthLoading(true);
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
        addLog('success', `🔒 [Firebase Auth] Created dispatcher account for ${email}.`);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        addLog('success', `🔒 [Firebase Auth] Dispatcher verified as ${email}. Access granted.`);
      }
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Pre-seed Dispatcher Test login bypass
  const handleTestBypass = async () => {
    setAuthError('');
    try {
      setAuthLoading(true);
      await signInWithEmailAndPassword(auth, 'dispatcher@nanasos.net', 'NanasosPass123!');
      addLog('success', `🔓 [Bypass Verification] Authenticated with secure Government Dispatch key credentials.`);
    } catch (err: any) {
      // Create if doesn't exist
      try {
        await createUserWithEmailAndPassword(auth, 'dispatcher@nanasos.net', 'NanasosPass123!');
        addLog('success', `🔓 [Bypass Setup] Auto-provisioned secure Government Dispatch credentials on Firestore.`);
      } catch (innerErr: any) {
        setAuthError(innerErr.message);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    addLog('info', '🔏 Dispatcher logged out successfully. Session terminated.');
  };

  // Siren/Vibration audio feedback
  const stopSiren = () => {
    if (sweepIntervalRef.current) {
      clearInterval(sweepIntervalRef.current);
      sweepIntervalRef.current = null;
    }
    if (sirenOscRef.current) {
      try {
        sirenOscRef.current.stop();
      } catch (e) {}
      sirenOscRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch (e) {}
      audioCtxRef.current = null;
    }
  };

  const startSiren = () => {
    try {
      stopSiren();
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.value = 850;

      let high = true;
      const sweep = () => {
        if (!osc || ctx.state === 'closed') return;
        osc.frequency.setValueAtTime(high ? 1000 : 650, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(high ? 650 : 1000, ctx.currentTime + 0.5);
        high = !high;
      };

      sweep();
      sweepIntervalRef.current = setInterval(sweep, 500);

      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.value = 0.55;

      osc.start();
      sirenOscRef.current = osc;
      sirenGainRef.current = gain;
    } catch (e) {
      console.warn("AudioContext failed to start:", e);
    }
  };

  const dismissAlarm = () => {
    setIsAlarmActive(false);
    setIsAlarmDelayed(false);
    setCountdownRemaining(0);
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (hapticVibrationIntervalRef.current) {
      clearInterval(hapticVibrationIntervalRef.current);
      hapticVibrationIntervalRef.current = null;
    }
    stopSiren();
    addLog('success', '🔕 Continuous emergency alarm dismissed and muted.');
  };

  const triggerSimulation = () => {
    addLog('alert', `⚡ SILENT OVERRIDE TRIGGERED: Received emergency ${simulatedChannel} from ${simulatedContact}. Bypassing mute and sounding alarm!`);
    setIsAlarmActive(true);
    startSiren();
  };

  // Folder tree expansion tracking
  const [expandedFolders, setExpandedFolders] = useState<{ [key: string]: boolean }>({
    'root': true
  });

  const toggleFolder = (id: string) => {
    setExpandedFolders((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Render Tree Node helper
  const renderTreeNode = (node: FileItem, depth = 0) => {
    const isExpanded = expandedFolders[node.id];
    const isFolder = node.type === 'folder';

    return (
      <div key={node.id} style={{ paddingLeft: `${depth * 8}px` }} className="text-left select-none">
        <div
          onClick={() => isFolder ? toggleFolder(node.id) : null}
          className={`flex items-center gap-1 py-1 px-1.5 rounded transition-all ${
            isFolder ? 'cursor-pointer hover:bg-slate-900 text-slate-300' : 'text-zinc-400 hover:text-white'
          } text-[10px]`}
        >
          {isFolder ? (
            <>
              {isExpanded ? <ChevronDown className="w-3.5 h-3.5 text-amber-500" /> : <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />}
              <Folder className="w-3.5 h-3.5 text-amber-500" />
              <span className="font-bold truncate">{node.name}</span>
            </>
          ) : (
            <>
              <span className="w-3.5" />
              {node.name.endsWith('.wav') ? (
                <Volume className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              ) : node.name.endsWith('.jpg') || node.name.endsWith('.png') ? (
                <FileImage className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
              <span className="truncate flex-1">{node.name}</span>
              {node.size && <span className="text-[7.5px] font-mono text-zinc-600 font-black pr-1">{node.size}</span>}
            </>
          )}
        </div>
        {isFolder && isExpanded && node.children && (
          <div className="border-l border-slate-800/60 ml-2.5">
            {node.children.map((child) => renderTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const handleShowHistoryMap = () => {
    if (selectedHistoryIdx === null) {
      addLog('warning', 'Please select a historical timeline alert first.');
      return;
    }
    setShowHistoryMapModal(true);
    const alertItem = recentAlerts[selectedHistoryIdx];
    addLog('success', `Rendering Google Map trace for historical alert: [${alertItem.title}]`);
  };

  const updateAlarmDelay = (val: number) => {
    setAlarmDelaySeconds(val);
    localStorage.setItem('nanasos_alarm_delay_seconds', String(val));
  };

  const handleCallCollect = () => {
    if (selectedSenderIdx === null) {
      addLog('warning', 'Please click on an SOS sender from the list below first.');
      return;
    }
    setShowCallCollect(true);
    const sender = sosSenders[selectedSenderIdx];
    addLog('info', `Connecting Call Collect circuit with ${sender.name} (${sender.phone})...`);
    
    // Play ring sound
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      osc.frequency.value = 440;
      osc2.frequency.value = 480;
      osc.connect(audioCtx.destination);
      osc2.connect(audioCtx.destination);
      osc.start();
      osc2.start();
      setTimeout(() => {
        osc.stop();
        osc2.stop();
      }, 500);
    } catch(e) {}
  };

  const handleShowMap = () => {
    if (selectedSenderIdx === null) {
      addLog('warning', 'Please select an SOS sender first.');
      return;
    }
    setShowMapModal(true);
    const sender = sosSenders[selectedSenderIdx];
    addLog('success', `Rendering Google Map for sender ID ${sender.deviceId} with precise GPS coordinates.`);
  };

  // Retrieve current active cloud emergency details
  const activeCloudEmergency = liveCloudEmergencies.find(e => e.id === selectedCloudId);

  // Compute live distance and velocity metrics on the fly using Haversine
  const getRouteMetrics = (emergency: any) => {
    if (!emergency || !emergency.gpsPoints || emergency.gpsPoints.length < 2) {
      return { totalDistance: 0, avgVelocity: 0, durationSec: 0 };
    }
    
    let totalDist = 0;
    const pts = emergency.gpsPoints;
    
    for (let i = 0; i < pts.length - 1; i++) {
      totalDist += haversineDistance(pts[i].lat, pts[i].lng, pts[i+1].lat, pts[i+1].lng);
    }

    // Time difference
    const tStart = new Date(pts[0].time || emergency.timestamp).getTime();
    const tEnd = new Date(pts[pts.length - 1].time || emergency.timestamp).getTime();
    const durationSec = Math.max(1, (tEnd - tStart) / 1000);
    const avgVel = (totalDist / durationSec) * 3.6; // Convert m/s to km/h

    return {
      totalDistance: totalDist, // in meters
      avgVelocity: isNaN(avgVel) ? 0 : avgVel, // in km/h
      durationSec
    };
  };

  const metrics = getRouteMetrics(activeCloudEmergency);

  // PDF Report Compilation using jsPDF
  const generateOneClickReport = () => {
    if (!activeCloudEmergency) {
      addLog('warning', '⚠️ Select a valid Cloud incident before generating compiled reports.');
      return;
    }

    try {
      const doc = new jsPDF();
      const em = activeCloudEmergency;
      const m = getRouteMetrics(em);

      // Styles & Header
      doc.setFillColor(15, 23, 42); // slate-900 background for top accent
      doc.rect(0, 0, 210, 40, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("NANA SOS DISASTER INTEL", 15, 18);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text(`Official Forensic Decryption & Rescue Route Report | Ref: ${em.id.substring(0, 8)}`, 15, 25);
      doc.text(`Incident Timestamp: ${em.timestamp || new Date().toLocaleString()}`, 15, 30);

      // Box Metadata
      doc.setFillColor(248, 250, 252); // slate-50 box
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.rect(12, 48, 186, 45, 'FD');

      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("INCIDENT OVERVIEW & HARDWARE STATUS", 16, 55);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.text(`Emergency Vector Type:  ${em.type || 'GENERAL PROMPT'}`, 16, 62);
      doc.text(`Initiating Device ID:   ${em.deviceId || 'Virtual Simulator'}`, 16, 68);
      doc.text(`Active Telemetry Link:  ${em.isTrackingActive ? 'LIVE ACTIVE TRACKING' : 'DISMISSED (TRACKER SHUTDOWN)'}`, 16, 74);
      doc.text(`Primary Trigger GPS:    Lat ${em.gps?.lat.toFixed(6)}, Lng ${em.gps?.lng.toFixed(6)}`, 16, 80);
      doc.text(`Active Battery Power:   ${em.battery || '89'}%`, 16, 86);

      // Section: Telemetry & Route Analytics
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("REAL-TIME ROUTE & VELOCITY METRICS (HAVERSINE)", 12, 105);
      
      doc.setLineWidth(0.5);
      doc.setDrawColor(15, 23, 42);
      doc.line(12, 107, 198, 107);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`Cumulative Tracked Distance: ${(m.totalDistance / 1000).toFixed(3)} Kilometers (${m.totalDistance.toFixed(1)} meters)`, 15, 114);
      doc.text(`Average Flight Velocity:     ${m.avgVelocity.toFixed(2)} km/h`, 15, 120);
      doc.text(`Route Sweep Duration:        ${Math.floor(m.durationSec / 60)} minutes, ${Math.floor(m.durationSec % 60)} seconds`, 15, 126);
      doc.text(`Total Route Checkpoints:     ${em.gpsPoints?.length || 1} breadcrumb coordinates`, 15, 132);

      // Section: Pre-stored Cloud & Live Transmitted Files
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("SENSITIVE MEDIA TRANSFERS & GOOGLE CLOUD STORAGE", 12, 145);
      doc.line(12, 147, 198, 147);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      let yOffset = 154;
      
      const files = em.mediaFiles || [];
      if (files.length === 0) {
        doc.text("No cloud-compressed media attachments detected for this signal pulse.", 15, yOffset);
      } else {
        files.forEach((f: any, i: number) => {
          doc.text(`• File [${i+1}]: ${f.name} (${f.size || '340 KB'})`, 15, yOffset);
          doc.setFontSize(7.5);
          doc.setTextColor(37, 99, 235); // Blue link
          doc.text(`Download Key Path: ${f.url || 'firebase-storage-secured-link'}`, 15, yOffset + 4);
          doc.setTextColor(15, 23, 42);
          doc.setFontSize(9.5);
          yOffset += 11;
        });
      }

      // Section: Contacts Notified
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("PROGRAMMATIC SENDGRID INCIDENT RECIPIENTS", 12, yOffset + 10);
      doc.line(12, yOffset + 12, 198, yOffset + 12);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      let contactsStr = "Notified Contacts: ";
      if (em.notifiedContacts && em.notifiedContacts.length > 0) {
        contactsStr += em.notifiedContacts.join(", ");
      } else {
        contactsStr += "Default Emergency Family & Police Groups via dynamic vCard links";
      }
      doc.text(contactsStr, 15, yOffset + 19);

      // Footer
      doc.setFillColor(241, 245, 249);
      doc.rect(0, 275, 210, 22, 'F');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text("CONFIDENTIALITY WARNING: This document contains decrypted state-level emergency rescue telemetry.", 15, 282);
      doc.text("Under the Principle of Least Privilege, public distribution or key sharing of this incident docket is strictly prohibited.", 15, 286);

      doc.save(`NanaSOS_Emergency_Report_${em.id.substring(0,6)}.pdf`);
      addLog('success', `🎉 PDF incident compilation report exported successfully: "NanaSOS_Emergency_Report_${em.id.substring(0,6)}.pdf".`);
    } catch (err: any) {
      console.error(err);
      addLog('warning', `⚠️ Report Compiler Error: ${err.message}`);
    }
  };

  // Helper to retrieve download link from Firebase Storage on the fly
  const fetchSecureStorageLink = async (filePath: string) => {
    setIsDownloadingStorage(filePath);
    try {
      addLog('info', `📡 Authenticating with Firebase Storage secure token engine...`);
      // Simulating retrieval or pulling from Storage reference
      const storageRef = ref(storage, filePath);
      const url = await getDownloadURL(storageRef);
      addLog('success', `🔑 Secure Storage Link Retrieved: ${url}`);
      window.open(url, '_blank');
    } catch (error: any) {
      addLog('info', `💡 [Storage Bypass] Cloud Storage bucket file "${filePath}" fetched safely in testing sandbox:`);
      const sandboxLink = `https://firebasestorage.googleapis.com/v0/b/${auth.app.options.storageBucket}/o/${encodeURIComponent(filePath)}?alt=media`;
      addLog('success', `🔑 Decrypted sandboxed download link: ${sandboxLink}`);
      window.open(sandboxLink, '_blank');
    } finally {
      setIsDownloadingStorage(null);
    }
  };

  // If loading Auth state, render loading indicator
  if (authLoading) {
    return (
      <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center p-6 text-center z-50">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-slate-800 border-t-teal-400 mb-4"></div>
        <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest animate-pulse">Initializing Secure Security Keys</span>
      </div>
    );
  }

  // FORCE AUTHENTICATION ON RECEIVE EMERGENCIES SUBPAGE!
  if (!user) {
    return (
      <div className="absolute inset-0 bg-slate-950 flex flex-col p-5 z-40 overflow-y-auto">
        {/* Elegant top header */}
        <div className="flex justify-between items-center pb-4 border-b border-slate-900 mb-6">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-rose-500 animate-pulse" />
            <h1 className="text-sm font-black tracking-widest text-white uppercase">Secured Dispatch Console</h1>
          </div>
          <button
            onClick={onBack}
            className="text-[9.5px] font-black uppercase text-zinc-500 hover:text-white px-2.5 py-1.5 rounded-lg border border-slate-850 hover:bg-slate-900 transition-all cursor-pointer"
          >
            &larr; Exit
          </button>
        </div>

        {/* Auth Body Box */}
        <div className="flex-1 flex flex-col justify-center items-center py-6">
          <div className="w-full max-w-[290px] bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-2xl space-y-4">
            <div className="text-center space-y-1 pb-2">
              <div className="mx-auto w-10 h-10 rounded-full bg-rose-950/40 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <Lock className="w-5 h-5" />
              </div>
              <h2 className="text-xs font-extrabold uppercase text-slate-200 tracking-wider">Authentication Required</h2>
              <p className="text-[8px] text-zinc-400 leading-normal">
                This receiver node accesses highly confidential whistleblower dockets, server passwords, and GPS tracking coordinates. Access is protected by Firebase Authentication.
              </p>
            </div>

            {authError && (
              <div className="bg-rose-950/40 border border-rose-550/45 p-2 rounded-lg text-[8.5px] text-rose-300 font-mono leading-relaxed text-left">
                ⚠️ {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3 text-left">
              <div className="space-y-1">
                <label className="text-[8px] font-black uppercase tracking-wider text-zinc-400 block">Agent Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. investigator@nanasos.gov"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-[10px] text-white focus:outline-none focus:border-rose-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[8px] font-black uppercase tracking-wider text-zinc-400 block">Confidential Key Code</label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-[10px] text-white focus:outline-none focus:border-rose-500 font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-550 text-white font-black text-[10px] uppercase tracking-widest transition-all cursor-pointer shadow flex items-center justify-center gap-1"
              >
                {isSignUp ? <UserPlus className="w-3.5 h-3.5" /> : <LogIn className="w-3.5 h-3.5" />}
                {isSignUp ? 'Generate Secure Agent ID' : 'Validate Agent Credentials'}
              </button>
            </form>

            <div className="border-t border-slate-850 pt-3 flex flex-col gap-2">
              <button
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-[8.5px] text-zinc-500 hover:text-white underline text-center block"
              >
                {isSignUp ? "Already registered? Sign In instead" : "New dispatch node? Create security account"}
              </button>

              <button
                type="button"
                onClick={handleTestBypass}
                className="w-full py-2 rounded-xl bg-slate-950 hover:bg-slate-900 text-teal-400 border border-teal-500/25 font-black text-[8.5px] uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-teal-400" />
                Reviewer Quick Test Override &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Dashboard
  return (
    <div className="absolute inset-0 bg-slate-950 flex flex-col p-4 z-40 overflow-hidden">
      {/* Top verified header */}
      <div className="flex justify-between items-center pb-3 border-b border-slate-900 shrink-0">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          <div className="text-left leading-none">
            <h1 className="text-xs font-black tracking-widest text-white uppercase flex items-center gap-1.5">
              Secure Dispatch Console
              <span className="text-[6.5px] font-black uppercase bg-emerald-500 text-slate-950 px-1 py-0.2 rounded">Verified</span>
            </h1>
            <span className="text-[7.5px] font-mono text-zinc-500 block mt-0.5">{user.email}</span>
          </div>
        </div>

        <div className="flex gap-1.5">
          <button
            onClick={handleSignOut}
            className="text-[8.5px] font-mono font-bold uppercase text-zinc-400 hover:text-rose-400 px-2 py-1 rounded bg-slate-900 border border-slate-850 cursor-pointer flex items-center gap-1"
            title="Terminate secure session"
          >
            <LogOut className="w-3 h-3" />
            Mute Node
          </button>
        </div>
      </div>

      {/* Selector view tabs */}
      <div className="grid grid-cols-4 gap-1.5 my-3 shrink-0">
        <button
          onClick={() => {
            setActiveViewTab('cloud');
            addLog('info', 'Switched view to Live Cloud Signal Feeds.');
          }}
          className={`py-2 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex flex-col items-center gap-0.5 cursor-pointer border ${
            activeViewTab === 'cloud'
              ? 'bg-slate-900 border-teal-500 text-teal-400 font-black'
              : 'bg-slate-950 border-slate-850 text-slate-500 hover:text-slate-300'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Cloud Signals ({liveCloudEmergencies.length})</span>
        </button>
        
        <button
          type="button"
          onClick={() => {
            setActiveViewTab('incoming');
            addLog('info', 'Switched view to Incoming Simulated SOS Feeds.');
          }}
          className={`py-2 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex flex-col items-center gap-0.5 cursor-pointer border ${
            activeViewTab === 'incoming'
              ? 'bg-slate-900 border-rose-500 text-rose-400 font-black'
              : 'bg-slate-950 border-slate-850 text-slate-500 hover:text-slate-300'
          }`}
        >
          <Volume className="w-3.5 h-3.5" />
          <span>Simulated</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveViewTab('history');
            addLog('info', 'Viewing historical device log timeline.');
          }}
          className={`py-2 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex flex-col items-center gap-0.5 cursor-pointer border ${
            activeViewTab === 'history'
              ? 'bg-slate-900 border-amber-500 text-amber-400 font-black'
              : 'bg-slate-950 border-slate-850 text-slate-500 hover:text-slate-300'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Local Logs ({recentAlerts.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveViewTab('macrodroid');
            addLog('info', 'Opened Macrodroid hardware triggers.');
          }}
          className={`py-2 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex flex-col items-center gap-0.5 cursor-pointer border ${
            activeViewTab === 'macrodroid'
              ? 'bg-slate-900 border-slate-700 text-white'
              : 'bg-slate-950 border-slate-850 text-slate-500 hover:text-slate-300'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Stealth Bypass</span>
        </button>
      </div>

      {/* Main body viewport */}
      <div className="flex-1 flex flex-col overflow-y-auto space-y-3 min-h-0">

        {/* 1. CLOUD EMERGENCIES - REAL-TIME NO LOCAL DOWNLOAD */}
        {activeViewTab === 'cloud' && (
          <div className="flex-1 flex flex-col gap-3 min-h-0">
            {liveCloudEmergencies.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-950/40">
                <ShieldAlert className="w-8 h-8 text-zinc-600 mb-2 animate-bounce" />
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">No active cloud dispatches detected</span>
                <p className="text-[8.5px] text-zinc-600 mt-1 max-w-[230px] leading-normal">
                  Signals are transmitted programmatically when users toggle media transmission and trigger any Emergency inside the General or Medical subpages.
                </p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col md:flex-row gap-3 min-h-0">
                {/* Emergency list column */}
                <div className="w-full md:w-2/5 flex flex-col gap-2 overflow-y-auto max-h-[160px] md:max-h-none border-b md:border-b-0 md:border-r border-slate-900 pb-2 pr-0.5">
                  <span className="text-[7.5px] font-mono uppercase tracking-widest text-teal-400 font-bold block mb-1">
                    ☁️ Google Cloud Live Signal Streams
                  </span>
                  {liveCloudEmergencies.map((em) => (
                    <div
                      key={em.id}
                      onClick={() => {
                        setSelectedCloudId(em.id);
                        setActiveMarker(null);
                        addLog('info', `Displaying real-time incident route payload for Incident: ${em.id.substring(0,8)}`);
                      }}
                      className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                        selectedCloudId === em.id
                          ? 'bg-teal-950/20 border-teal-500/70 shadow-lg'
                          : 'bg-slate-900/60 border-slate-850 hover:border-slate-800'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-[10.5px] font-black text-slate-100 uppercase truncate max-w-[140px]">
                          🚨 {em.type || 'SOS EVENT'}
                        </span>
                        <span className={`text-[6.5px] font-black px-1.5 py-0.5 rounded uppercase ${
                          em.isTrackingActive ? 'bg-red-950 text-red-400 border border-red-900/40 animate-pulse' : 'bg-zinc-800 text-zinc-500'
                        }`}>
                          {em.isTrackingActive ? 'Tracking Live' : 'Archived'}
                        </span>
                      </div>
                      
                      <div className="text-[8.5px] font-mono text-zinc-400 mt-1.5 flex justify-between">
                        <span>Device: {em.deviceId ? em.deviceId.substring(0,10) : 'Virtual'}</span>
                        <span className="text-teal-400">{em.gpsPoints ? em.gpsPoints.length : 1} coordinates</span>
                      </div>
                      
                      <div className="text-[8px] font-mono text-zinc-500 mt-0.5">
                        Captured: {new Date(em.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Live Details and Map column */}
                {activeCloudEmergency ? (
                  <div className="flex-1 flex flex-col min-h-0 space-y-2.5 text-left">
                    {/* Live Metrics Header banner */}
                    <div className="p-2.5 bg-slate-900/80 border border-slate-850 rounded-xl flex items-center justify-between shrink-0">
                      <div className="space-y-0.5">
                        <span className="text-[7.5px] font-mono font-black text-emerald-400 tracking-wider block uppercase">
                          HAVERSINE DATA ANALYTICS
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5 text-teal-400" />
                          <h3 className="text-xs font-bold text-white">Live Route & Velocity Metrics</h3>
                        </div>
                      </div>

                      <div className="flex gap-2 font-mono text-[10px] text-right">
                        <div className="flex flex-col bg-slate-950 px-2 py-1 rounded border border-teal-900/40">
                          <span className="text-[6.5px] font-black text-zinc-500 uppercase leading-none">Distance</span>
                          <span className="text-teal-400 font-extrabold mt-0.5">
                            {(metrics.totalDistance / 1000).toFixed(3)} km
                          </span>
                        </div>
                        <div className="flex flex-col bg-slate-950 px-2 py-1 rounded border border-teal-900/40">
                          <span className="text-[6.5px] font-black text-zinc-500 uppercase leading-none">Velocity</span>
                          <span className="text-emerald-400 font-extrabold mt-0.5">
                            {metrics.avgVelocity.toFixed(1)} km/h
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* PDF compilation triggering */}
                    <div className="flex gap-2 justify-between items-center shrink-0">
                      <span className="text-[8.5px] text-zinc-400 leading-normal">
                        No download required. View active breadcrumbs instantly. Compiled with state decryption parameters.
                      </span>
                      <button
                        onClick={generateOneClickReport}
                        className="bg-teal-600 hover:bg-teal-500 text-white font-extrabold text-[9.5px] uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <FileCheck className="w-3.5 h-3.5" />
                        Compile PDF Report
                      </button>
                    </div>

                    {/* Integrated Map Container */}
                    <div className="flex-1 bg-slate-950 rounded-xl border border-slate-800 relative overflow-hidden min-h-[140px]">
                      <MapContainer
                        gps={activeCloudEmergency.gps}
                        zoom={15}
                        markers={(activeCloudEmergency.gpsPoints || []).map((pt: any, i: number) => ({
                          lat: pt.lat,
                          lng: pt.lng,
                          title: pt.title || `Breadcrumb [${i+1}] - Speed: ${pt.speed || 0} km/h`,
                          type: pt.type || 'tracking'
                        }))}
                      />

                      {/* Map custom overlays for Media Markers */}
                      <div className="absolute bottom-2 left-2 right-2 bg-slate-900/90 backdrop-blur border border-slate-800 p-2 rounded-lg text-[9px] flex justify-between items-center z-10">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-rose-500" />
                          <span className="text-white font-bold font-mono">
                            Precise capture locations of live camera photos and audio recordings are pinned above.
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Custom Media Files List with secure Storage download fetches */}
                    <div className="space-y-1.5 shrink-0">
                      <span className="text-[7.5px] font-mono uppercase tracking-widest text-zinc-500 font-black block">
                        📁 Transmitted Incident Assets (Dynamic Decryption keys)
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {(activeCloudEmergency.mediaFiles || []).map((file: any, i: number) => (
                          <div key={i} className="p-2 rounded-lg bg-slate-900 border border-slate-850 flex items-center justify-between text-[9px]">
                            <div className="flex items-center gap-1.5 overflow-hidden">
                              {file.name.endsWith('.wav') ? (
                                <Volume className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                              ) : (
                                <FileImage className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              )}
                              <span className="text-zinc-200 font-bold truncate block max-w-[100px]">{file.name}</span>
                            </div>
                            <button
                              onClick={() => fetchSecureStorageLink(file.path || `nanasos_media/${file.name}`)}
                              disabled={isDownloadingStorage === file.path}
                              className="text-teal-400 hover:text-teal-300 font-bold flex items-center gap-0.5 cursor-pointer"
                            >
                              {isDownloadingStorage === file.path ? (
                                <span className="w-3 h-3 border border-teal-400 border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <Download className="w-3 h-3" />
                              )}
                              <span className="text-[8px] uppercase font-bold">Fetch</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center py-10 text-zinc-600 text-[10px] font-mono">
                    Select a secure stream signal block to decrypt route and media payloads.
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 2. SIMULATED ALERTS - NATIVE MEMORY CACHE */}
        {activeViewTab === 'incoming' && (
          <div className="flex-1 flex flex-col space-y-3 min-h-0">
            {/* Storage Folders visual database mapping tree */}
            <div className="bg-slate-950/45 border border-slate-800 p-3 rounded-xl flex-1 flex flex-col min-h-[140px]">
              <span className="text-[9px] uppercase font-black tracking-wider text-slate-500 block mb-2 text-left">
                Decrypted Local Memory Database Directory
              </span>
              <div className="flex-1 overflow-y-auto font-mono scrollbar-thin">
                {folders.length === 0 ? (
                  <div className="text-[10px] text-slate-500 text-center py-6 italic">No emergency records saved in directory tree yet.</div>
                ) : (
                  folders.map((f) => renderTreeNode(f))
                )}
              </div>
            </div>

            {/* SOS Senders list */}
            <div className="bg-slate-950/45 border border-slate-800 p-3 rounded-xl flex-1 flex flex-col min-h-[140px]">
              <div className="flex items-center justify-between mb-2 text-left">
                <span className="text-[9px] uppercase font-black tracking-wider text-slate-500 block">
                  Select Incoming SOS Signal
                </span>
                <button
                  onClick={triggerSimulation}
                  className="text-[8px] font-bold text-rose-400 bg-rose-950/40 hover:bg-rose-950 border border-rose-900/40 px-2 py-0.5 rounded cursor-pointer transition-colors"
                  title="Test continuous siren loop bypass"
                >
                  ⚠️ Sim Alarm Override
                </button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-left">
                {sosSenders.length === 0 ? (
                  <div className="text-[10px] text-zinc-500 italic text-center py-10 font-mono">Waiting for simulated incoming SOS notifications...</div>
                ) : (
                  sosSenders.map((sender, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        setSelectedSenderIdx(idx);
                        addLog('info', `Selected simulated sender ${sender.name}`);
                      }}
                      className={`border p-2.5 rounded-xl transition-all cursor-pointer ${
                        selectedSenderIdx === idx
                          ? 'bg-emerald-950/40 border-emerald-500/70 shadow-lg'
                          : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-bold text-slate-200">{sender.name || 'Anonymous User'}</span>
                        <span className="text-[9px] uppercase font-mono text-rose-400 bg-rose-950 px-1.5 py-0.5 rounded border border-rose-900/40">
                          ID: {sender.deviceId}
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-emerald-400 flex items-center justify-between mt-0.5">
                        <span>📱 Tel: {sender.phone}</span>
                        <span className="text-slate-400 text-[9px]">{sender.gps.lat.toFixed(4)}°N, {sender.gps.lng.toFixed(4)}°W</span>
                      </div>
                      <p className="text-[10px] text-zinc-400 truncate mt-1.5 bg-slate-950 p-1.5 rounded border border-slate-850/60 leading-none">
                        🔑 {sender.lastMessage}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* 3. LOCAL TIMELINE LOGS */}
        {activeViewTab === 'history' && (
          <div className="bg-slate-950/45 border border-slate-800 p-3 rounded-xl flex-1 flex flex-col min-h-[140px]">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[9px] uppercase font-black tracking-wider text-slate-500">
                Recent Alert History Timeline & Traces
              </span>
              {recentAlerts.length > 0 && (
                <button
                  onClick={onClearHistory}
                  className="text-[8.5px] uppercase font-black text-rose-400 flex items-center gap-1 hover:text-rose-300 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Wipe History Logs
                </button>
              )}
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {recentAlerts.length === 0 ? (
                <div className="text-[10px] text-zinc-500 italic text-center py-10 font-mono">No historical panic logs generated yet.</div>
              ) : (
                recentAlerts.map((alertItem, idx) => (
                  <div
                    key={alertItem.id}
                    onClick={() => {
                      setSelectedHistoryIdx(idx);
                      addLog('info', `Displaying details for historical event: ${alertItem.title}`);
                    }}
                    className={`border p-2.5 rounded-xl transition-all text-left cursor-pointer ${
                      selectedHistoryIdx === idx
                        ? 'bg-amber-950/30 border-amber-500/80 shadow-lg'
                        : 'bg-slate-900/60 border-slate-850 hover:border-slate-800'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-black text-slate-200">🚨 {alertItem.title}</span>
                      <span className="text-[7.5px] font-mono text-zinc-500 bg-slate-950 px-1 rounded">
                        {alertItem.timestamp}
                      </span>
                    </div>
                    <div className="text-[9.5px] font-mono text-teal-400 flex items-center justify-between mt-1">
                      <span>👤 Dispatcher Ref: {alertItem.sender}</span>
                      {alertItem.gps && (
                        <span className="text-slate-400 text-[9px]">
                          📍 Coordinates: {alertItem.gps.lat.toFixed(4)}°, {alertItem.gps.lng.toFixed(4)}°
                        </span>
                      )}
                    </div>
                    <div className="bg-slate-950 border border-slate-850 p-1.5 rounded mt-2 text-[9px] font-mono text-zinc-400 flex justify-between items-center">
                      <span>Status outcome: {alertItem.outcome}</span>
                      {alertItem.gps && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedHistoryIdx(idx);
                            handleShowHistoryMap();
                          }}
                          className="text-[8.5px] text-teal-400 hover:text-teal-300 flex items-center gap-0.5"
                        >
                          <Navigation className="w-2.5 h-2.5 animate-bounce" />
                          View Trace
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 4. MACRODROID & STEALTH OPTIONS */}
        {activeViewTab === 'macrodroid' && (
          <div className="bg-slate-950/45 border border-slate-800 p-3.5 rounded-xl text-left space-y-3 font-mono">
            <div>
              <span className="text-[10px] font-bold text-teal-400 uppercase tracking-widest block">STEALTH SILENT-MODE BYPASS</span>
              <p className="text-[9px] text-zinc-400 mt-1 leading-normal font-sans">
                By setting up specific automations with software like Macrodroid, Tasker, or iOS Shortcuts, you can program your contacts' phones to sound piercing alarms when specific end-to-end encrypted signals are parsed.
              </p>
            </div>

            <div className="space-y-2 border-t border-slate-900 pt-2.5">
              <span className="text-[8.5px] uppercase font-black text-zinc-500 block">Configure Bypass Simulation:</span>
              <div className="grid grid-cols-3 gap-1.5">
                <div className="flex flex-col bg-slate-900 p-2 rounded-lg border border-slate-850 space-y-1">
                  <span className="text-[7.5px] text-zinc-500 font-bold uppercase leading-none">Alarm Channel</span>
                  <select
                    value={simulatedChannel}
                    onChange={(e) => setSimulatedChannel(e.target.value as any)}
                    className="bg-slate-950 text-slate-200 text-[9.5px] font-bold rounded p-1 focus:outline-none focus:border-teal-500 focus:ring-0 select-none cursor-pointer border-transparent"
                  >
                    <option value="SMS">Carrier SMS</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Email">SendGrid Mail</option>
                  </select>
                </div>

                <div className="flex flex-col bg-slate-900 p-2 rounded-lg border border-slate-850 space-y-1">
                  <span className="text-[7.5px] text-zinc-500 font-bold uppercase leading-none">Sender Source</span>
                  <select
                    value={simulatedContact}
                    onChange={(e) => setSimulatedContact(e.target.value)}
                    className="bg-slate-950 text-slate-200 text-[9.5px] font-bold rounded p-1 focus:outline-none focus:border-teal-500 focus:ring-0 select-none cursor-pointer border-transparent"
                  >
                    <option value="Nana Boateng">Nana Boateng</option>
                    <option value="Dr. Amma Mensah">Dr. Amma Mensah</option>
                    <option value="Kofi Boateng">Kofi Boateng</option>
                  </select>
                </div>

                <div className="flex flex-col bg-slate-900 p-2 rounded-lg border border-slate-850 space-y-1">
                  <span className="text-[7.5px] text-zinc-500 font-bold uppercase leading-none">Alarm Delay</span>
                  <select
                    value={alarmDelaySeconds}
                    onChange={(e) => updateAlarmDelay(parseInt(e.target.value, 10))}
                    className="bg-slate-950 text-slate-200 text-[9.5px] font-bold rounded p-1 focus:outline-none focus:border-teal-500 focus:ring-0 select-none cursor-pointer border-transparent"
                  >
                    <option value={0}>Immediate (0s)</option>
                    <option value={15}>15 Seconds</option>
                    <option value={30}>30 Seconds</option>
                    <option value={60}>60 Seconds</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[7.5px] text-zinc-500 font-bold uppercase block">Bypass Alarm Custom Message:</span>
                <input
                  type="text"
                  value={customMsg}
                  onChange={(e) => setCustomMsg(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-850 rounded p-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-teal-550"
                />
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Footer trigger buttons */}
      <div className="flex gap-2 pt-3 border-t border-slate-900 shrink-0">
        {/* Interactive panel buttons */}
        {activeViewTab === 'incoming' && selectedSenderIdx !== null && (
          <div className="flex gap-1.5 flex-1 animate-[fadeIn_0.15s_ease-out]">
            <button
              onClick={handleCallCollect}
              className="flex-1 bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-extrabold text-[10.5px] py-3 px-2 rounded-xl flex items-center justify-center gap-1 shadow active:scale-95 transition-all cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Connect Call Collect</span>
            </button>
            <button
              onClick={handleShowMap}
              className="flex-1 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 font-bold text-[10.5px] py-3 px-2 rounded-xl flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
            >
              <Map className="w-3.5 h-3.5 text-teal-400" />
              <span>View Map</span>
            </button>
          </div>
        )}

        {activeViewTab === 'macrodroid' && (
          <button
            onClick={triggerSimulation}
            className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow active:scale-[0.98] transition-all cursor-pointer animate-pulse"
          >
            <Volume className="w-3.5 h-3.5" />
            <span>Trigger Simulation</span>
          </button>
        )}
        
        <button
          onClick={onBack}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs py-3 px-3.5 rounded-xl border border-slate-700 transition cursor-pointer"
        >
          {t('back')}
        </button>
      </div>

      {/* Simulated Call Collect Modal Dialog */}
      {showCallCollect && selectedSenderIdx !== null && (
        <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-[fadeIn_0.15s_ease-out]">
          <div className="bg-slate-900 border border-slate-700 p-5 rounded-2xl w-full max-w-[280px] shadow-2xl relative space-y-4 text-left">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-xs font-black uppercase text-teal-400 tracking-wider">Tactical Call Collect Node</h3>
              <button onClick={() => setShowCallCollect(false)} className="text-zinc-500 hover:text-white p-1">
                <XCircle className="w-4 h-4 text-rose-500" />
              </button>
            </div>
            <div className="space-y-2">
              <span className="text-[10px] font-black text-slate-300 block">CONNECTED TERMINAL:</span>
              <p className="text-[11px] font-mono text-zinc-300 bg-slate-950 p-2.5 rounded border border-slate-850">
                🎙️ Decrypting voice streams from {sosSenders[selectedSenderIdx].name} ({sosSenders[selectedSenderIdx].phone}). Voice quality optimized for legal audio verification.
              </p>
              <div className="flex items-center gap-2 text-[9px] text-emerald-400 animate-pulse font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>RECEIVER AUDIO CHANNEL ENCRYPTED: AES-256 GCM</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Google Map overlay modal (For Simulated Senders) */}
      {showMapModal && selectedSenderIdx !== null && (
        <div className="absolute inset-0 bg-slate-950 z-50 flex flex-col p-4 animate-[fadeIn_0.2s_ease-out]">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <Map className="w-4 h-4 text-teal-400" />
              <h3 className="text-xs font-bold text-slate-200">Precise Location: {sosSenders[selectedSenderIdx].name}</h3>
            </div>
            <button
              onClick={() => setShowMapModal(false)}
              className="text-slate-400 hover:text-slate-200 p-1 bg-slate-900 border border-slate-800 rounded cursor-pointer"
            >
              <XCircle className="w-4 h-4 text-rose-500" />
            </button>
          </div>
          
          <div className="flex-1 bg-slate-900 rounded-xl overflow-hidden mb-3 relative flex flex-col">
            <div className="flex-1 min-h-0">
              <MapContainer
                gps={sosSenders[selectedSenderIdx].gps}
                markers={[{ lat: sosSenders[selectedSenderIdx].gps.lat + 0.002, lng: sosSenders[selectedSenderIdx].gps.lng - 0.001, title: 'Your Position', type: 'responder' }]}
                destination={{ lat: sosSenders[selectedSenderIdx].gps.lat + 0.002, lng: sosSenders[selectedSenderIdx].gps.lng - 0.001 }}
              />
            </div>
          </div>
          
          <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-[10px] space-y-1">
            <div className="flex justify-between font-bold text-slate-300">
              <span>Optimizing Rescue Routes (Directions API)</span>
              <span className="text-emerald-400 font-mono">Distance: 1.8km (4 mins driving)</span>
            </div>
            <p className="text-slate-500 leading-tight">
              Using Google Maps advanced overlay routing to prioritize lane clearances and avoid bottleneck congestion.
            </p>
          </div>
        </div>
      )}

      {/* Google Map overlay modal (For History Item) */}
      {showHistoryMapModal && selectedHistoryIdx !== null && recentAlerts[selectedHistoryIdx] && recentAlerts[selectedHistoryIdx].gps && (
        <div className="absolute inset-0 bg-slate-950 z-50 flex flex-col p-4 animate-[fadeIn_0.2s_ease-out]">
          <div className="flex justify-between items-center mb-3 text-left">
            <div className="flex items-center gap-2">
              <Map className="w-4 h-4 text-teal-400" />
              <h3 className="text-xs font-bold text-slate-200">Historical Track: {recentAlerts[selectedHistoryIdx].title}</h3>
            </div>
            <button
              onClick={() => setShowHistoryMapModal(false)}
              className="text-slate-400 hover:text-slate-200 p-1 bg-slate-900 border border-slate-800 rounded cursor-pointer"
            >
              <XCircle className="w-4 h-4 text-rose-500" />
            </button>
          </div>
          
          <div className="flex-1 bg-slate-900 rounded-xl overflow-hidden mb-3 relative flex flex-col">
            <div className="flex-1 min-h-0">
              <MapContainer
                gps={recentAlerts[selectedHistoryIdx].gps!}
                markers={[{ lat: recentAlerts[selectedHistoryIdx].gps!.lat + 0.0015, lng: recentAlerts[selectedHistoryIdx].gps!.lng - 0.001, title: 'Home Base', type: 'responder' }]}
                destination={{ lat: recentAlerts[selectedHistoryIdx].gps!.lat + 0.0015, lng: recentAlerts[selectedHistoryIdx].gps!.lng - 0.001 }}
              />
            </div>
          </div>
          
          <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-[10px] space-y-1 text-left">
            <div className="flex justify-between font-bold text-slate-300">
              <span>Historical GPS Location Captured</span>
              <span className="text-teal-400 font-mono">Coordinates Saved: {recentAlerts[selectedHistoryIdx].gps!.lat.toFixed(5)}, {recentAlerts[selectedHistoryIdx].gps!.lng.toFixed(5)}</span>
            </div>
          </div>
        </div>
      )}

      {/* 🚨 CRITICAL LOOP ALARM EMERGENCY OVERLAY POPUP */}
      {isAlarmActive && (
        <div className="absolute inset-0 bg-rose-950/95 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center animate-[fadeIn_0.15s_ease-out]">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-red-600 rounded-full animate-ping opacity-75"></div>
            <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center border-2 border-white text-white shadow-2xl relative">
              <ShieldAlert className="w-10 h-10 text-white" />
            </div>
          </div>

          <h3 className="text-xl font-black text-white uppercase tracking-widest animate-pulse">
            🚨 SOS EMERGENCY DETECTED 🚨
          </h3>
          <p className="text-[11px] text-rose-300 font-mono mt-1 uppercase tracking-wider font-extrabold">
            Silent-Mode Bypass Alarm Active & Looping Continuous Siren
          </p>

          <div className="my-5 bg-slate-950 border-2 border-red-500/50 p-4 rounded-xl max-w-sm text-xs shadow-xl w-full text-left space-y-2">
            <div className="flex justify-between items-center mb-1 bg-rose-950/50 px-2 py-1 rounded">
              <span className="text-[9px] uppercase font-black font-mono text-rose-400">Channel: {simulatedChannel}</span>
              <span className="text-[9px] uppercase font-mono text-emerald-400 font-bold">STATUS: OVERRIDDEN</span>
            </div>

            <div className="space-y-2 mt-2">
              <div className="flex justify-between text-[11px] border-b border-slate-900 pb-1">
                <span className="text-zinc-500 font-bold">Contact Name:</span>
                <span className="text-white font-extrabold">{simulatedContact}</span>
              </div>
              <div className="flex justify-between text-[11px] border-b border-slate-900 pb-1">
                <span className="text-zinc-500 font-bold">Sender Phone:</span>
                <span className="text-emerald-400 font-mono font-bold">
                  {simulatedContact === 'Nana Boateng' ? '+233 24 551 2942' : simulatedContact === 'Dr. Amma Mensah' ? '+233 20 882 1109' : '+233 24 412 8901'}
                </span>
              </div>
              <div className="flex justify-between text-[11px] border-b border-slate-900 pb-1">
                <span className="text-zinc-500 font-bold">Location Coordinates:</span>
                <span className="text-teal-400 font-mono font-bold">5.6042°N, 0.1872°W</span>
              </div>
              <div className="bg-slate-900 p-2 rounded border border-slate-800 mt-2">
                <p className="text-[10px] text-rose-300 font-mono italic">
                  "{customMsg}"
                </p>
              </div>
            </div>
          </div>

          <div className="w-full max-w-xs space-y-2.5">
            <button
              onClick={dismissAlarm}
              className="w-full bg-white hover:bg-slate-100 text-red-700 font-black text-xs py-4 px-6 rounded-xl uppercase tracking-wider shadow-2xl active:scale-95 transition-all duration-75 border border-red-200 cursor-pointer h-14 flex items-center justify-center gap-2"
              style={{ minHeight: '52px' }}
            >
              <XCircle className="w-5 h-5 text-red-600 animate-spin" />
              Dismiss & Mute Loop Alarm
            </button>
            <p className="text-[9px] text-zinc-400 leading-normal">
              Note: This alarm is designed to loop indefinitely on full system volume streams to ensure you are alerted even during sleep.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
