import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldAlert, BookOpen, Settings, Info, ChevronRight, CheckSquare, BellRing, PhoneCall,
  AlertTriangle, Navigation, Battery, Smartphone, SmartphoneNfc, Wifi, Bluetooth, Languages,
  HelpCircle, VolumeX, RefreshCw, XCircle, Users, Check, ExternalLink, ShieldCheck, Camera, HelpCircle as HelpIcon
} from 'lucide-react';
import {
  Contact, PredefinedMessages, GeneralSettings, FileItem, DeviceMode, ScreenType, EmergencyType, LogEntry
} from './types';
import { i18nTranslations, languagesList } from './data/i18n';
import MapContainer from './components/MapContainer';
import EmergencySubPage from './components/EmergencySubPage';
import RedAlertSubPage from './components/RedAlertSubPage';
import ReceiveEmergenciesSubPage from './components/ReceiveEmergenciesSubPage';
import DeveloperConsole from './components/DeveloperConsole';

export default function App() {
  // Device Layout parameters
  const [deviceMode, setDeviceMode] = useState<DeviceMode>(DeviceMode.ANDROID);
  const [currentScreen, setCurrentScreen] = useState<ScreenType>(ScreenType.HOME);
  const [language, setLanguage] = useState<string>('en');

  // Installation states
  const [hasCompletedPrevCheck, setHasCompletedPrevCheck] = useState(false);
  const [hasCompletedWizard, setHasCompletedWizard] = useState(false);
  const [isUpgradeAvailable, setIsUpgradeAvailable] = useState(true);

  // App features & variables
  const [deviceId, setDeviceId] = useState(() => `NSOS-${Math.floor(100000 + Math.random() * 900000)}`);
  const [hasWhatsAppInstalled, setHasWhatsAppInstalled] = useState(true);
  const [monitorIntrusions, setMonitorIntrusions] = useState(false);
  const [selectedEmergency, setSelectedEmergency] = useState<EmergencyType | null>(null);

  // Floating general emergency button long-press progress and refs
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimeoutRef = useRef<number | null>(null);
  const holdIntervalRef = useRef<number | null>(null);

  // Global coordinates and power
  const [gps, setGps] = useState({ lat: 5.6037, lng: -0.1870 }); // Default Accra, Ghana
  const [batteryPower, setBatteryPower] = useState(87);
  const [hasNotifiedLowBattery, setHasNotifiedLowBattery] = useState(false);
  const [simNumber, setSimNumber] = useState('+233 24 412 8901');

  // Logs stream details
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const addLog = (type: 'info' | 'success' | 'warning' | 'alert', message: string) => {
    const timeStr = new Date().toLocaleTimeString();
    setLogs((prev) => [
      { id: Math.random().toString(), timestamp: timeStr, type, message },
      ...prev,
    ]);
  };

  // Predefined contact list (pre-seeded to allow instant testing)
  const [contacts, setContacts] = useState<Contact[]>([
    { id: '1', name: 'Nana K. Oppong', phone: '+233244112233', email: 'oppong@grandrespond.org', whatsApp: '+233244111222' },
    { id: '2', name: 'Dr. Evelyn Mensah', phone: '+233204998877', email: 'mensah.evelyn@healthrescue.com', whatsApp: '+233204998877' },
    { id: '3', name: 'Inspector Arthur', phone: '+233271100223', email: 'arthur.crimesec@police.gov', whatsApp: '+233271100223' },
  ]);

  // General app-wide responsive settings
  const [settings, setSettings] = useState<GeneralSettings>({
    deviceId: '',
    receiveEmergencies: true,
    predefinedMessages: {
      assault: 'ASSAULT THREAT ENCOUNTERED. EMERGENCY SENSORS ACTIVE.',
      intruder: 'INTRUSION DETECTED AT MY PRIVATE SANCTUARY.',
      general: 'GENERAL SOS INCIDENT FIRED.',
      medical: 'HEALTH FAILURE ALERT. DISPATCH MEDICAL RESCUE.',
      road: 'VEHICULAR CRASH DISPATCH ALARM.',
      fire: 'FLAME ESCALATION EMERGENCY ALARM.',
      redAlertAlert: 'RED ALERT! SATELLITE WATCH INITIATED.',
      redAlertOkay: 'SAFE AND SOUND BUT STILL UNDER HIGH WATCH.',
      redAlertSafe: 'SAFE CORRIDOR GAINED. SYSTEM DOWN.',
      anxiousTripsAlert: 'ANXIOUS TRIP TRIGGERED. RESPONDENTS EN ROUTE.',
      anxiousTripsOkay: 'TRIP SAFE REPORT SECURED.',
      anxiousTripsSafe: 'TRIP DESTINATION GAINED SAFELY.',
    },
    userEmail: 'tuffuornana@gmail.com',
    userWhatsApp: '+233 24 412 8901',
    pictureInterval: 6, // 6 seconds
    respondents: [],
    silentSms: false,
  });

  // Sync settings respondents list with state contacts list
  useEffect(() => {
    setSettings((prev) => ({
      ...prev,
      deviceId,
      respondents: contacts,
    }));
  }, [contacts, deviceId]);

  // Directory Folders database structures
  const [folders, setFolders] = useState<FileItem[]>([
    {
      id: 'root-nanados',
      name: 'NanaSOS_Memory_Root',
      type: 'folder',
      path: '/assets/nanasos',
      children: [
        { id: 'guide', name: 'NanaSOS_Installation_Manifest.txt', type: 'file', path: '/assets/nanasos/manifest.txt', size: '2 KB' }
      ]
    }
  ]);

  const [sosSenders, setSosSenders] = useState<Array<{ phone: string; name: string; deviceId: string; lastMessage: string; gps: { lat: number; lng: number } }>>([]);

  // Time stamp timer
  const [timeStr, setTimeStr] = useState('');
  useEffect(() => {
    // Dynamic countdowns / timers
    const timer = setInterval(() => {
      const now = new Date();
      setTimeStr(now.toLocaleString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Browser Battery & geolocation triggers
  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      // Get device bat if supported
      (navigator as any).getBattery?.().then((bat: any) => {
        setBatteryPower(Math.round(bat.level * 100));
        bat.addEventListener('levelchange', () => {
          setBatteryPower(Math.round(bat.level * 100));
        });
      });

      // Get precise geo if allowed
      navigator.geolocation?.getCurrentPosition(
        (pos) => {
          setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          addLog('info', `Fetched high precision frame GPS coordinates: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`);
        },
        () => {
          addLog('warning', 'High-precision coordinate read denied. Reverting to Accra default coordinates.');
        }
      );
    }
  }, []);

  // Interactive Translation dictionaries
  const t = (key: string) => {
    return i18nTranslations[key]?.[language] || i18nTranslations[key]?.['en'] || key;
  };

  // 10 Second Sudden Speed cancellation countdown
  const [speedCancelCountdown, setSpeedCancelCountdown] = useState<number | null>(null);

  // 3 Second manual activation pocket countdown
  const [pocketCountdown, setPocketCountdown] = useState<number | null>(null);
  const [pendingManualEmergency, setPendingManualEmergency] = useState<EmergencyType | null>(null);

  // Floating Action Button Long-Press Event Handlers
  const startHoldGeneralEmergency = (e: React.MouseEvent | React.TouchEvent) => {
    // Prevent default context menus or scrolling on mobile touch
    if (e.cancelable) {
      e.preventDefault();
    }
    
    if (holdTimeoutRef.current) return;
    
    // Reset progress tracking
    setHoldProgress(0.1); // Small starting state so visual feedback is immediate
    const startTime = Date.now();
    const duration = 2000; // 2 seconds

    addLog('info', 'Holding General SOS trigger... Keep holding for 2 seconds to activate!');

    holdIntervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min((elapsed / duration) * 105, 100);
      setHoldProgress(pct);
    }, 40);

    holdTimeoutRef.current = window.setTimeout(() => {
      // Trigger General Emergency
      executeManualEmergencyRoute(EmergencyType.GENERAL);
      addLog('alert', '⚡ RAPID ACTIVATION: Floating Action Button held for 2 seconds. Triggering GENERAL emergency route!');
      
      // Clear timers
      if (holdTimeoutRef.current) {
        clearTimeout(holdTimeoutRef.current);
        holdTimeoutRef.current = null;
      }
      if (holdIntervalRef.current) {
        clearInterval(holdIntervalRef.current);
        holdIntervalRef.current = null;
      }
      setHoldProgress(0);
    }, duration);
  };

  const cancelHoldGeneralEmergency = () => {
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    if (holdProgress > 0 && holdProgress < 100) {
      addLog('warning', 'General SOS activation cancelled: Button released too early.');
    }
    setHoldProgress(0);
  };

  useEffect(() => {
    return () => {
      if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    };
  }, []);

  // Covert Activation simulator
  const flagSimulateVolumeCovert = () => {
    addLog('alert', '⚡ COVERT HARDWARE TRIGGER MATCHED via volume listener! Silent priority execution initiated...');
    // Jump straight to assault state silently
    setSelectedEmergency(EmergencyType.ASSAULT);
    setCurrentScreen(ScreenType.EMERGENCY_SUB);
    
    // Scan Bluetooth & WiFi
    simulateRadioScanAndAlert(EmergencyType.ASSAULT);
  };

  // Speed crash simulation trigger
  const flagSimulateSpeedCrash = () => {
    addLog('warning', '⚠️ Sudden deceleration event (G-Force 4.1g) picked up by phone gyro-sensors.');
    setSpeedCancelCountdown(10);
  };

  // Countdown timers hook
  useEffect(() => {
    let cancelTimer: NodeJS.Timeout;
    if (speedCancelCountdown !== null) {
      if (speedCancelCountdown > 0) {
        cancelTimer = setTimeout(() => {
          setSpeedCancelCountdown(speedCancelCountdown - 1);
        }, 1000);
      } else {
        // Countdown finished, execute crash alert
        setSpeedCancelCountdown(null);
        addLog('alert', '🚨 SOS Cancel timeout reached. VIBRATING receiver, locking layout flags, and broadcasting emergency rescue...');
        setSelectedEmergency(EmergencyType.ROAD);
        setCurrentScreen(ScreenType.EMERGENCY_SUB);
      }
    }
    return () => clearTimeout(cancelTimer);
  }, [speedCancelCountdown]);

  // Pocket timer hook
  useEffect(() => {
    let pocketTimer: NodeJS.Timeout;
    if (pocketCountdown !== null) {
      if (pocketCountdown > 0) {
        pocketTimer = setTimeout(() => {
          setPocketCountdown(pocketCountdown - 1);
        }, 1000);
      } else {
        // Countdown finished, navigate
        const target = pendingManualEmergency;
        setPocketCountdown(null);
        setPendingManualEmergency(null);
        if (target) {
          setSelectedEmergency(target);
          if (target === EmergencyType.RED_ALERT || target === EmergencyType.ANXIOUS_TRIPS) {
            setCurrentScreen(ScreenType.RED_ALERT_SUB);
          } else {
            setCurrentScreen(ScreenType.EMERGENCY_SUB);
            if (target === EmergencyType.ASSAULT || target === EmergencyType.INTRUDER) {
              simulateRadioScanAndAlert(target);
            }
          }
        }
      }
    }
    return () => clearTimeout(pocketTimer);
  }, [pocketCountdown]);

  // Low battery observer trigger < 15%
  useEffect(() => {
    if (batteryPower < 15) {
      if (!hasNotifiedLowBattery) {
        setHasNotifiedLowBattery(true);
        addLog('alert', `🔋 LOW BATTERY ALARM: Device power is at ${batteryPower}% (Below 15% Safe Threshold!)`);
        addLog('info', `[Low Battery Service] Dispatching automatic location coordinates to registered guardians: ${settings.userEmail} & ${settings.userWhatsApp}`);
        
        // Send a simulated automatic transmission to each contact
        contacts.forEach(contact => {
          addLog('success', `[Autosend SMS] Transmitted auto coordinates to ${contact.name} (${contact.phone}): "NanaSOS_LOW_BATTERY_ALERT_AT_${gps.lat.toFixed(4)}_${gps.lng.toFixed(4)}_POWER:${batteryPower}%"`);
        });

        // Trigger visual state in the phone as a general emergency page override
        setSelectedEmergency(EmergencyType.GENERAL);
        setCurrentScreen(ScreenType.EMERGENCY_SUB);
        addLog('alert', `⚡ AUTOSIGNAL SOS: Emergency console route active due to critical battery levels!`);
      }
    } else {
      // Reset so that if charged or set back above 15%, it can re-trigger on next drop
      if (hasNotifiedLowBattery) {
        setHasNotifiedLowBattery(false);
        addLog('info', `[Low Battery Service] Power level restored to ${batteryPower}%. Safe standby operational.`);
      }
    }
  }, [batteryPower, contacts, gps, hasNotifiedLowBattery, settings]);

  // WiFi & Bluetooth Programmatic Radio Scanning Simulator
  const simulateRadioScanAndAlert = (emergencyType: EmergencyType) => {
    addLog('info', `[Radio Link] Enabling WiFi and Bluetooth radio adapters programmatically...`);
    addLog('warning', `[Wlan Scanner] Scanning nearby frequencies...`);
    
    // Delay findings slightly to feel authentic
    setTimeout(() => {
      const wlans = [
        `iPad Pro (MAC: 3F:A1:CB:F2:70:E1, Sig: -68dBm)`,
        `HP EliteBook (MAC: CC:EA:99:FF:02:11, Sig: -81dBm)`,
        `Samsung S24 (MAC: DA:44:E2:B0:C1:22, Sig: -45dBm)`
      ];
      const bles = [
        `Fitbit Sense (MAC: AA:BB:C1:0A:41:F5, RSSI: -74)`,
        `AirPods Pro 2 (MAC: DE:95:63:F1:C0:0a, RSSI: -52)`
      ];
      
      addLog('success', `[Wlan Scanner] Found Wlans: ${wlans.join(' | ')}`);
      addLog('success', `[Bluetooth Low Energy] Found Beacons: ${bles.join(' | ')}`);
      addLog('info', `[Transmitter] Formulated WiFi/Bluetooth diagnostics array to respondents.`);
    }, 1500);
  };

  // Trigger from simulator facial matches
  const handleSimulateFaceThreat = () => {
    if (!monitorIntrusions) return;
    addLog('alert', '👤 face_detection_camera matched: Hostile expression / Unknown threat face detected!');
    setSelectedEmergency(EmergencyType.INTRUDER);
    setCurrentScreen(ScreenType.EMERGENCY_SUB);
    simulateRadioScanAndAlert(EmergencyType.INTRUDER);
  };

  // Incoming SMS simulation flow
  const handleSimulateIncomingSOS = (type: 'sms' | 'whatsapp' | 'email', payload: string, senderPhone: string) => {
    addLog('info', `Received background message starting with NanaSOS from ${senderPhone}`);
    
    // Sounds warning beep
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, audioCtx.currentTime);
      osc.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.55);
    } catch (e) {}

    // Check storage folders
    const internalFree = Math.floor(Math.random() * 50) + 12; // e.g. 12-62 GB
    const externalFree = Math.floor(Math.random() * 80) + 5;  // e.g. 5-85 GB
    const targetDrive = internalFree > externalFree ? 'Internal Drive' : 'SD Card';
    
    addLog('warning', `[Memory Check] Calculated remaining bytes. [Internal: ${internalFree}GB] [SD Card: ${externalFree}GB]. Selecting target: ${targetDrive}`);

    // Form folder
    const timestampStr = new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '').replace(/:/g, '-');
    const folderName = `NanaSOS_${timestampStr}`;
    
    const newFolder: FileItem = {
      id: Math.random().toString(),
      name: folderName,
      type: 'folder',
      path: `/assets/nanasos/${folderName}`,
      children: [
        { id: Math.random().toString(), name: `alert_log_${type}.txt`, type: 'file', path: `/assets/nanasos/${folderName}/alert_log.txt`, size: '1 KB' },
        { id: Math.random().toString(), name: `captured_scene_01.jpg`, type: 'file', path: `/assets/nanasos/${folderName}/frame.jpg`, size: '120 KB' },
        { id: Math.random().toString(), name: `audio_stream_record.wav`, type: 'file', path: `/assets/nanasos/${folderName}/voice.wav`, size: '840 KB' }
      ]
    };

    setFolders((prev) => [...prev, newFolder]);
    
    // Add sender info
    const isAlreadyPresent = sosSenders.some(s => s.phone === senderPhone);
    if (!isAlreadyPresent) {
      setSosSenders((prev) => [
        {
          name: senderPhone === '+155502441' ? 'Dr Evelyn Arthur (External)' : 'Incoming Emergency',
          phone: senderPhone,
          deviceId: 'DEV-' + Math.floor(100 + Math.random() * 900),
          lastMessage: payload,
          gps: { lat: gps.lat + (Math.random() - 0.5) * 0.05, lng: gps.lng + (Math.random() - 0.5) * 0.05 }
        },
        ...prev
      ]);
    }

    addLog('success', `Created save node: "${folderName}" inside ${targetDrive}. All streaming frames unbatched successfully.`);
    
    // Auto launch sub-page
    setCurrentScreen(ScreenType.RECEIVE_EMERGENCIES);
  };

  const executeManualEmergencyRoute = (type: EmergencyType | 'RECEIVE_EMERGENCIES') => {
    if (type === 'RECEIVE_EMERGENCIES') {
      if (!settings.receiveEmergencies) {
        addLog('warning', 'Receive Emergencies checkbox is unchecked. Access to this page is restricted.');
        return;
      }
      setCurrentScreen(ScreenType.RECEIVE_EMERGENCIES);
      return;
    }

    // Checking if WhatsApp is required for enhanced performance
    if (!hasWhatsAppInstalled) {
      addLog('warning', '⚠️ Enhanced alert performance restricted: WhatsApp is not installed on this smartphone.');
    }

    setPendingManualEmergency(type);
    setPocketCountdown(3); 
    addLog('info', `Configuring Manual Activation. 3 seconds to pocket the handset...`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans overflow-x-hidden antialiased">
      
      {/* Dynamic Splash Screen for prior version uninstallation check */}
      {!hasCompletedPrevCheck && (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-red-800 rounded-2xl max-w-lg w-full p-6 text-center space-y-6 shadow-2xl animate-[fadeIn_0.3s_ease-out]">
            <div className="w-16 h-16 bg-red-700/10 border-2 border-red-600 rounded-full flex items-center justify-center mx-auto text-red-500 animate-pulse">
              <Smartphone className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-black uppercase text-red-500 tracking-tighter font-display">Installation Safety Check</h2>
              <p className="text-xs text-slate-400">
                The high density surveillance system is verifying storage paths and checking if a conflicting previous instance of Nana SOS suite or similar triggers are already deployed.
              </p>
            </div>

            <div className="bg-slate-950 p-4 border border-red-500/30 rounded-xl space-y-2 text-left">
              <div className="text-xs font-black text-red-500 flex items-center gap-1.5 leading-none font-display">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block animate-ping" />
                <span>CONFLICT DETECTED</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-normal font-mono">
                A conflicting installation (<code>Package: org.nanasos.prev_v3.9</code>) resides in memory. Deleting legacy cache registers is recommended before deploying the v4.4 build.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setHasCompletedPrevCheck(true);
                  addLog('success', 'Old installation package removed successfully.');
                }}
                className="flex-1 bg-red-700 hover:bg-red-600 border-b-4 border-red-900 text-white font-black text-xs py-3.5 px-4 rounded-xl transition duration-75 active:translate-y-0.5 select-none uppercase tracking-wider font-display"
              >
                Uninstall Previous & Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic First Installation Variables Guide wizard */}
      {hasCompletedPrevCheck && !hasCompletedWizard && (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-red-800 rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="bg-red-600 text-white rounded-lg w-6 h-6 flex items-center justify-center font-black text-xs font-display">1</span>
                <h2 className="text-sm font-black uppercase tracking-wider text-red-500 font-display">Provisioning Wizard</h2>
              </div>
              <span className="text-[10px] font-mono text-slate-500">Device ID: <b className="text-white bg-slate-950 p-1 rounded font-bold font-mono">{deviceId}</b></span>
            </div>

            <p className="text-xs text-slate-400 leading-normal">
              To configure emergency protocols, set your default broadcast variables below. This step persists setup to memory.
            </p>

            <div className="space-y-4 text-xs">
              {/* User WhatsApp & Email info */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-bold">Your Email Address</label>
                  <input
                    type="email"
                    value={settings.userEmail}
                    onChange={(e) => setSettings({ ...settings, userEmail: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono focus:border-red-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-bold">Your WhatsApp Number</label>
                  <input
                    type="text"
                    value={settings.userWhatsApp}
                    onChange={(e) => setSettings({ ...settings, userWhatsApp: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono focus:border-red-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Intervals */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-bold">Camera Snap Frequency (secs)</label>
                  <input
                    type="number"
                    value={settings.pictureInterval}
                    onChange={(e) => setSettings({ ...settings, pictureInterval: parseInt(e.target.value) || 5 })}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono focus:border-red-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-bold">Audio Segment Block (secs)</label>
                  <span className="w-full bg-slate-950/40 border border-slate-800 rounded p-2 text-slate-500 block font-mono">
                    {settings.pictureInterval * 2}s (Dual Interval)
                  </span>
                </div>
              </div>

              {/* Default Assualt Preset Override */}
              <div>
                <label className="text-slate-400 block mb-1 font-bold">Predefined Assault text message</label>
                <span className="font-mono text-zinc-500 mb-1 block text-[10px]">Title constant label "NanaSOS" prepended on transmit</span>
                <input
                  type="text"
                  value={settings.predefinedMessages.assault}
                  onChange={(e) => setSettings({
                    ...settings,
                    predefinedMessages: { ...settings.predefinedMessages, assault: e.target.value }
                  })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono focus:border-red-600 focus:outline-none"
                />
              </div>
              
              {/* Quick alert about WhatsApp installation */}
              {!hasWhatsAppInstalled && (
                <div className="bg-red-950/40 border border-red-500/30 p-2 rounded-lg text-[10px] text-red-500 flex items-center gap-1.5 font-mono">
                  <AlertTriangle className="w-4 h-4 text-red-550 animate-pulse" />
                  <span>Notice: WhatsApp is marked as uninstalled. Enhanced performance might be restricted.</span>
                </div>
              )}
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  setHasCompletedWizard(true);
                  addLog('success', `Provisioned initial global constants. Device ID locked: ${deviceId}`);
                }}
                className="w-full bg-red-700 hover:bg-red-600 border-b-4 border-red-900 text-white font-black text-xs py-3 rounded-xl transition duration-75 active:translate-y-0.5 shadow-lg select-none uppercase tracking-wider font-display"
              >
                Complete Provisioning Pack & Boots Suite
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Suite Panel after Setup is complete */}
      {hasCompletedPrevCheck && hasCompletedWizard && (
        <div className="flex-1 flex flex-col overflow-hidden">
          
          {/* Action Bar Header */}
          <header className="h-16 bg-red-700 flex items-center justify-between px-6 shadow-lg border-b border-red-800 shrink-0 select-none">
            <div className="flex items-center space-x-4">
              <div className="bg-white p-2 rounded-lg">
                <ShieldAlert className="w-6 h-6 text-red-700 stroke-[2.5]" />
              </div>
              <h1 className="text-2xl font-black tracking-tighter uppercase font-display text-white">Nana_SOS</h1>
            </div>
            <div className="flex items-center space-x-6">
              <div className="hidden md:flex flex-col items-end mr-4 border-r border-red-500 pr-4 font-mono">
                <span className="text-[10px] uppercase opacity-80 font-black">Device ID</span>
                <span className="font-mono text-sm font-bold">{deviceId}</span>
              </div>
              <button
                onClick={() => {
                  addLog('info', 'Opened support info.');
                  alert(`NANA SOS CONSOLE PANEL\n\nActive Model: ${deviceMode}\nSIM Number: ${simNumber}\nBattery: ${batteryPower}%\nEmail: ${settings.userEmail}`);
                }}
                className="hover:bg-red-800 p-2 rounded-full transition-colors text-white"
                title="System Info"
              >
                <Info className="w-6 h-6" />
              </button>
              <button
                onClick={() => {
                  setCurrentScreen(ScreenType.SETTINGS);
                  addLog('info', 'Fired setup protocol screen via global action bar.');
                }}
                className="hover:bg-red-800 p-2 rounded-full transition-colors text-white"
                title="Protocol Setup"
              >
                <Settings className="w-6 h-6" />
              </button>
            </div>
          </header>

          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
            {/* Sidebar Controls */}
            <aside className="w-full lg:w-64 bg-slate-900 border-r border-slate-800 p-4 flex flex-col shrink-0 overflow-y-auto space-y-6">
              <div>
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3 font-display">Surveillance</h3>
                <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-xs font-bold text-slate-300">Monitor Intrusions</span>
                  <button
                    onClick={() => {
                      const nextVal = !monitorIntrusions;
                      setMonitorIntrusions(nextVal);
                      addLog('info', `Surveillance altered to: ${nextVal ? 'ENGAGED. Facial camera active.' : 'STANDBY'}`);
                    }}
                    className={`w-12 h-6 rounded-full relative flex items-center px-1 transition-all ${monitorIntrusions ? 'bg-red-650' : 'bg-slate-800'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full shadow transition-all ${monitorIntrusions ? 'translate-x-6' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest font-display">Quick Setup</h3>
                <button
                  onClick={() => {
                    addLog('info', 'Cloud console setup parameters triggered.');
                    alert('Google Maps Setup Guide:\n\n1. Sign in to https://console.cloud.google.com\n2. Create a new project.\n3. Enable "Maps JavaScript API" and "Directions API".\n4. Generate API secrets.');
                  }}
                  className="w-full flex items-center space-x-3 bg-slate-950 hover:bg-slate-850 p-3 rounded-xl border border-slate-800 text-left transition-all active:scale-95"
                >
                  <div className="p-2 bg-blue-900/40 rounded-lg text-blue-300 border border-blue-500/20">
                    <Navigation className="w-4 h-4 text-blue-400" />
                  </div>
                  <div>
                    <span className="text-xs font-black block text-slate-200">Google Map Setup</span>
                    <span className="text-[10px] text-slate-500 block font-bold">Directions Info Console</span>
                  </div>
                </button>
                
                <div className="p-3 bg-slate-950/60 rounded-xl border border-dashed border-slate-800 text-[10px] font-mono text-slate-400 space-y-1">
                  <p className="flex justify-between">
                    <span className="text-slate-500 font-bold">WhatsApp Link:</span>
                    <span className={hasWhatsAppInstalled ? "text-green-400 font-bold" : "text-amber-500 font-bold"}>
                      {hasWhatsAppInstalled ? "Active" : "Conflicted"}
                    </span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-slate-500 font-bold">Camera Scan Interval:</span>
                    <span className="text-slate-300 font-bold">{settings.pictureInterval}s</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-slate-500 font-bold">Audio Segment Block:</span>
                    <span className="text-slate-300 font-bold">{settings.pictureInterval * 2}s</span>
                  </p>
                </div>
              </div>

              <div className="pt-2 mt-auto">
                <div className="bg-red-950/20 border border-red-900/50 p-3 rounded-xl">
                  <div className="flex items-center space-x-2 text-red-500 mb-1">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                    <span className="text-[10px] font-black uppercase tracking-wider">System Armed & Live</span>
                  </div>
                  <p className="text-[9px] text-slate-400 font-bold">Dual volume covert hardware key triggers enabled</p>
                </div>
              </div>
            </aside>

            {/* Content main workspace (incorporating original columns) */}
            <main className="flex-1 p-4 lg:p-6 bg-slate-950 overflow-y-auto grid grid-cols-1 xl:grid-cols-12 gap-6 min-h-0">
              
              {/* LEFT Workspace part (Phone emulator inside) */}
              <div className="xl:col-span-7 flex flex-col items-center">
                
                {/* Upper select rails for platform selection: iOS/Android/Windows representation */}
                <div className="flex gap-2 mb-3 bg-slate-900 p-1 border border-slate-800 rounded-xl shadow-lg">
                  {(['ANDROID', 'WINDOWS', 'WEB'] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => {
                        setDeviceMode(deviceMode === mode ? deviceMode : (mode as DeviceMode));
                        addLog('info', `Switched layout representation to: ${mode} framework emulator.`);
                      }}
                      className={`text-[10px] font-extrabold px-3.5 py-1.5 rounded-lg transition-all capitalize font-display ${
                        deviceMode === mode
                          ? 'bg-red-700 text-white shadow-md font-black'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {mode} Model
                    </button>
                  ))}
                </div>

                {/* Quick Upgrade Alert Banner if available */}
                {isUpgradeAvailable && (
                  <div className="w-full bg-slate-900 border border-red-500/30 rounded-xl p-2.5 mb-4 flex justify-between items-center text-[11px] animate-[fadeIn_0.5s_ease-out]">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                      <span className="text-slate-300 font-medium"><b>Upgrade Available:</b> Nana_SOS stability upgrade supports satellite maps.</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setIsUpgradeAvailable(false);
                          addLog('success', 'Installed upgrade OTA patch version v4.5!');
                        }}
                        className="bg-red-700 hover:bg-red-600 border-b-2 border-red-900 text-white font-black px-2.5 py-1 rounded text-[9px] uppercase tracking-wider font-display shrink-0"
                      >
                        Upgrade Now
                      </button>
                      <button onClick={() => setIsUpgradeAvailable(false)} className="text-slate-500 text-[10px] px-1 hover:text-slate-300">
                        ✕
                      </button>
                    </div>
                  </div>
                )}

                {/* Actual Interactive Smartphone Device Chassis casing */}
                <div className={`relative border border-slate-800 overflow-hidden bg-slate-950 w-full rounded-[40px] shadow-2xl select-none ${
                  deviceMode === DeviceMode.WINDOWS
                    ? 'aspect-[13/9] max-w-4xl border-[16px] border-slate-800 rounded-[24px]'
                    : 'max-w-[420px] aspect-[9/19] border-[14px] border-slate-875 rounded-[46px]'
                }`}>
                  
                  {/* Smartphone Front Speaker Ear Piece and Camera notch */}
                  {deviceMode !== DeviceMode.WINDOWS && (
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-40 h-6 bg-slate-875 rounded-b-[20px] z-50 flex items-center justify-center gap-2">
                      <div className="w-12 h-1 bg-slate-700/50 rounded-full" />
                      <div className="w-2 h-2 bg-slate-800 rounded-full border border-slate-700/40" />
                    </div>
                  )}

                  {/* Covert Volume Click simulation on the shell margins */}
                  {deviceMode !== DeviceMode.WINDOWS && (
                    <div className="absolute -left-[14px] top-28 flex flex-col gap-2 z-40">
                      <button
                        onClick={flagSimulateVolumeCovert}
                        className="w-[3px] h-12 bg-slate-700/90 hover:bg-red-500 rounded-r-md cursor-pointer border border-slate-850/50"
                        title="Simulate volume key press (Covert launch)"
                      />
                      <button
                        onClick={flagSimulateVolumeCovert}
                        className="w-[3px] h-12 bg-slate-700/90 hover:bg-red-500 rounded-r-md cursor-pointer border border-slate-850/50"
                        title="Simulate volume key press (Covert launch)"
                      />
                    </div>
                  )}

                  {/* 10 Second Crash Cancellation trigger overlay */}
                  {speedCancelCountdown !== null && (
                    <div className="absolute inset-0 bg-slate-950/95 backdrop-blur z-50 flex flex-col items-center justify-center p-6 text-center">
                      <AlertTriangle className="w-12 h-12 text-rose-500 animate-bounce mb-3" />
                      <h3 className="text-base font-black text-white uppercase tracking-wider font-display">Speed anomaly detected!</h3>
                      <p className="text-xs text-rose-400 font-mono mt-1 font-bold">Ringing sound set to VIBRATED. Emergency priority override incoming.</p>
                      
                      <div className="text-3xl font-black text-rose-500 my-4 animate-ping font-mono">{speedCancelCountdown}s</div>
                      
                      <button
                        onClick={() => {
                          setSpeedCancelCountdown(null);
                          addLog('info', 'User aborted sudden speed change countdown timer.');
                        }}
                        className="bg-red-700 hover:bg-red-600 border-b-4 border-red-900 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl block shadow-lg uppercase font-display"
                      >
                        False Alarm - Cancel SOS
                      </button>
                    </div>
                  )}

                  {/* 3 Second pocket phone trigger countdown */}
                  {pocketCountdown !== null && (
                    <div className="absolute inset-0 bg-red-950/98 backdrop-blur z-50 flex flex-col items-center justify-center p-6 text-center animate-[zoomIn_0.2s_ease-out]">
                      <SmartphoneNfc className="w-12 h-12 text-red-500 animate-bounce mb-3" />
                      <h3 className="text-sm font-black text-white uppercase leading-none font-display">Pocket Handset NOW!</h3>
                      <p className="text-[10px] text-slate-300 mt-1.5 max-w-xs leading-relaxed">
                        Giving 3 seconds countdown to pocket the mobile phone. Preparing secure sensor arrays.
                      </p>
                      <div className="text-4xl font-black text-red-500 my-5 font-mono animate-ping">{pocketCountdown}</div>
                      <button
                        onClick={() => {
                          setPocketCountdown(null);
                          setPendingManualEmergency(null);
                          addLog('info', 'User cancelled pocket trigger countdown.');
                        }}
                        className="bg-slate-850 hover:bg-slate-800 text-slate-400 font-bold text-[10px] py-1.5 px-4 rounded border border-slate-750 font-mono uppercase"
                      >
                        Abort
                      </button>
                    </div>
                  )}

              {/* The Phone Glass Screen Panel View */}
              <div className="h-full w-full bg-slate-900 text-slate-100 flex flex-col pt-5">
                
                {/* Language Selector Header Block on Device Screen */}
                <div className="bg-slate-950 px-4 py-1.5 flex items-center justify-between border-b border-slate-850">
                  <div className="flex items-center gap-1">
                    <Languages className="w-3.5 h-3.5 text-amber-500" />
                    <select
                      value={language}
                      onChange={(e) => {
                        setLanguage(e.target.value);
                        addLog('info', `Dynamic screen dictionary re-mapped to: ${languagesList.find(l=>l.code===e.target.value)?.name}`);
                      }}
                      className="bg-transparent text-[11px] font-black text-slate-300 focus:outline-none cursor-pointer"
                    >
                      {languagesList.map((l) => (
                        <option className="bg-slate-950 text-white" key={l.code} value={l.code}>
                          {l.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-slate-900 border border-slate-850 px-1.5 py-0.5 rounded">Nana SOS v4.4</span>
                </div>

                {/* EMULATOR SCREEN INNER CONTENT */}
                <div className="flex-1 overflow-y-auto min-h-0">
                  
                  {currentScreen === ScreenType.HOME && (
                    <div className="flex flex-col h-full bg-slate-900 p-4 relative">
                      
                      {/* Topic Header bar */}
                      <div className="flex justify-between items-center bg-slate-950 px-4 py-3 rounded-xl border border-slate-850 shadow-md mb-4 shrink-0">
                        <h1 className="text-xs font-black uppercase text-amber-500 tracking-widest">{t('homeTopic')}</h1>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              addLog('info', 'Opened home guide: Nana SOS protocol manuals.');
                              alert('NANA SOS PROTOCOLS:\n\n1. Assault / Intruder: Activates Wi-Fi Wifi & Ble passive trackers to scan local mac IDs + double interval audio streams to contacts list.\n\n2. Timed Red Alert: Double action safe-word input with prompt beeps.\n\n3. Memory: Scans system memory, creates organized unbatched directories for SMS matches.');
                            }}
                            className="bg-slate-850 p-1 rounded-md text-slate-400 hover:text-white border border-slate-800"
                            title="Documentation Guide"
                          >
                            <HelpIcon className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setCurrentScreen(ScreenType.SETTINGS)}
                            className="bg-slate-850 p-1 rounded-md text-slate-400 hover:text-white border border-slate-800"
                            title="General Configurations"
                          >
                            <Settings className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Miniature SOS Status Widget Component */}
                      <div className={`p-3 rounded-xl border mb-4 shadow transition-all duration-300 shrink-0 ${
                        selectedEmergency 
                          ? 'bg-red-950/20 border-red-500/45 animate-pulse' 
                          : 'bg-slate-950/30 border-slate-850'
                      }`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {selectedEmergency ? (
                              <div className="relative flex h-2.5 w-2.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                              </div>
                            ) : (
                              <div className="relative flex h-2.5 w-2.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                              </div>
                            )}
                            <div className="flex flex-col">
                              <span className="text-[8px] font-mono tracking-widest text-slate-500 uppercase leading-none">SYSTEM SOS STATE</span>
                              <span className={`text-[11px] font-black uppercase tracking-wider ${
                                selectedEmergency ? 'text-red-400' : 'text-emerald-400'
                              }`}>
                                {selectedEmergency ? `DISTRESS: ${selectedEmergency}` : 'SAFE & SECURE'}
                              </span>
                            </div>
                          </div>
                          {selectedEmergency ? (
                            <button
                              onClick={() => {
                                setSelectedEmergency(null);
                                addLog('info', 'Secure stand down requested via home SOS widget.');
                              }}
                              className="text-[8px] font-black uppercase text-red-400 bg-red-950/80 hover:bg-red-900 border border-red-800/60 px-2 py-1 rounded transition-colors active:scale-95"
                            >
                              DISMISS SOS
                            </button>
                          ) : (
                            <span className="text-[8px] font-bold text-slate-400 px-1.5 py-0.5 rounded bg-slate-900 uppercase font-mono border border-slate-800">
                              Standby Nom
                            </span>
                          )}
                        </div>
                        <p className="text-[8.5px] text-zinc-500 leading-normal mt-2.5 font-sans">
                          {selectedEmergency 
                            ? 'Emergency protocols are actively running. Automated feeds are streaming telemetry, location coordinates, and audio streams to your registered guardians.'
                            : 'All system safety loops, crash-sensing monitors, and passive WiFi tracker modules are primed and in standby mode. Ready to secure.'
                          }
                        </p>
                      </div>

                      {/* Monitor Intrusion Face Toggle row */}
                      <div className="bg-slate-950/80 border border-slate-850 p-3 rounded-xl flex items-center justify-between mb-4 shadow shrink-0">
                        <div className="flex flex-col">
                          <span className="text-[11px] font-black uppercase text-slate-300">{t('monitorIntrusions')}</span>
                          <span className="text-[9px] text-slate-500 leading-none">Auto-fire Intruder on facial threat</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={monitorIntrusions}
                          onChange={(e) => {
                            setMonitorIntrusions(e.target.checked);
                            addLog('info', `Monitor Intrusions toggle: ${e.target.checked ? 'ENGAGED. Face camera is checking active patterns.' : 'STANDBY'}`);
                          }}
                          className="w-4 h-4 accent-amber-500 cursor-pointer"
                        />
                      </div>

                      {/* Sub-topic SOS Buttons layout */}
                      <div className="flex-1 overflow-y-auto pr-0.5 space-y-3 p-1">
                        {/* Core Instant Triggers */}
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            onClick={() => executeManualEmergencyRoute(EmergencyType.ASSAULT)}
                            className="bg-red-650 hover:bg-red-550 border-b-4 border-red-850 py-4 px-3 rounded-xl flex flex-col justify-center items-center text-center gap-1.5 transition-all shadow-md select-none active:scale-95 active:border-b text-white"
                          >
                            <span className="text-xl">🚨</span>
                            <span className="text-[10px] font-black uppercase leading-tight font-display tracking-tight text-white">{t('assaultEmergency')}</span>
                            <span className="text-[8px] uppercase font-bold text-red-300 opacity-80">High Priority</span>
                          </button>

                          <button
                            onClick={() => executeManualEmergencyRoute(EmergencyType.INTRUDER)}
                            className="bg-red-800 hover:bg-red-700 border-b-4 border-red-950 py-4 px-3 rounded-xl flex flex-col justify-center items-center text-center gap-1.5 transition-all shadow-md select-none active:scale-95 active:border-b text-white"
                          >
                            <span className="text-xl">👤</span>
                            <span className="text-[10px] font-black uppercase leading-tight font-display tracking-tight text-white">{t('intruderEmergency')}</span>
                            <span className="text-[8px] uppercase font-bold text-red-200 opacity-80">Face Cam Ready</span>
                          </button>
                        </div>

                        {/* Standard Dispatch Helpers Grid */}
                        <div className="grid grid-cols-2 gap-2.5">
                          {(['generalEmergency', 'medicalEmergency', 'roadEmergency', 'fireEmergency'] as const).map((key) => {
                            let type = EmergencyType.GENERAL;
                            let btnBg = 'bg-slate-800 hover:bg-slate-700 border-slate-900';
                            let icon = '⚠️';
                            let subtitle = 'Custom response';
                            
                            if (key === 'medicalEmergency') {
                              type = EmergencyType.MEDICAL;
                              btnBg = 'bg-blue-650 hover:bg-blue-550 border-blue-800';
                              icon = '🏥';
                              subtitle = 'Vitals auto-send';
                            }
                            if (key === 'roadEmergency') {
                              type = EmergencyType.ROAD;
                              btnBg = 'bg-yellow-600 hover:bg-yellow-500 border-yellow-800 text-slate-950';
                              icon = '🚗';
                              subtitle = 'Crash sensing on';
                            }
                            if (key === 'fireEmergency') {
                              type = EmergencyType.FIRE;
                              btnBg = 'bg-orange-650 hover:bg-orange-555 border-orange-800';
                              icon = '🔥';
                              subtitle = 'Dept. notifier';
                            }

                            return (
                              <button
                                key={key}
                                onClick={() => executeManualEmergencyRoute(type)}
                                className={`${btnBg} border-b-4 py-3 px-2 rounded-xl flex flex-col items-center justify-center text-center transition-all select-none col-span-1 active:scale-95 active:border-b`}
                              >
                                <span className="text-base mb-0.5">{icon}</span>
                                <span className="text-[10px] font-black uppercase leading-tight font-display">{t(key)}</span>
                                <span className="text-[7.5px] font-medium uppercase opacity-75 mt-0.5">{subtitle}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Timed and Watch systems */}
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            onClick={() => executeManualEmergencyRoute(EmergencyType.ANXIOUS_TRIPS)}
                            className="bg-purple-700 hover:bg-purple-650 border-b-4 border-purple-900 py-3 px-3 rounded-xl flex flex-col items-center justify-center text-center transition-all select-none active:scale-95 active:border-b text-white"
                          >
                            <span className="text-base mb-0.5">🚶</span>
                            <span className="text-[10px] font-black uppercase font-display tracking-tight text-white">{t('anxiousTrips')}</span>
                            <span className="text-[7.5px] uppercase font-bold text-purple-200">Interval Beep</span>
                          </button>

                          <button
                            onClick={() => executeManualEmergencyRoute(EmergencyType.RED_ALERT)}
                            className="bg-slate-950 hover:bg-red-950 border-2 border-red-600 py-3 px-3 rounded-xl flex flex-col items-center justify-center text-center transition-all select-none active:scale-95 text-white"
                          >
                            <span className="text-base mb-0.5">🛑</span>
                            <span className="text-[10px] font-black uppercase font-display tracking-tight text-red-500">{t('redAlert')}</span>
                            <span className="text-[7.5px] uppercase font-bold text-slate-400">Armed</span>
                          </button>
                        </div>

                        <button
                          onClick={() => executeManualEmergencyRoute('RECEIVE_EMERGENCIES')}
                          disabled={!settings.receiveEmergencies}
                          className={`w-full py-3.5 px-4 rounded-xl border-b-4 flex items-center justify-center gap-2 select-none active:scale-95 active:border-b transition-all ${
                            settings.receiveEmergencies
                              ? 'bg-emerald-700 border-emerald-900 text-white hover:bg-emerald-600 shadow'
                              : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                          }`}
                        >
                          <span className="text-lg">📥</span>
                          <div className="text-left font-display">
                            <span className="text-[10px] font-black uppercase block leading-none">{t('receiveEmergencies')}</span>
                            {settings.receiveEmergencies && <span className="text-[7.5px] text-emerald-200 uppercase font-black tracking-wider leading-none">Receiver active</span>}
                          </div>
                        </button>
                      </div>

                      {/* Bottom Fixed Status details */}
                      <div className="bg-slate-950 border border-slate-850 p-2 text-[9px] text-slate-500 flex flex-wrap gap-x-2 gap-y-1 items-center justify-between font-mono rounded-xl mt-4 shrink-0">
                        <div className="flex items-center gap-0.5 text-rose-400 font-bold">
                          <Navigation className="w-3 h-3 text-rose-500" />
                          <span>{gps.lat.toFixed(4)}°N, {gps.lng.toFixed(4)}°W</span>
                        </div>
                        <div className={`font-bold flex items-center gap-0.5 ${batteryPower < 15 ? 'text-red-500 animate-pulse' : 'text-slate-300'}`}>
                          <Battery className={`w-3 h-3 ${batteryPower < 15 ? 'text-red-550' : 'text-emerald-500'}`} />
                          <span>{batteryPower}% {batteryPower < 15 ? 'CRITICAL' : ''}</span>
                        </div>
                        <span className="text-zinc-500 font-bold select-all leading-none">{simNumber}</span>
                        <span className={`font-bold ${settings.receiveEmergencies ? 'text-emerald-500' : 'text-slate-600 line-through'}`}>
                          {t('receiveEmergencies')}
                        </span>
                        <span className="text-[9px] text-zinc-400 font-bold">{t('googleMap')}</span>
                        <span className="text-[8px] text-slate-600 font-bold break-all lowercase font-mono">{timeStr}</span>
                      </div>

                      {/* Floating General Action Button with Press animation & progress ring */}
                      <div className="absolute bottom-18 right-4 z-50 flex flex-col items-center">
                        <button
                          type="button"
                          onMouseDown={startHoldGeneralEmergency}
                          onMouseUp={cancelHoldGeneralEmergency}
                          onMouseLeave={cancelHoldGeneralEmergency}
                          onTouchStart={startHoldGeneralEmergency}
                          onTouchEnd={cancelHoldGeneralEmergency}
                          onTouchCancel={cancelHoldGeneralEmergency}
                          className="w-14 h-14 bg-red-650 hover:bg-red-550 hover:scale-105 active:scale-95 text-white rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(239,68,68,0.4)] hover:shadow-[0_0_20px_rgba(239,68,68,0.75)] cursor-pointer select-none border-2 border-red-500 transition-all relative"
                          title="Hold for 2s to activate General SOS"
                        >
                          <ShieldAlert className="w-7 h-7" />
                          
                          {/* Circle Progress Layer */}
                          {holdProgress > 0 && (
                            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none scale-110">
                              <circle
                                cx="28"
                                cy="28"
                                r="26"
                                stroke="rgba(239, 68, 68, 0.45)"
                                strokeWidth="3"
                                fill="transparent"
                                className="text-transparent"
                              />
                              <circle
                                cx="28"
                                cy="28"
                                r="26"
                                stroke="#f87171"
                                strokeWidth="3.5"
                                fill="transparent"
                                strokeDasharray={163.3}
                                strokeDashoffset={163.3 - (holdProgress / 100) * 163.3}
                                strokeLinecap="round"
                                className="transition-all duration-75"
                              />
                            </svg>
                          )}
                          
                          {/* Pulse background on hover or holding */}
                          {holdProgress > 0 && (
                            <span className="absolute inset-x-0 inset-y-0 rounded-full bg-red-500/10 animate-ping -z-10 pointer-events-none" />
                          )}
                        </button>
                        
                        <span className="text-[7.5px] uppercase font-bold text-red-400 bg-slate-950/90 border border-red-900/60 shadow px-1.5 py-0.5 rounded-full mt-1.5 tracking-wider select-none">
                          {holdProgress > 0 ? `HOLDING: ${Math.round(holdProgress)}%` : 'HOLD SOS 2S'}
                        </span>
                      </div>

                    </div>
                  )}

                  {/* General settings interface screen inside phone */}
                  {currentScreen === ScreenType.SETTINGS && (
                    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-4 relative">
                      
                      {/* Back row */}
                      <div className="flex justify-between items-center bg-slate-950 px-4 py-3 rounded-xl border border-slate-850 shadow mb-4">
                        <span className="text-xs font-black uppercase text-amber-500">NanaSOS Setup</span>
                        <button
                          onClick={() => setCurrentScreen(ScreenType.HOME)}
                          className="text-[10px] font-bold text-slate-400 hover:text-white"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto space-y-3.5 pr-0.5 pb-4 text-xs">
                        
                        {/* Fixed string labels */}
                        <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 flex justify-between items-center">
                          <span className="text-[10px] uppercase font-black text-slate-500">Constant identifier</span>
                          <span className="text-xs font-black text-amber-400 uppercase tracking-widest font-mono">NanaSOS</span>
                        </div>

                        {/* Receive emergency state checkbox */}
                        <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 flex justify-between items-center">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase text-slate-300">Receive Emergencies</span>
                            <span className="text-[8px] text-slate-500 leading-none mt-0.5">Allow system SMS backup parsing</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.receiveEmergencies}
                            onChange={(e) => {
                              setSettings({ ...settings, receiveEmergencies: e.target.checked });
                              addLog('info', `Config modified: Receive Emergencies checklist flag to: ${e.target.checked}`);
                            }}
                            className="w-4 h-4 accent-amber-500 cursor-pointer"
                          />
                        </div>

                        {/* Silent SMS Covert Mode toggle */}
                        <div className="bg-slate-950 p-3 rounded-xl border border-rose-950 flex justify-between items-center bg-red-950/10">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase text-red-400">Silent SMS Covert Mode</span>
                            <span className="text-[8px] text-zinc-500 leading-none mt-1">Bypass carrier standard outbox db to hide sent alert logs in message app history</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.silentSms}
                            onChange={(e) => {
                              setSettings({ ...settings, silentSms: e.target.checked });
                              addLog('alert', `🔓 COVER-OPS SECURITY: Silent SMS Covert Mode set to: ${e.target.checked ? 'ACTIVE (Omit copies from carrier native outbox history database)' : 'INACTIVE'}`);
                            }}
                            className="w-4 h-4 accent-red-500 cursor-pointer"
                          />
                        </div>

                        {/* Global device ID */}
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-black block text-slate-500">Global Device ID</label>
                          <input
                            type="text"
                            value={settings.deviceId}
                            disabled
                            className="bg-slate-950 border border-slate-800 rounded p-1.5 w-full text-slate-400 font-mono text-[10px] select-all cursor-not-allowed font-bold"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] uppercase font-black block text-slate-500">My Email</label>
                            <input
                              type="email"
                              value={settings.userEmail}
                              onChange={(e) => setSettings({ ...settings, userEmail: e.target.value })}
                              className="bg-slate-950 border border-slate-750 rounded p-1.5 w-full text-white font-mono text-[10px]"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-black block text-slate-500">My WA phone</label>
                            <input
                              type="text"
                              value={settings.userWhatsApp}
                              onChange={(e) => setSettings({ ...settings, userWhatsApp: e.target.value })}
                              className="bg-slate-950 border border-slate-755 rounded p-1.5 w-full text-white font-mono text-[10px]"
                            />
                          </div>
                        </div>

                        {/* Override predefined Messages */}
                        <div className="space-y-2 bg-slate-950/40 p-2.5 rounded-xl border border-slate-850 text-[10px]">
                          <span className="font-bold text-slate-400 uppercase tracking-widest text-[8px]">Respond Alert formulas</span>
                          
                          <div className="space-y-1.5">
                            <div>
                              <label className="block text-[#a7a7a7] mb-0.5">Predefined Assault MSG</label>
                              <input
                                type="text"
                                value={settings.predefinedMessages.assault}
                                onChange={(e) => setSettings({
                                  ...settings,
                                  predefinedMessages: { ...settings.predefinedMessages, assault: e.target.value }
                                })}
                                className="w-full bg-slate-950 border border-slate-800 rounded p-1 text-white font-mono"
                              />
                            </div>
                            <div>
                              <label className="block text-[#a7a7a7] mb-0.5">Predefined Intruder MSG</label>
                              <input
                                type="text"
                                value={settings.predefinedMessages.intruder}
                                onChange={(e) => setSettings({
                                  ...settings,
                                  predefinedMessages: { ...settings.predefinedMessages, intruder: e.target.value }
                                })}
                                className="w-full bg-slate-950 border border-slate-800 rounded p-1 text-white font-mono"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Google map setup button */}
                        <button
                          onClick={() => {
                            addLog('info', 'Opening Cloud Console Google Maps project setup guides...');
                            alert('Google Maps Setup Guide:\n\n1. Sign in to https://console.cloud.google.com\n2. Create a new project named "NanaSOS".\n3. Navigate to APIs & Services -> Library.\n4. Enable "Maps JavaScript API" and "Directions API".\n5. Open Credentials, click "Create credentials" -> "API Key"');
                          }}
                          className="w-full bg-slate-950 hover:bg-black border border-slate-800 tracking-wider font-extrabold uppercase py-2 px-3 rounded-lg text-rose-400 flex items-center justify-center gap-1 text-[11px] select-none active:scale-95"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{t('setupGoogleMaps')}</span>
                        </button>

                      </div>

                      <button
                        onClick={() => setCurrentScreen(ScreenType.HOME)}
                        className="w-full mt-auto bg-amber-550 hover:bg-amber-600 font-extrabold text-slate-950 text-xs py-3 rounded-xl block select-none"
                      >
                        Save Configuration
                      </button>
                    </div>
                  )}

                  {/* Dynamic sub-page for standard emergencies */}
                  {currentScreen === ScreenType.EMERGENCY_SUB && selectedEmergency && (
                    <EmergencySubPage
                      type={selectedEmergency}
                      title={
                        selectedEmergency === EmergencyType.GENERAL ? t('generalEmergency') :
                        selectedEmergency === EmergencyType.MEDICAL ? t('medicalEmergency') :
                        selectedEmergency === EmergencyType.ROAD ? t('roadEmergency') :
                        selectedEmergency === EmergencyType.FIRE ? t('fireEmergency') :
                        selectedEmergency === EmergencyType.ASSAULT ? t('assaultEmergency') :
                        t('intruderEmergency')
                      }
                      gps={gps}
                      batteryPower={batteryPower}
                      simNumber={simNumber}
                      dateTime={timeStr}
                      receiveEmergencies={settings.receiveEmergencies}
                      globalSettings={settings}
                      onBack={() => {
                        setCurrentScreen(ScreenType.HOME);
                        addLog('info', 'Minimized alert console. Emergency remaining active in background.');
                      }}
                      onClose={() => {
                        addLog('info', 'Secure stand down on closed layout package.');
                        setCurrentScreen(ScreenType.HOME);
                        setSelectedEmergency(null);
                      }}
                      addLog={addLog}
                      lang={language}
                      t={t}
                    />
                  )}

                  {/* Dynamic sub-page for timed alerts (Red alarm & anxious trips) */}
                  {currentScreen === ScreenType.RED_ALERT_SUB && selectedEmergency && (
                    <RedAlertSubPage
                      type={selectedEmergency}
                      gps={gps}
                      batteryPower={batteryPower}
                      simNumber={simNumber}
                      dateTime={timeStr}
                      receiveEmergencies={settings.receiveEmergencies}
                      globalSettings={settings}
                      onBack={() => {
                        setCurrentScreen(ScreenType.HOME);
                        addLog('info', 'Minimized red alert console. Watch state remains active in background.');
                      }}
                      onClose={() => {
                        setCurrentScreen(ScreenType.HOME);
                        setSelectedEmergency(null);
                      }}
                      addLog={addLog}
                      lang={language}
                      t={t}
                    />
                  )}

                  {/* Dynamic Receive SOS messages sub-page */}
                  {currentScreen === ScreenType.RECEIVE_EMERGENCIES && (
                    <ReceiveEmergenciesSubPage
                      gps={gps}
                      folders={folders}
                      sosSenders={sosSenders}
                      onBack={() => setCurrentScreen(ScreenType.HOME)}
                      onClose={() => setCurrentScreen(ScreenType.HOME)}
                      addLog={addLog}
                      lang={language}
                      t={t}
                    />
                  )}

                </div>

                {/* Smartphone Casing Home Swipe bar */}
                {deviceMode !== DeviceMode.WINDOWS && (
                  <div className="h-4 bg-slate-950 w-full flex items-center justify-center py-2 relative shrink-0">
                    <button
                      onClick={() => {
                        setCurrentScreen(ScreenType.HOME);
                        setSelectedEmergency(null);
                        addLog('info', 'Fired home swipe. Cleared route states.');
                      }}
                      className="w-24 h-1.5 bg-slate-700/60 rounded-full hover:bg-slate-400 cursor-pointer active:scale-95"
                    />
                  </div>
                )}

              </div>
            </div>

          </div>

          {/* RIGHT: Complete Hardware Console Controls and outputs log stream (5 Columns) */}
          <div className="lg:col-span-5 h-[620px] lg:h-[720px] flex flex-col justify-between">
            <DeveloperConsole
              logs={logs}
              onClearLogs={() => setLogs([])}
              onSimulateSpeedChange={flagSimulateSpeedCrash}
              onSimulateVolumeTrigger={flagSimulateVolumeCovert}
              onSimulateIncomingSOS={handleSimulateIncomingSOS}
              onSimulateFaceThreat={handleSimulateFaceThreat}
              monitorIntrusions={monitorIntrusions}
              hasWhatsAppInstalled={hasWhatsAppInstalled}
              onToggleWhatsApp={() => {
                setHasWhatsAppInstalled(!hasWhatsAppInstalled);
                addLog('info', `Simulated WhatsApp install status changed to: ${!hasWhatsAppInstalled ? 'INSTALLED' : 'UNINSTALLED'}`);
              }}
              batteryPower={batteryPower}
              onBatteryPowerChange={setBatteryPower}
            />
          </div>

        </main>
      </div>
    </div>
  )}

</div>
  );
}
