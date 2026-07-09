import { useState, useEffect, useRef } from 'react';
import { HelpCircle, Folder, FileText, ChevronRight, ChevronDown, Phone, Map, Shield, PlayCircle, ToggleRight, XCircle, FileImage, Volume, Navigation, History, Clock, Trash2, ShieldAlert } from 'lucide-react';
import MapContainer from './MapContainer';
import { FileItem, RecentAlert } from '../types';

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
  const [selectedSenderIdx, setSelectedSenderIdx] = useState<number | null>(null);
  const [selectedHistoryIdx, setSelectedHistoryIdx] = useState<number | null>(null);
  const [showCallCollect, setShowCallCollect] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showHistoryMapModal, setShowHistoryMapModal] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [activeViewTab, setActiveViewTab] = useState<'incoming' | 'history' | 'macrodroid'>('incoming');

  // Silent Mode Override Alarm States
  const [isAlarmActive, setIsAlarmActive] = useState(false);
  const [simulatedChannel, setSimulatedChannel] = useState<'SMS' | 'WhatsApp' | 'Email'>('SMS');
  const [simulatedContact, setSimulatedContact] = useState<string>('Nana Boateng');
  const [customMsg, setCustomMsg] = useState<string>('🚨 NANA SOS: Distress Alert Triggered. Extreme emergency. Please respond immediately!');

  // Stealth Shield State Controls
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

  // Clean up alarm siren and intervals on unmount
  useEffect(() => {
    return () => {
      stopSiren();
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      if (hapticVibrationIntervalRef.current) clearInterval(hapticVibrationIntervalRef.current);
    };
  }, []);

  const updateAlarmDelay = (val: number) => {
    setAlarmDelaySeconds(val);
    localStorage.setItem('nanasos_alarm_delay_seconds', String(val));
  };

  const startSiren = () => {
    try {
      stopSiren(); // Prevent multi-trigger leakage
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.value = 850;

      // Create a high-low warble siren sweep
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
      gain.gain.setValueAtTime(0.65, ctx.currentTime);

      osc.start();

      sirenOscRef.current = osc;
      sirenGainRef.current = gain;
    } catch (e) {
      console.error('Failed to start loop alarm:', e);
    }
  };

  const stopSiren = () => {
    if (sweepIntervalRef.current) {
      clearInterval(sweepIntervalRef.current);
      sweepIntervalRef.current = null;
    }
    try {
      if (sirenOscRef.current) {
        sirenOscRef.current.stop();
        sirenOscRef.current.disconnect();
        sirenOscRef.current = null;
      }
      if (sirenGainRef.current) {
        sirenGainRef.current.disconnect();
        sirenGainRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    } catch (e) {
      console.error('Failed to stop loop alarm:', e);
    }
  };

  // Monitor Distress status changes
  const prevDistressRef = useRef(isUserInDistress);

  useEffect(() => {
    if (isUserInDistress) {
      // If user enters distress, mute active sirens and shift to covert vibrations immediately
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      setCountdownRemaining(0);

      if (isAlarmActive) {
        stopSiren();
        setIsAlarmActive(false);
        setIsAlarmDelayed(true);
        addLog('warning', `📳 COVERT MODE AUTOMATICALLY ENGAGED: Emergency siren muted to protect you. Pulsing silent haptic heartbeats.`);
        
        if (!hapticVibrationIntervalRef.current) {
          hapticVibrationIntervalRef.current = setInterval(() => {
            if (typeof navigator !== 'undefined' && navigator.vibrate) {
              navigator.vibrate([200, 100, 200]);
            }
            addLog('info', `📳 [Covert Haptics] Pulsed tactical vibration heartbeat (siren bypassed).`);
          }, 3500);
        }
      }
    } else {
      // User is no longer in distress - trigger delayed alarm countdown
      if (prevDistressRef.current && isAlarmDelayed) {
        if (hapticVibrationIntervalRef.current) {
          clearInterval(hapticVibrationIntervalRef.current);
          hapticVibrationIntervalRef.current = null;
        }

        addLog('warning', `⏳ DISTRESS STAND-DOWN DETECTED: Cooldown of ${alarmDelaySeconds}s starting before sounding siren bypass alarm.`);
        
        setCountdownRemaining(alarmDelaySeconds);
        countdownIntervalRef.current = setInterval(() => {
          setCountdownRemaining((prev) => {
            if (prev <= 1) {
              clearInterval(countdownIntervalRef.current);
              countdownIntervalRef.current = null;
              setIsAlarmActive(true);
              setIsAlarmDelayed(false);
              startSiren();
              addLog('alert', `🚨 Safe delay elapsed. Sounding continuous emergency alarm bypass!`);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    }
    prevDistressRef.current = isUserInDistress;
  }, [isUserInDistress, isAlarmDelayed, alarmDelaySeconds, isAlarmActive]);

  const triggerSimulation = () => {
    if (isUserInDistress) {
      addLog('alert', `📳 [Covert Shield Active] Received simulated emergency from ${simulatedContact}. Sirens muted to prevent exposing you! Device is pulsing tactical haptics.`);
      
      setIsAlarmDelayed(true);
      
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([200, 100, 200, 100, 200]);
      }
      
      if (hapticVibrationIntervalRef.current) {
        clearInterval(hapticVibrationIntervalRef.current);
      }
      hapticVibrationIntervalRef.current = setInterval(() => {
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate([200, 100, 200]);
        }
        addLog('info', `📳 [Covert Haptics] Pulsed tactical vibration heartbeat (alert source: ${simulatedContact}).`);
      }, 3500);

      addLog('warning', `🔒 Delayed sound armed. Siren will sound ${alarmDelaySeconds} seconds after your distress status is dismissed.`);
    } else {
      addLog('alert', `⚡ SILENT OVERRIDE TRIGGERED: Received emergency ${simulatedChannel} from ${simulatedContact}. Bypassing mute and sounding alarm!`);
      setIsAlarmActive(true);
      startSiren();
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

  // Folder tree expansion tracking
  const [expandedFolders, setExpandedFolders] = useState<{ [key: string]: boolean }>({
    'root': true
  });

  const toggleFolder = (id: string) => {
    setExpandedFolders((prev) => ({ ...prev, [id]: !prev[id] }));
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

  const handleShowHistoryMap = () => {
    if (selectedHistoryIdx === null) {
      addLog('warning', 'Please select a historical timeline alert first.');
      return;
    }
    setShowHistoryMapModal(true);
    const alertItem = recentAlerts[selectedHistoryIdx];
    addLog('success', `Rendering Google Map trace for historical alert: [${alertItem.title}]`);
  };

  // Render Tree Node helper recursive function
  const renderTreeNode = (node: FileItem, depth = 0) => {
    const isExpanded = expandedFolders[node.id];
    const isFolder = node.type === 'folder';

    return (
      <div key={node.id} className="select-none text-xs">
        <div
          onClick={() => isFolder ? toggleFolder(node.id) : null}
          className={`flex items-center gap-1.5 py-1 px-2 rounded hover:bg-slate-800 cursor-pointer transition-colors ${
            !isFolder ? 'text-slate-300 font-mono ml-4' : 'text-amber-400 font-bold'
          }`}
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
        >
          {isFolder ? (
            <>
              {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              <Folder className="w-4 h-4 text-amber-500 fill-amber-500/25" />
            </>
          ) : (
            <>
              {node.name.endsWith('.jpg') ? (
                <FileImage className="w-3.5 h-3.5 text-rose-400" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-zinc-400" />
              )}
            </>
          )}
          <span className="truncate">{node.name}</span>
          {node.size && <span className="text-[9px] text-slate-500 font-normal">({node.size})</span>}
        </div>

        {isFolder && isExpanded && node.children && (
          <div className="border-l border-slate-800 ml-3">
            {node.children.map((child) => renderTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const currentSelectedSOS = selectedSenderIdx !== null ? sosSenders[selectedSenderIdx] : null;
  const currentSelectedHistory = selectedHistoryIdx !== null ? recentAlerts[selectedHistoryIdx] : null;

  // Helper styles for historical status outcomes
  const getStatusBadge = (outcome: string) => {
    const isCompleted = outcome.toLowerCase().includes('completed') || outcome.toLowerCase().includes('safe');
    const isInProgress = outcome.toLowerCase().includes('in progress');
    const isDispatched = outcome.toLowerCase().includes('dispatched');
    
    if (isCompleted) {
      return (
        <span className="px-1.5 py-0.5 rounded text-[8px] font-bold uppercase bg-emerald-950 text-emerald-400 border border-emerald-800/60 animate-pulse">
          ✓ Resolved
        </span>
      );
    }
    if (isInProgress) {
      return (
        <span className="px-1.5 py-0.5 rounded text-[8px] font-bold uppercase bg-rose-950 text-rose-400 border border-rose-800/60 animate-ping">
          ● Active Trace
        </span>
      );
    }
    if (isDispatched) {
      return (
        <span className="px-1.5 py-0.5 rounded text-[8px] font-bold uppercase bg-amber-950 text-amber-500 border border-amber-800/60">
          📡 Broadcasted
        </span>
      );
    }
    return (
      <span className="px-1.5 py-0.5 rounded text-[8px] font-bold uppercase bg-zinc-800 text-zinc-400 border border-zinc-700/60">
        Standby
      </span>
    );
  };

  const getAlertIconHex = (type: string) => {
    switch (type.toUpperCase()) {
      case 'ASSAULT':
        return 'bg-red-950 text-red-400 border-red-800/50';
      case 'INTRUDER':
        return 'bg-amber-950 text-amber-400 border-amber-800/50';
      case 'MEDICAL':
        return 'bg-cyan-950 text-cyan-400 border-cyan-800/50';
      case 'LOW_BATTERY':
        return 'bg-emerald-950 text-emerald-400 border-emerald-800/50';
      default:
        return 'bg-slate-950 text-slate-400 border-slate-800/50';
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-4 relative select-none">
      {/* Header */}
      <div className="flex justify-between items-center bg-slate-950 px-4 py-3 rounded-xl border border-slate-800 shadow-md mb-3">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400 animate-pulse" />
          <h2 className="text-sm font-black uppercase text-emerald-400 tracking-wider">SOS Monitoring</h2>
        </div>
        <button
          onClick={() => setShowHelp(!showHelp)}
          className={`p-1.5 rounded-lg transition-colors ${
            showHelp ? 'bg-amber-550 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>

      {showHelp && (
        <div className="bg-slate-950/90 border border-emerald-500/30 p-3.5 rounded-xl mb-3 text-xs space-y-2">
          <h3 className="font-bold text-emerald-400">Receive Monitoring Protocol</h3>
          <p className="text-slate-300 leading-relaxed text-[10px]">
            When <b>Receive Emergencies</b> is enabled in configurations, the app dynamically handles incoming SMS/WhatsApp triggers.
          </p>
          <ul className="list-disc pl-4 text-slate-400 space-y-1 text-[10px]">
            <li><b>Storage selection:</b> Checks system parameters to save data to the drive with superior free bytes.</li>
            <li><b>Path nomenclature:</b> Saves media dynamically inside: <code>NanaSOS + Timestamp</code> folder.</li>
            <li><b>Priority interrupts:</b> Dispatches high-profile alarm beeps to wake up the system instantly.</li>
          </ul>
        </div>
      )}

      {/* Sub-tabs Selection Selector */}
      <div className="flex gap-1.5 mb-3 bg-slate-950 p-1 rounded-xl border border-slate-850/80">
        <button
          onClick={() => setActiveViewTab('incoming')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-1 text-[9px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
            activeViewTab === 'incoming'
              ? 'bg-slate-900 text-emerald-400 border border-slate-800 shadow'
              : 'text-zinc-500 hover:text-slate-300'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          Incoming
        </button>
        <button
          onClick={() => setActiveViewTab('history')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-1 text-[9px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
            activeViewTab === 'history'
              ? 'bg-slate-900 text-emerald-400 border border-slate-800 shadow'
              : 'text-zinc-500 hover:text-slate-300'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          History
        </button>
        <button
          onClick={() => setActiveViewTab('macrodroid')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-1 text-[9px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
            activeViewTab === 'macrodroid'
              ? 'bg-slate-900 text-emerald-400 border border-slate-800 shadow'
              : 'text-zinc-500 hover:text-slate-300'
          }`}
        >
          <Volume className="w-3.5 h-3.5" />
          Silent Override
        </button>
      </div>

      {/* Covert Delay Status Banner */}
      {isAlarmDelayed && (
        <div className="bg-rose-950/40 border border-rose-900/60 p-2.5 rounded-xl mb-3 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
            <div className="text-left">
              <span className="text-[9px] font-black uppercase tracking-wider text-rose-400 block">
                🔒 Covert Guard Delay Active
              </span>
              <p className="text-[8px] text-zinc-300 leading-tight">
                {countdownRemaining > 0 ? (
                  <span>Distress stand-down. T-Minus <strong className="text-white text-[10px] font-mono">{countdownRemaining}s</strong> before siren.</span>
                ) : (
                  <span>Covert silent haptic pulses running. Alert is queued silently.</span>
                )}
              </p>
            </div>
          </div>
          <button
            onClick={dismissAlarm}
            className="bg-rose-900/80 hover:bg-rose-900 border border-rose-700 text-[8px] font-extrabold text-white px-2 py-1 rounded uppercase tracking-wider transition-all"
          >
            Mute/Dismiss
          </button>
        </div>
      )}

      {/* Tab Contents */}
      {activeViewTab === 'incoming' && (
        <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-y-auto mb-3">
          {/* Memory Tree View */}
          <div className="bg-slate-950/85 border border-slate-800 h-[120px] rounded-xl p-3 flex flex-col">
            <div className="text-[9px] uppercase font-black tracking-wider text-slate-500 mb-2 flex items-center justify-between">
              <span>Local Storage Folder Tree (Dynamic Pack)</span>
              <span className="text-emerald-400 text-[8px] font-mono leading-none bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
                Storage-Authoritative: OK
              </span>
            </div>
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
            <div className="flex items-center justify-between mb-2">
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
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {sosSenders.length === 0 ? (
                <div className="text-[10px] text-zinc-500 italic text-center py-10">Waiting for simulated incoming SOS notifications...</div>
              ) : (
                sosSenders.map((sender, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedSenderIdx(idx)}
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

      {activeViewTab === 'history' && (
        /* Recent Alerts Historical Timeline Tab View */
        <div className="flex-1 min-h-0 flex flex-col bg-slate-950/45 border border-slate-800 p-3 rounded-xl mb-3">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[9px] uppercase font-black tracking-wider text-slate-500">
              Historical Timeline Logs ({recentAlerts.length})
            </span>
            {recentAlerts.length > 0 && (
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to completely clear the historical SOS timeline logs?')) {
                    onClearHistory();
                    setSelectedHistoryIdx(null);
                  }
                }}
                className="text-[8px] font-bold text-rose-400 hover:text-white flex items-center gap-1 bg-rose-950/30 hover:bg-rose-950 border border-rose-900/40 px-2 py-0.5 rounded cursor-pointer transition-colors"
              >
                <Trash2 className="w-2.5 h-2.5" />
                Clear History
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto pr-1 relative space-y-3">
            {recentAlerts.length === 0 ? (
              <div className="text-[10px] text-zinc-500 italic text-center py-16 flex flex-col items-center gap-2">
                <ShieldAlert className="w-8 h-8 text-slate-750 stroke-[1.5]" />
                No historical SOS events registered in this device standard log archive.
              </div>
            ) : (
              <div className="relative pl-4 border-l border-slate-800 space-y-3 ml-2 pt-1.5">
                {recentAlerts.map((item, idx) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedHistoryIdx(idx)}
                    className={`relative p-2.5 rounded-xl border transition-all cursor-pointer ${
                      selectedHistoryIdx === idx
                        ? 'bg-slate-900 border-emerald-500/70 shadow-lg'
                        : 'bg-slate-900/40 border-slate-850 hover:bg-slate-900/60 hover:border-slate-800'
                    }`}
                  >
                    {/* Circle Node Point connector along axis line */}
                    <div className={`absolute -left-[23px] top-[14px] w-2.5 h-2.5 rounded-full border-2 ${
                      getAlertIconHex(item.type)
                    } flex items-center justify-center bg-slate-900`} />

                    <div className="flex justify-between items-start gap-1">
                      <div className="flex flex-col">
                        <span className="text-[11px] font-extrabold text-slate-100">{item.title}</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[8px] uppercase tracking-wide px-1.5 py-0.2 rounded font-black font-mono leading-none bg-slate-950 text-slate-400 border border-slate-850">
                            {item.type}
                          </span>
                          <span className="text-[8px] font-mono text-slate-500 flex items-center gap-0.4">
                            <Clock className="w-2.5 h-2.5 text-zinc-650" />
                            {item.timestamp}
                          </span>
                        </div>
                      </div>
                      {getStatusBadge(item.outcome)}
                    </div>

                    <div className="mt-2 text-[9px] font-mono space-y-0.5 text-zinc-400 border-t border-slate-950/70 pt-1.5">
                      <div className="flex justify-between">
                        <span className="text-zinc-500 font-semibold">Authorized Origin:</span>
                        <span className="text-zinc-300 font-bold">{item.sender}</span>
                      </div>
                      {item.phone && (
                        <div className="flex justify-between">
                          <span className="text-zinc-500 font-semibold">Sim Carrier Tel:</span>
                          <span className="text-zinc-300 font-bold">{item.phone}</span>
                        </div>
                      )}
                      {item.gps && (
                        <div className="flex justify-between">
                          <span className="text-zinc-500 font-semibold">Lat/Lng Coordinates:</span>
                          <span className="text-emerald-400 font-black">{item.gps.lat.toFixed(6)}°N, {item.gps.lng.toFixed(6)}°W</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center bg-slate-950 p-1.5 rounded border border-slate-900 mt-1.5">
                        <span className="text-zinc-500 text-[8px] font-sans font-semibold">Outcome:</span>
                        <span className="text-slate-200 text-[8.5px] font-sans font-bold">{item.outcome}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeViewTab === 'macrodroid' && (
        <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-y-auto mb-3 bg-slate-950/40 p-3 rounded-xl border border-slate-800 scrollbar-thin">
          <div className="flex items-center gap-2 mb-1">
            <Volume className="w-4 h-4 text-emerald-400 animate-pulse" />
            <h3 className="text-xs font-black uppercase text-slate-200 tracking-wider">Silent Mode Override Automation</h3>
          </div>
          <p className="text-[10px] text-zinc-400 leading-relaxed">
            By default, mobile devices on silent or DND (Do Not Disturb) will mute incoming alarms. You can use native automation engines like <strong className="text-emerald-400">MacroDroid</strong>, <strong className="text-emerald-400">Tasker</strong>, or <strong className="text-emerald-400">iOS Shortcuts</strong> to override silent mode and sound a continuous alarm.
          </p>

          {/* Guide Steps */}
          <div className="space-y-2.5 mt-1">
            <div className="bg-slate-900/90 border border-slate-800 p-2.5 rounded-lg">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-4 h-4 bg-slate-950 text-emerald-400 rounded-full flex items-center justify-center font-mono font-bold text-[9px] border border-slate-800">1</span>
                <span className="text-[11px] font-bold text-slate-200">Configure Trigger (SMS/WhatsApp/Email)</span>
              </div>
              <p className="text-[9.5px] text-slate-400 leading-normal pl-6">
                In MacroDroid, add a new Trigger for <strong className="text-slate-300">Device Events &rarr; Notification Received</strong> (for WhatsApp/Email) or <strong className="text-slate-300">Call/SMS &rarr; SMS Received</strong>. Filter message text to match <code className="bg-slate-950 px-1 py-0.5 rounded text-rose-400 font-mono">NANA SOS</code> or other distress safe words.
              </p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 p-2.5 rounded-lg">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-4 h-4 bg-slate-950 text-emerald-400 rounded-full flex items-center justify-center font-mono font-bold text-[9px] border border-slate-800">2</span>
                <span className="text-[11px] font-bold text-slate-200">Set Silent-Bypass Actions</span>
              </div>
              <p className="text-[9.5px] text-slate-400 leading-normal pl-6 space-y-1">
                Add these Actions in sequence to override device restrictions:
                <br />• <strong>Volume Change</strong>: Maximize <span className="text-slate-300">Media</span> and <span className="text-slate-300">Alarm</span> volume streams to 100%.
                <br />• <strong>Priority/Mute Settings</strong>: Disable Silent/Vibrate mode or toggle DND override.
                <br />• <strong>Play Sound</strong>: Select a loud looping siren sound file.
              </p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 p-2.5 rounded-lg">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-4 h-4 bg-slate-950 text-emerald-400 rounded-full flex items-center justify-center font-mono font-bold text-[9px] border border-slate-800">3</span>
                <span className="text-[11px] font-bold text-slate-200">Simulate Continuous Alarm Loop</span>
              </div>
              <p className="text-[9.5px] text-slate-400 leading-normal pl-6">
                To test your rules, trigger the local bypass simulator below. This will bypass browser silences and loop a tactical siren continuously until you click the screen's prominent dismiss button.
              </p>
            </div>
          </div>

          {/* 🛡️ Stealth Shield & Alarm Deferral Settings */}
          <div className="bg-slate-900/60 border border-slate-800 p-3 rounded-lg mt-2 space-y-3">
            <div className="flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
              <Shield className="w-3.5 h-3.5 text-teal-400" />
              <span className="text-[9.5px] font-extrabold uppercase tracking-widest text-teal-400">
                Covert Stealth & Deferral Controls
              </span>
            </div>
            
            <p className="text-[9px] text-zinc-400 leading-normal">
              When an emergency call/distress is active, received alerts will <strong>only vibrate the phone</strong> to avoid betraying your presence to hostiles. Customize the countdown period before the siren sounds once distress is deactivated.
            </p>

            <div className="flex flex-col text-left space-y-1">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-slate-300 font-bold">Alarm Sound Deferral Delay</span>
                <span className="text-teal-400 font-mono font-black">{alarmDelaySeconds} seconds</span>
              </div>
              <input
                type="range"
                min="5"
                max="120"
                step="5"
                value={alarmDelaySeconds}
                onChange={(e) => updateAlarmDelay(parseInt(e.target.value, 10))}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-teal-500"
              />
              <div className="flex justify-between text-[7px] text-zinc-500 font-mono">
                <span>5s (Urgent)</span>
                <span>30s</span>
                <span>60s</span>
                <span>120s (Stealth Max)</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-2 rounded bg-slate-950/80 border border-slate-800">
              <div className="flex flex-col text-left">
                <span className="text-[9px] font-bold text-slate-200">Current Distress Status</span>
                <span className="text-[8px] text-zinc-400 leading-none">Status of your own device</span>
              </div>
              <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase font-mono ${
                isUserInDistress 
                  ? 'bg-rose-950 text-rose-400 border border-rose-800 animate-pulse' 
                  : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
              }`}>
                {isUserInDistress ? '🚨 IN DISTRESS (COVERT ACTIVE)' : '🟢 SAFE STANDBY'}
              </span>
            </div>
          </div>

          {/* Interactive Simulation Dashboard */}
          <div className="bg-slate-900 border border-emerald-950 p-3 rounded-lg mt-2">
            <span className="text-[9.5px] font-extrabold uppercase tracking-widest text-emerald-400 block mb-2">
              🚨 Bypassing & Alarm Loop Test Unit
            </span>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <div>
                <label className="text-[8px] uppercase font-bold text-slate-400 block mb-1">Simulated Channel</label>
                <select
                  value={simulatedChannel}
                  onChange={(e) => setSimulatedChannel(e.target.value as any)}
                  className="w-full bg-slate-950 text-slate-200 border border-slate-800 rounded px-2 py-1 text-[10px] focus:outline-none focus:border-emerald-500"
                >
                  <option value="SMS">SMS Message</option>
                  <option value="WhatsApp">WhatsApp Alert</option>
                  <option value="Email">Emergency Email</option>
                </select>
              </div>

              <div>
                <label className="text-[8px] uppercase font-bold text-slate-400 block mb-1">Sender Profile</label>
                <select
                  value={simulatedContact}
                  onChange={(e) => setSimulatedContact(e.target.value)}
                  className="w-full bg-slate-950 text-slate-200 border border-slate-800 rounded px-2 py-1 text-[10px] focus:outline-none focus:border-emerald-500"
                >
                  <option value="Nana Boateng">Nana Boateng (Trusted Friend)</option>
                  <option value="Dr. Amma Mensah">Dr. Amma Mensah (Physician)</option>
                  <option value="Security Control Post">Security Control Post (Campus Patrol)</option>
                </select>
              </div>
            </div>

            <div className="mb-3">
              <label className="text-[8px] uppercase font-bold text-slate-400 block mb-1">Message Payload</label>
              <textarea
                value={customMsg}
                onChange={(e) => setCustomMsg(e.target.value)}
                className="w-full bg-slate-950 text-slate-200 border border-slate-800 rounded p-1.5 text-[9.5px] h-11 focus:outline-none focus:border-emerald-500 resize-none font-mono"
              />
            </div>

            <button
              onClick={triggerSimulation}
              className="w-full bg-rose-600 hover:bg-rose-700 text-white font-black text-[10px] py-2.5 rounded-lg uppercase tracking-wider shadow flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Volume className="w-3.5 h-3.5 animate-bounce" />
              Trigger Silent-Override Alarm Loop
            </button>
          </div>
        </div>
      )}

      {/* Trigger Dialog Modals */}
      {/* Call collect simulation */}
      {showCallCollect && currentSelectedSOS && (
        <div className="absolute inset-0 bg-slate-950/95 backdrop-blur z-50 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 bg-emerald-600 rounded-full flex items-center justify-center mb-4 border border-emerald-500 animate-pulse text-white shadow-xl shadow-emerald-950">
            <Phone className="w-8 h-8 animate-bounce" />
          </div>
          <h3 className="text-base font-black text-rose-500 uppercase tracking-widest leading-none">Simulating Call Collect</h3>
          <p className="text-[11px] text-emerald-400 font-mono mt-1">Connecting toll-free network back route...</p>
          
          <div className="my-6 bg-slate-900/80 p-4 border border-slate-800 rounded-xl max-w-xs text-xs">
            <div className="font-bold text-zinc-300">Target Line: {currentSelectedSOS.name}</div>
            <div className="font-mono text-[10px] text-zinc-500 mt-1">{currentSelectedSOS.phone}</div>
            <hr className="my-2 border-slate-800" />
            <p className="text-[10px] text-slate-400 italic">
              "This emergency toll circuit binds priority and accepts collect billing immediately to prevent network drops."
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setShowCallCollect(false);
                addLog('success', `Call collect connected. Circuit active with user ${currentSelectedSOS.name}`);
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-lg active:scale-95"
            >
              Accept Charge & Connect
            </button>
            <button
              onClick={() => {
                setShowCallCollect(false);
                addLog('warning', 'Call collect rejected.');
              }}
              className="bg-slate-800 text-slate-400 border border-slate-700 text-xs px-4 py-2.5 rounded-lg"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Google Map overlay modal (For Senders) */}
      {showMapModal && currentSelectedSOS && (
        <div className="absolute inset-0 bg-slate-950 z-50 flex flex-col p-4 animate-[fadeIn_0.2s_ease-out]">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <Map className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-bold text-slate-200">SOS Location Track: {currentSelectedSOS.name}</h3>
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
                gps={currentSelectedSOS.gps}
                markers={[{ lat: currentSelectedSOS.gps.lat + 0.002, lng: currentSelectedSOS.gps.lng - 0.001, title: 'Your Position', type: 'responder' }]}
                destination={{ lat: currentSelectedSOS.gps.lat + 0.002, lng: currentSelectedSOS.gps.lng - 0.001 }}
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
      {showHistoryMapModal && currentSelectedHistory && currentSelectedHistory.gps && (
        <div className="absolute inset-0 bg-slate-950 z-50 flex flex-col p-4 animate-[fadeIn_0.2s_ease-out]">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <Map className="w-4 h-4 text-teal-400" />
              <h3 className="text-xs font-bold text-slate-200">Historical Track: {currentSelectedHistory.title}</h3>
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
                gps={currentSelectedHistory.gps}
                markers={[{ lat: currentSelectedHistory.gps.lat + 0.0015, lng: currentSelectedHistory.gps.lng - 0.001, title: 'Home Base', type: 'responder' }]}
                destination={{ lat: currentSelectedHistory.gps.lat + 0.0015, lng: currentSelectedHistory.gps.lng - 0.001 }}
              />
            </div>
          </div>
          
          <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-[10px] space-y-1">
            <div className="flex justify-between font-bold text-slate-300">
              <span>Historical GPS Location Captured</span>
              <span className="text-teal-400 font-mono">Coordinates Saved: {currentSelectedHistory.gps.lat.toFixed(5)}, {currentSelectedHistory.gps.lng.toFixed(5)}</span>
            </div>
            <p className="text-slate-500 leading-tight">
              Historical position markers offer permanent tracking vectors even if cellular signals or SIM states change on current units.
            </p>
          </div>
        </div>
      )}

      {/* Page Action rows */}
      <div className="mt-auto pt-4 border-t border-slate-800 flex gap-2.5 bg-slate-900">
        {activeViewTab === 'incoming' && (
          <>
            <button
              onClick={handleCallCollect}
              disabled={selectedSenderIdx === null}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-800 disabled:text-slate-500 disabled:border-slate-850 font-extrabold text-xs py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow active:scale-[0.98] transition-all cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Collect</span>
            </button>
            <button
              onClick={handleShowMap}
              disabled={selectedSenderIdx === null}
              className="flex-1 bg-teal-650 hover:bg-teal-700 disabled:bg-slate-800 disabled:text-slate-500 disabled:border-slate-850 font-extrabold text-xs py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow active:scale-[0.98] transition-all cursor-pointer"
            >
              <Map className="w-3.5 h-3.5" />
              <span>Google Map</span>
            </button>
          </>
        )}
        {activeViewTab === 'history' && (
          <button
            onClick={handleShowHistoryMap}
            disabled={selectedHistoryIdx === null || !currentSelectedHistory?.gps}
            className="flex-1 bg-teal-650 hover:bg-teal-700 disabled:bg-slate-800 disabled:text-slate-500 disabled:border-slate-850 font-extrabold text-xs py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow active:scale-[0.98] transition-all cursor-pointer"
          >
            <Map className="w-3.5 h-3.5" />
            <span>Map History Trace</span>
          </button>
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

          <div className="my-5 bg-slate-950 border-2 border-red-500/50 p-4 rounded-xl max-w-sm text-xs shadow-xl w-full">
            <div className="flex justify-between items-center mb-1 bg-rose-950/50 px-2 py-1 rounded">
              <span className="text-[9px] uppercase font-black font-mono text-rose-400">Channel: {simulatedChannel}</span>
              <span className="text-[9px] uppercase font-mono text-emerald-400 font-bold">STATUS: OVERRIDDEN</span>
            </div>

            <div className="text-left space-y-2 mt-2">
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
