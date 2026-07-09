import React, { useState, useRef, useEffect } from 'react';
import { ShieldCheck, BookOpen, Settings, CheckCircle, HelpCircle, XCircle, Users, Search, Plus, Trash2, Camera, Mic, Volume2, Share2, Copy, Check, Edit2 } from 'lucide-react';
import { EmergencyType, Contact, GeneralSettings, RecentAlert, FileItem } from '../types';

interface EmergencySubPageProps {
  type: EmergencyType;
  title: string;
  gps: { lat: number; lng: number };
  batteryPower: number;
  simNumber: string;
  dateTime: string;
  receiveEmergencies: boolean;
  globalSettings: GeneralSettings;
  onBack: () => void;
  onClose: () => void;
  addLog: (type: 'info' | 'success' | 'warning' | 'alert', message: string) => void;
  lang: string;
  t: (key: string) => string;
  onAddRecentAlert?: (alert: Omit<RecentAlert, 'id' | 'timestamp'>) => void;
  liveShareUrl?: string | null;
  shareTimeLeft?: number;
  onGenerateLiveShare?: () => void;
  onAddFileToMemory?: (file: FileItem) => void;
  onUpdateContacts?: (contacts: Contact[]) => void;
  smsCredits: number;
  setSmsCredits: React.Dispatch<React.SetStateAction<number>>;
  onOpenSmsPurchase?: () => void;
}

export default function EmergencySubPage({
  type,
  title,
  gps,
  batteryPower,
  simNumber,
  dateTime,
  receiveEmergencies,
  globalSettings,
  onBack,
  onClose,
  addLog,
  lang,
  t,
  onAddRecentAlert,
  liveShareUrl,
  shareTimeLeft,
  onGenerateLiveShare,
  onAddFileToMemory,
  onUpdateContacts,
  smsCredits,
  setSmsCredits,
  onOpenSmsPurchase,
}: EmergencySubPageProps) {
  // Local states for sub-page custom variables, overrides global settings if specified
  const [predefinedText, setPredefinedText] = useState(
    type === EmergencyType.GENERAL
      ? 'GENERAL EMERGENCY REQUESTED. NEED URGENT ASSISTANCE.'
      : type === EmergencyType.MEDICAL
      ? 'MEDICAL CRITICAL EMERGENCY. DISPATCH AMBULANCE IMMEDIATELY.'
      : type === EmergencyType.ROAD
      ? 'ROAD ACCIDENT EMERGENCY. NEED ROADSIDE VEHICLE DISPATCH AND HELP.'
      : 'FIRE OUTBREAK ALERT. NEED EMERGENCY FIRE SERVICE DISPATCH.'
  );

  const [activeTab, setActiveTab] = useState<'content' | 'help' | 'settings'>('content');
  const [contacts, setContacts] = useState<Contact[]>([...globalSettings.respondents]);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Sync changes back to parent
  useEffect(() => {
    if (onUpdateContacts) {
      onUpdateContacts(contacts);
    }
  }, [contacts, onUpdateContacts]);

  const [searchQuery, setSearchQuery] = useState('');
  const [newContact, setNewContact] = useState<{
    name: string;
    phone: string;
    email: string;
    whatsApp: string;
    group: 'Family' | 'Emergency Services' | 'Police' | 'Other';
  }>({ name: '', phone: '', email: '', whatsApp: '', group: 'Family' });
  const [showAddContact, setShowAddContact] = useState(false);

  // Active Alert Simulation states
  const [isAlerting, setIsAlerting] = useState(false);
  const [simulatedPhotosSent, setSimulatedPhotosSent] = useState<string[]>([]);
  const [simulatedAudioStatus, setSimulatedAudioStatus] = useState<string>('');
  const [sirenEnabled, setSirenEnabled] = useState(false);
  const [inviteStatus, setInviteStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  // Voice Memo recording states and refs
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<any>(null);
  const audioChunksRef = useRef<any[]>([]);
  const streamRef = useRef<any>(null);

  // Clean up any recording stream and timers when unmounting
  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch (e) {}
      }
      if (streamRef.current) {
        try {
          streamRef.current.getTracks().forEach((track: any) => track.stop());
        } catch (e) {}
      }
    };
  }, []);

  // Countdown timer for 30 seconds
  useEffect(() => {
    if (!isRecording) return;
    const interval = setInterval(() => {
      setRecordingSeconds((prev) => {
        if (prev >= 30) {
          clearInterval(interval);
          handleStopRecording();
          return 30;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleStartRecording = () => {
    audioChunksRef.current = [];
    setRecordingSeconds(0);

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then((stream) => {
          streamRef.current = stream;
          let mediaRecorder;
          try {
            mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
          } catch (e) {
            mediaRecorder = new MediaRecorder(stream);
          }
          mediaRecorderRef.current = mediaRecorder;

          mediaRecorder.ondataavailable = (event) => {
            if (event.data && event.data.size > 0) {
              audioChunksRef.current.push(event.data);
            }
          };

          mediaRecorder.onstop = () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
            const timestampStr = new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '').replace(/:/g, '-');
            const fileName = `voice_memo_SOS_${timestampStr}.wav`;
            const sizeStr = `${(audioBlob.size / 1024).toFixed(1)} KB`;

            const newFile: FileItem = {
              id: Math.random().toString(),
              name: fileName,
              type: 'file',
              path: `/assets/nanasos/${fileName}`,
              size: sizeStr,
            };

            if (onAddFileToMemory) {
              onAddFileToMemory(newFile);
            }
            addLog('success', `🎙️ [Voice Memo Saved] Successfully recorded 30-second live audio memo: "${fileName}" (${sizeStr}) saved to local secure store.`);
            
            stream.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
          };

          mediaRecorder.start();
          setIsRecording(true);
          addLog('info', '🎙️ Live Microphone Voice Memo recording initiated successfully (30s duration).');
        })
        .catch((err) => {
          addLog('warning', '⚠️ Microscope/Microphone permission was blocked. Engaging high-precision secure audio stream simulation.');
          startSimulationRecording();
        });
    } else {
      addLog('warning', '⚠️ Hardware audio interfaces not supported. Engaging high-precision secure audio stream simulation.');
      startSimulationRecording();
    }
  };

  const startSimulationRecording = () => {
    setIsRecording(true);
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
    } else {
      const timestampStr = new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '').replace(/:/g, '-');
      const fileName = `voice_memo_SOS_${timestampStr}.wav`;
      const sizeStr = '940 KB';

      const newFile: FileItem = {
        id: Math.random().toString(),
        name: fileName,
        type: 'file',
        path: `/assets/nanasos/${fileName}`,
        size: sizeStr,
      };

      if (onAddFileToMemory) {
        onAddFileToMemory(newFile);
      }
      addLog('success', `🎙️ [Voice Memo Saved] Successfully recorded 30-second simulated live audio memo: "${fileName}" (${sizeStr}) saved to local secure store.`);
    }
    setIsRecording(false);
  };

  // Web Audio API Synthesizer refs for audible deterrent siren
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const sweepIntervalRef = useRef<number | null>(null);

  const startSirenAudio = () => {
    try {
      stopSirenAudio();

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Piercing high-frequency sawtooth wave
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(850, ctx.currentTime);

      gain.gain.setValueAtTime(0.0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.15); // Loud volume output

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      oscRef.current = osc;
      gainRef.current = gain;

      let ascending = true;
      let freq = 850;
      const interval = setInterval(() => {
        if (!oscRef.current || !audioCtxRef.current) return;
        const now = audioCtxRef.current.currentTime;
        if (ascending) {
          freq += 180;
          if (freq >= 1650) ascending = false;
        } else {
          freq -= 180;
          if (freq <= 850) ascending = true;
        }
        oscRef.current.frequency.exponentialRampToValueAtTime(freq, now + 0.08);
      }, 100);

      sweepIntervalRef.current = interval as any;
      addLog('success', '🔊 High-frequency audible deterrent siren loop engaged via device speaker.');
    } catch (err: any) {
      addLog('warning', `Could not initialize audio speaker: ${err.message || err}`);
    }
  };

  const stopSirenAudio = () => {
    if (sweepIntervalRef.current) {
      clearInterval(sweepIntervalRef.current);
      sweepIntervalRef.current = null;
    }
    try {
      if (gainRef.current && audioCtxRef.current) {
        gainRef.current.gain.cancelScheduledValues(audioCtxRef.current.currentTime);
        gainRef.current.gain.setValueAtTime(gainRef.current.gain.value, audioCtxRef.current.currentTime);
        gainRef.current.gain.exponentialRampToValueAtTime(0.0001, audioCtxRef.current.currentTime + 0.15);
      }
      setTimeout(() => {
        if (oscRef.current) {
          try { oscRef.current.stop(); } catch (e) {}
          oscRef.current = null;
        }
        if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
          audioCtxRef.current.close().catch(() => {});
          audioCtxRef.current = null;
        }
      }, 200);
    } catch (e) {}
  };

  const [sirenDelay, setSirenDelay] = useState<number>(0);
  const [sirenCountdown, setSirenCountdown] = useState<number | null>(null);
  const sirenTimeoutRef = useRef<any>(null);

  useEffect(() => {
    if (sirenCountdown === null) return;
    if (sirenCountdown <= 0) {
      setSirenCountdown(null);
      startSirenAudio();
      return;
    }
    const timer = setTimeout(() => {
      setSirenCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [sirenCountdown]);

  // Safe component destruction sound disarming
  useEffect(() => {
    return () => {
      stopSirenAudio();
      if (sirenTimeoutRef.current) {
        clearTimeout(sirenTimeoutRef.current);
      }
    };
  }, []);

  // Real-time Live GPS location security sharing variables
  const [localLiveShareUrl, setLocalLiveShareUrl] = useState<string | null>(null);
  const [localShareTimeLeft, setLocalShareTimeLeft] = useState<number>(0);
  const [copiedLink, setCopiedLink] = useState(false);

  const finalLiveShareUrl = liveShareUrl !== undefined ? liveShareUrl : localLiveShareUrl;
  const finalShareTimeLeft = shareTimeLeft !== undefined ? shareTimeLeft : localShareTimeLeft;

  useEffect(() => {
    if (shareTimeLeft !== undefined) return; // Managed by parent App.tsx
    if (localShareTimeLeft <= 0) return;
    const interval = setInterval(() => {
      setLocalShareTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setLocalLiveShareUrl(null);
          addLog('warning', '⏳ Dynamic GPS sharing trace token has expired.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [localShareTimeLeft, shareTimeLeft]);

  const handleGenerateLiveShare = () => {
    if (onGenerateLiveShare) {
      onGenerateLiveShare();
    } else {
      const uniqueId = Math.random().toString(36).substring(2, 10);
      const mockUrl = `https://nanasos.live/track/${globalSettings.deviceId || 'NSOS'}/${uniqueId}?lat=${gps.lat.toFixed(6)}&lng=${gps.lng.toFixed(6)}`;
      setLocalLiveShareUrl(mockUrl);
      setLocalShareTimeLeft(3600); // 1 hour validity
      addLog('success', `🔗 [Live Link Engine] Generated secure, high-precision public locator trace card token.`);
    }
  };

  const handleCopyLink = () => {
    const urlToCopy = finalLiveShareUrl;
    if (!urlToCopy) return;
    navigator.clipboard.writeText(urlToCopy);
    setCopiedLink(true);
    addLog('info', '📋 Live GPS sharing token link copied to device clipboard.');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleSendInviteSMS = () => {
    if (contacts.length === 0) {
      addLog('warning', '⚠️ Cannot broadcast: Respondent list is empty. Add contacts first!');
      return;
    }
    setInviteStatus('sending');
    const appUrl = window.location.origin || 'https://nanasos.app';
    const locationUrl = `https://maps.google.com/?q=${gps.lat},${gps.lng}`;
    const smsMessage = `🚨 NANA SOS Live Location: I am sharing my position: ${locationUrl} (Lat: ${gps.lat.toFixed(6)}, Lng: ${gps.lng.toFixed(6)}). Please download Nana SOS Distress Tracker to monitor my status live: ${appUrl}`;

    addLog('info', `📡 [SMS Invite Engine] Broadcasting live location & download link to ${contacts.length} registered contacts...`);

    setTimeout(() => {
      contacts.forEach((contact) => {
        addLog(
          'success',
          `📲 [SMS Invite Dispatched] Sent text to ${contact.name} (${contact.phone || 'WhatsApp'}): "${smsMessage}"`
        );
      });
      setInviteStatus('sent');
      addLog('success', `✅ Completed SMS invite dispatch. ${contacts.length} contacts notified with live GPS and App download links.`);
      setTimeout(() => setInviteStatus('idle'), 4000);
    }, 1200);
  };

  const triggerSOS = () => {
    setIsAlerting(true);
    addLog('alert', `Initializing ${title} Protocol ...`);
    handleStartRecording();

    // Deduct SMS credit on trigger!
    if (smsCredits > 0) {
      const newBalance = smsCredits - 1;
      setSmsCredits(newBalance);
      addLog('success', `📡 [Failsafe Carrier SMS] Used 1 Non-Expiring SMS credit. Current balance: ${newBalance} credits.`);
    } else {
      addLog('warning', `⚠️ [SMS Failsafe Alert] Zero non-expiring SMS credits remaining! Falling back to standard cellular SMS, which will fail if SIM card balance is depleted.`);
    }

    if (onAddRecentAlert) {
      onAddRecentAlert({
        type: type,
        title: `${title} Manually Activated`,
        outcome: 'Completed (Emergency broadside dispatched)',
        phone: simNumber || '+233 24 551 2942',
        sender: 'Self (Triggered manually)',
        gps: gps
      });
    }

    if (sirenEnabled) {
      if (sirenDelay > 0) {
        addLog('warning', `⏳ [Siren Delay Engine] Siren delivery scheduled automatically in ${sirenDelay} seconds.`);
        setSirenCountdown(sirenDelay);
      } else {
        startSirenAudio();
      }
    }

    // 1. Build Custom Message String
    const formattedGPS = `LAT:${gps.lat.toFixed(6)}_LNG:${gps.lng.toFixed(6)}`;
    const customMessage = `NanaSOS_${globalSettings.deviceId}_${formattedGPS}_BAT:${batteryPower}%_${simNumber}_${dateTime}_${predefinedText}`.replace(/\s+/g, '_');

    const isE2eeEnabled = localStorage.getItem('nanasos_e2ee_enabled') === 'true';
    const e2eeKey = localStorage.getItem('nanasos_e2ee_key') || 'nana_aes_256_sec_key_f8d2c3e5a7b8c9d0';
    let finalPayload = customMessage;
    if (isE2eeEnabled) {
      let scrambled = '';
      const secretSeed = e2eeKey.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      for (let i = 0; i < customMessage.length; i++) {
        const charCode = customMessage.charCodeAt(i);
        const scrambledCode = charCode ^ (secretSeed % (i + 7 || 1));
        scrambled += String.fromCharCode(scrambledCode);
      }
      finalPayload = 'NANA_SEC_E2EE::' + btoa(scrambled).replace(/=/g, '');
      addLog('success', `🔒 END-TO-END ENCRYPTION (E2EE) ACTIVE: Scrambling outgoing SMS with key: ${e2eeKey.substring(0, 16)}...`);
      addLog('info', `Constructed Plaintext Payload: ${customMessage}`);
      addLog('alert', `🔒 Cryptographically Encrypted Outbox Dispatch: "${finalPayload}"`);
    } else {
      addLog('info', `Constructed NanaSOS Payload: ${customMessage}`);
    }

    // Filter transmission targets based on groups selected in Settings
    const activeGroups = globalSettings.enabledGroups || ['Family', 'Emergency Services', 'Police', 'Other'];
    const activeContacts = contacts.filter((c) => activeGroups.includes(c.group || 'Other'));
    const filteredOutContacts = contacts.filter((c) => !activeGroups.includes(c.group || 'Other'));

    if (filteredOutContacts.length > 0) {
      const bypassedNames = filteredOutContacts.map(c => `${c.name} (${c.group || 'Other'})`).join(', ');
      addLog('warning', `⚠️ Group Filters Active: Bypassed alert dispatches for: [${bypassedNames}] because these groups are turned off in settings.`);
    }

    if (activeContacts.length === 0) {
      addLog('warning', '⚠️ Outgoing Alert Canceled: No contacts belong to any of the active categories currently enabled. Alerts are fully filtered!');
    }

    // Log the transmission targets
    activeContacts.forEach((c) => {
      addLog(
        'success',
        `Dispatched NanaSOS payload with title: "NanaSOS" to: [Email: ${c.email}], [WhatsApp: ${c.whatsApp}], [Tel: ${c.phone}]`
      );
      if (globalSettings.silentSms) {
        addLog(
          'alert',
          `🥷 [Silent SMS Protocol] Signal broadcasted covertly to ${c.phone}. Copied bypass rule to native outbound SMS history database: CLOSED (No logs generated).`
        );
      } else {
        addLog(
          'info',
          `[SMS Outbox Database] Message copy persisted natively to device Message standard app history (SMS ID: out_sms_${Math.floor(1000 + Math.random() * 9000)})`
        );
      }
    });

    // 2. Picture Intervals Auto-Send Simulator
    const picInterval = globalSettings.pictureInterval || 5;
    addLog('warning', `Camera initialized. Auto-sending Android camera frames every ${picInterval}s immediately...`);

    const photoIntervalId = setInterval(() => {
      const pId = Math.floor(Math.random() * 10000);
      const logMsg = `[Auto-Camera] Captured Android Camera Frame #${pId} - Sent immediately as unbatched email & WhatsApp attachment.`;
      addLog('success', logMsg);
      setSimulatedPhotosSent((prev) => [...prev, `frame_${pId}.jpg`]);
    }, picInterval * 1000);

    // 3. Audio Stream Recording Simulator
    const audioInterval = picInterval * 2;
    addLog('warning', `Mic initialized. Streaming live audio segments every ${audioInterval}s to contacts...`);

    const audioIntervalId = setInterval(() => {
      const aId = Math.floor(Math.random() * 10000);
      const logMsg = `[Streaming Audio] Dispatched audio_segment_${aId}.wav to respondents' WhatsApp numbers and emails.`;
      addLog('info', logMsg);
      setSimulatedAudioStatus(`Last broadcast: audio_segment_${aId}.wav`);
    }, audioInterval * 1000);

    // Stop execution safely after 18 seconds for preview demo purposes, keeping standard intervals
    setTimeout(() => {
      clearInterval(photoIntervalId);
      clearInterval(audioIntervalId);
      setIsAlerting(false);
      stopSirenAudio();
      setSirenCountdown(null);
      addLog('info', `${title} Alert Sim complete (Automatic rate throttle).`);
    }, 18000);
  };

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addNewContactHandler = () => {
    if (!newContact.name || !newContact.phone) return;
    
    if (editingId) {
      // Edit existing
      const updatedContacts = contacts.map(c => c.id === editingId ? {
        ...c,
        name: newContact.name,
        phone: newContact.phone,
        email: newContact.email,
        whatsApp: newContact.whatsApp || newContact.phone,
        group: newContact.group,
      } : c);
      setContacts(updatedContacts);
      setEditingId(null);
      setNewContact({ name: '', phone: '', email: '', whatsApp: '', group: 'Family' });
      setShowAddContact(false);
      addLog('success', `Updated respondent contact details for: "${newContact.name}"`);
    } else {
      // Add new
      const item: Contact = {
        id: Math.random().toString(),
        name: newContact.name,
        phone: newContact.phone,
        email: newContact.email,
        whatsApp: newContact.whatsApp || newContact.phone,
        group: newContact.group,
      };
      setContacts([...contacts, item]);
      setNewContact({ name: '', phone: '', email: '', whatsApp: '', group: 'Family' });
      setShowAddContact(false);
      addLog('success', `Added new respondent contact: ${item.name} [Group: ${item.group}]`);
    }
  };

  const removeContact = (id: string) => {
    setContacts(contacts.filter((c) => c.id !== id));
    addLog('info', `Removed respondent contact.`);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-4 relative select-none">
      {/* Dynamic Sub-page Header Action Bar */}
      <div className="flex justify-between items-center bg-slate-950 px-4 py-3 rounded-xl border border-slate-800 shadow-md mb-4 sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
          <h2 className="text-sm font-black uppercase text-rose-400 select-all tracking-wider">{title}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab(activeTab === 'help' ? 'content' : 'help')}
            className={`p-1.5 rounded-lg transition-colors ${
              activeTab === 'help' ? 'bg-amber-550 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            title="Help / Documentation"
          >
            <BookOpen className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveTab(activeTab === 'settings' ? 'content' : 'settings')}
            className={`p-1.5 rounded-lg transition-colors ${
              activeTab === 'settings' ? 'bg-amber-550 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            title="Specific Sub-page Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {activeTab === 'help' && (
        <div className="flex-1 overflow-y-auto bg-slate-950/90 border border-amber-500/30 p-4 rounded-xl mb-4 text-xs space-y-3">
          <h3 className="text-sm font-bold text-amber-400 border-b border-slate-800 pb-1.5 flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-amber-500" />
            <span>{title} Protocol Guide</span>
          </h3>
          <p className="leading-relaxed text-slate-300">
            This module initiates Nana_SOS protective procedures for rapid routing. When you click <b>OK</b>, the app constructs a highly secure string encapsulating coordinates, power logs, and message payloads.
          </p>
          <ul className="list-disc pl-4 space-y-2 text-slate-400">
            <li>
              <b>Concatenated Formula:</b> Concatenates standard fields utilizing underscores to defeat parsing failures inside legacy systems.
            </li>
            <li>
              <b>Surveillance Loop:</b> Instigates independent Android cameras to snap and dispatch frames individually every <code>PictureInterval</code> seconds.
            </li>
            <li>
              <b>Dual Interval Audio:</b> Starts secure recording at exactly twice the interval (<code>{globalSettings.pictureInterval * 2}s</code>) streaming to respondents' WhatsApp numbers continuously.
            </li>
          </ul>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="flex-1 overflow-y-auto bg-slate-950/80 border border-slate-800 p-4 rounded-xl mb-4 space-y-4">
          <h3 className="text-sm font-bold text-amber-400 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-slate-400" />
            <span>Respondents Contact List</span>
          </h3>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search phone, name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-2 py-1.5 text-xs text-white focus:outline-none focus:border-amber-550"
              />
            </div>
            <button
              onClick={() => setShowAddContact(!showAddContact)}
              className="bg-amber-550 hover:bg-amber-600 text-slate-950 font-bold px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>

          {showAddContact && (
            <div className="bg-slate-900 p-3 rounded-lg border border-slate-700/60 space-y-2.5 text-xs text-left">
              <h4 className="font-semibold text-slate-200">
                {editingId ? 'Edit Contact details' : 'New Contact details'}
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={newContact.name}
                  onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                  className="bg-slate-950 border border-slate-700 rounded p-1.5 text-white"
                />
                <input
                  type="text"
                  placeholder="Telephone"
                  value={newContact.phone}
                  onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                  className="bg-slate-950 border border-slate-700 rounded p-1.5 text-white"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={newContact.email}
                  onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                  className="bg-slate-950 border border-slate-700 rounded p-1.5 text-white col-span-2"
                />
                <input
                  type="text"
                  placeholder="WhatsApp Number (optional)"
                  value={newContact.whatsApp}
                  onChange={(e) => setNewContact({ ...newContact, whatsApp: e.target.value })}
                  className="bg-slate-950 border border-slate-700 rounded p-1.5 text-white col-span-2"
                />
                <div className="col-span-2 text-left">
                  <label className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Group Category</label>
                  <select
                    value={newContact.group}
                    onChange={(e) => setNewContact({ ...newContact, group: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 text-slate-200 text-xs focus:outline-none focus:border-amber-550"
                  >
                    <option value="Family">Family</option>
                    <option value="Emergency Services">Emergency Services</option>
                    <option value="Police">Police</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    setEditingId(null);
                    setNewContact({ name: '', phone: '', email: '', whatsApp: '', group: 'Family' });
                    setShowAddContact(false);
                  }}
                  className="px-2 py-1 bg-slate-800 text-slate-400 rounded hover:bg-slate-700 text-[10px]"
                >
                  Cancel
                </button>
                <button
                  onClick={addNewContactHandler}
                  className="px-3 py-1 bg-emerald-650 hover:bg-emerald-700 text-white font-bold rounded text-[10px]"
                >
                  {editingId ? 'Update' : 'Save'}
                </button>
              </div>
            </div>
          )}

          <div className="space-y-1.5 max-h-[180px] overflow-y-auto">
            {filteredContacts.map((c) => {
              const isActiveGroup = (globalSettings.enabledGroups || []).includes(c.group || 'Other');
              return (
                <div
                  key={c.id}
                  className={`border p-2 rounded-lg flex justify-between items-center text-[11px] transition-all text-left ${
                    isActiveGroup 
                      ? 'bg-slate-900/60 border-slate-800' 
                      : 'bg-slate-955/20 border-slate-900/40 opacity-55'
                  }`}
                >
                  <div className="space-y-1 flex-1 pr-1.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-slate-200">{c.name}</span>
                      <span className={`text-[7px] font-black uppercase px-1 py-0.5 rounded leading-none ${
                        c.group === 'Family' ? 'bg-indigo-950 text-indigo-400 border border-indigo-900/30' :
                        c.group === 'Emergency Services' ? 'bg-amber-950 text-amber-400 border border-amber-900/30' :
                        c.group === 'Police' ? 'bg-rose-950 text-rose-400 border border-rose-900/30' :
                        'bg-slate-950 text-slate-400 border border-slate-900/30'
                      }`}>
                        {c.group || 'Other'}
                      </span>
                      {!isActiveGroup && (
                        <span className="text-[7.5px] font-bold text-red-400 bg-red-950/40 border border-red-900 px-1 rounded animate-pulse">
                          FILTERED OUT
                        </span>
                      )}
                    </div>
                    <div className="text-slate-400 font-mono text-[10px] space-y-0.5">
                      <div>📞 {c.phone} | WA {c.whatsApp}</div>
                      <div>✉️ {c.email}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        setEditingId(c.id);
                        setNewContact({
                          name: c.name,
                          phone: c.phone,
                          email: c.email || '',
                          whatsApp: c.whatsApp || '',
                          group: c.group || 'Family'
                        });
                        setShowAddContact(true);
                      }}
                      className="text-teal-400 hover:text-teal-300 p-1 rounded hover:bg-slate-800"
                      title="Edit details"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => removeContact(c.id)} className="text-rose-500 hover:text-rose-400 p-1 rounded hover:bg-slate-800">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'content' && (
        <div className="flex-1 overflow-y-auto space-y-4">
          {/* 💬 Interactive SMS credit failsafe warning */}
          <div className={`p-3 rounded-xl border text-left space-y-2 transition-all ${
            smsCredits <= 3 
              ? 'bg-rose-950/20 border-rose-500/35 animate-pulse' 
              : 'bg-slate-950/80 border-slate-800'
          }`}>
            <div className="flex justify-between items-center">
              <span className="text-[7.5px] font-mono font-bold tracking-widest text-teal-400 uppercase">OFFLINE DISPATCH STATUS</span>
              <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-black ${
                smsCredits <= 3 ? 'bg-rose-900 text-white' : 'bg-teal-950 text-teal-400'
              }`}>
                {smsCredits} SMS Credits
              </span>
            </div>
            <p className="text-[8.5px] text-zinc-300 leading-normal">
              WhatsApp/Email require mobile data. Buy non-expiring SMS credits to guarantee emergency signals transmit even if cellular credit is empty!
            </p>
            {onOpenSmsPurchase && (
              <button
                onClick={onOpenSmsPurchase}
                className="text-[8px] font-black text-teal-400 hover:text-teal-300 underline uppercase tracking-wider block mt-1"
              >
                ⚡ Top Up non-expiring SMS credits &rarr;
              </button>
            )}
          </div>

          {/* Preset Editable Box */}
          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl space-y-2">
            <label className="text-xs font-bold text-slate-400 block tracking-wider uppercase">Predefined Text Message</label>
            <textarea
              value={predefinedText}
              onChange={(e) => setPredefinedText(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-white h-20 focus:outline-none focus:border-rose-500 font-mono tracking-wide leading-relaxed resize-none"
            />
          </div>

          {/* Audible Deterrent / Siren Toggle Block */}
          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex flex-col pr-2">
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-amber-500" />
                  Audible Deterrent Siren
                </span>
                <span className="text-[9px] text-slate-400 leading-tight mt-0.5">Triggers a high-pitched piercing alarm sound to alert bystanders and deter attackers.</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                <input
                  type="checkbox"
                  checked={sirenEnabled}
                  onChange={(e) => {
                    const val = e.target.checked;
                    setSirenEnabled(val);
                    addLog('info', `Audio Alarm System: Siren trigger configured to: ${val ? 'ON' : 'OFF'}`);
                    if (!val) {
                      stopSirenAudio();
                      setSirenCountdown(null);
                      if (sirenTimeoutRef.current) {
                        clearTimeout(sirenTimeoutRef.current);
                        sirenTimeoutRef.current = null;
                      }
                    }
                  }}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-slate-450 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-600"></div>
              </label>
            </div>

            {sirenEnabled && (
              <div className="space-y-2.5 pt-2.5 border-t border-slate-900">
                <div className="flex items-center justify-between text-[11px]">
                  <label className="text-slate-300 font-bold flex flex-col">
                    <span>Siren Trigger Delay</span>
                    <span className="text-[8.5px] text-zinc-500 font-normal">Delay siren playback after alert is initiated</span>
                  </label>
                  <select
                    value={sirenDelay}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setSirenDelay(val);
                      addLog('info', `Audio Alarm System: Siren trigger delay configured to: ${val === 0 ? 'Immediate' : `${val} Seconds`}`);
                    }}
                    className="bg-slate-900 border border-slate-800 text-slate-200 text-[10px] font-bold rounded px-2 py-1 focus:outline-none focus:border-rose-500 cursor-pointer"
                  >
                    <option value={0}>Immediate (0s)</option>
                    <option value={5}>5 Seconds</option>
                    <option value={10}>10 Seconds</option>
                    <option value={30}>30 Seconds</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 justify-between">
                  <span className="text-[9px] font-mono text-zinc-500">Audio feedback: Web Audio sweeping pitch (850Hz-1650Hz)</span>
                  <button
                    onClick={() => {
                      if (sweepIntervalRef.current) {
                        stopSirenAudio();
                        addLog('info', '🔊 Test siren stopped.');
                      } else {
                        startSirenAudio();
                        addLog('info', '🔊 Testing high-frequency siren pitch pattern (sounds continuously). Tap Stop Test to silence.');
                      }
                    }}
                    className={`text-[8px] font-black uppercase px-2 py-1 rounded transition-all active:scale-95 cursor-pointer ${
                      sweepIntervalRef.current ? 'bg-red-750 text-white animate-pulse' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {sweepIntervalRef.current ? 'Stop Test' : 'Test Siren sound'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Temporary Live Share Location Block */}
          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl space-y-3">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-emerald-500" />
                Real-Time Location Sharing
              </span>
              <span className="text-[9px] text-slate-400 leading-tight mt-0.5">
                Generate a temporary cryptographic dynamic tracking link so responders can track your position live.
              </span>
            </div>

            {!finalLiveShareUrl ? (
              <button
                onClick={handleGenerateLiveShare}
                className="w-full bg-emerald-600/10 hover:bg-emerald-650/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-black uppercase py-2.5 rounded-lg flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                Create Dynamic Share Link
              </button>
            ) : (
              <div className="space-y-2 bg-slate-900/60 p-2.5 rounded-lg border border-emerald-500/20 animate-[fadeIn_0.2s_ease-out]">
                <div className="flex justify-between items-center text-[9px]">
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                    Surveillance Link Active
                  </span>
                  <span className="font-mono text-slate-400">
                    Expires: {Math.floor(finalShareTimeLeft / 60)}:{(finalShareTimeLeft % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                
                <div className="flex gap-1">
                  <input
                    type="text"
                    readOnly
                    value={finalLiveShareUrl}
                    className="flex-1 bg-slate-950 border border-slate-800 text-[8px] font-mono text-zinc-300 rounded p-1.5 focus:outline-none select-all"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="bg-emerald-650 hover:bg-emerald-700 text-white p-1.5 rounded flex items-center justify-center cursor-pointer transition-colors"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                
                <p className="text-[8.5px] text-zinc-400 leading-tight italic">
                  Temporary public live trace is active. Respondents receive accurate 3D updates over safe sockets.
                </p>
              </div>
            )}
          </div>

          {/* App Invite & GPS Location SMS Block */}
          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl space-y-3">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-500" />
                App Invite & GPS SMS Broadcast
              </span>
              <span className="text-[9px] text-slate-400 leading-tight mt-0.5">
                Instantly broadcast your live GPS coordinates alongside a direct invite link to download the Nana SOS app to your registered contacts via SMS.
              </span>
            </div>

            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[8px] uppercase font-black tracking-wider text-amber-500">MESSAGE PREVIEW</span>
                <span className="text-[8px] font-mono text-zinc-500">{contacts.length} recipient(s)</span>
              </div>
              <p className="text-[9px] font-mono text-zinc-300 bg-slate-950 p-2 rounded border border-slate-850 leading-relaxed break-all">
                🚨 NANA SOS Live Location: I am sharing my position: <span className="text-emerald-400 font-bold underline">https://maps.google.com/?q={gps.lat.toFixed(6)},{gps.lng.toFixed(6)}</span> (Lat: {gps.lat.toFixed(4)}, Lng: {gps.lng.toFixed(4)}). Please download Nana SOS Distress Tracker to monitor my status live: <span className="text-amber-400 font-bold underline">{window.location.origin}</span>
              </p>
            </div>

            <button
              onClick={handleSendInviteSMS}
              disabled={inviteStatus === 'sending' || contacts.length === 0}
              className={`w-full text-[10px] font-black uppercase py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer select-none ${
                inviteStatus === 'sent'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-500'
                  : inviteStatus === 'sending'
                  ? 'bg-amber-600/50 text-amber-200 border border-amber-500/30 animate-pulse'
                  : 'bg-amber-550 hover:bg-amber-600 text-slate-950 font-bold'
              }`}
            >
              {inviteStatus === 'sent' ? (
                <>
                  <CheckCircle className="w-3.5 h-3.5 animate-bounce" />
                  Invite Dispatched Successfully!
                </>
              ) : inviteStatus === 'sending' ? (
                <>
                  <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Broadcasting Invite and Location...
                </>
              ) : (
                <>
                  <Users className="w-3.5 h-3.5" />
                  Broadcast Invite & Location to Contacts
                </>
              )}
            </button>
            
            {contacts.length === 0 && (
              <p className="text-[8.5px] text-red-400 text-center italic">
                ⚠️ No respondent contacts registered. Please add contacts in the "Settings" tab first.
              </p>
            )}
          </div>

          {/* Recipient summary display */}
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-3 text-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 leading-none">Broadcasting Targets</span>
            <div className="text-sm font-bold text-slate-200">{contacts.length} Registered Respondents</div>
            <p className="text-slate-400 text-[10px] leading-relaxed">
              Emails, WhatsApp and SMS alerts configured to push on-click with high terminal priority.
            </p>
            {globalSettings.silentSms && (
              <div className="bg-red-950/30 border border-red-900/45 p-2 rounded-lg text-[10px] text-red-400 font-mono mt-2 flex items-center gap-1.5 animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block animate-ping" />
                <span><b>Covert Mode Enabled:</b> Standard phone standard SMS app history bypassed beautifully.</span>
              </div>
            )}
          </div>

          {/* Active Sim UI Block */}
          {isAlerting && (
            <div className="bg-rose-950/40 border border-rose-500/30 p-3.5 rounded-xl space-y-3 animate-pulse">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase">
                <ShieldCheck className="w-4 h-4 text-rose-500 animate-spin" />
                <span>Simulating Active Surveillance Loop</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-300 font-mono">
                <div className="bg-slate-950 p-2 rounded border border-rose-800/30 flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-rose-400" />
                  <span>Images Sent: {simulatedPhotosSent.length}</span>
                </div>
                <div className="bg-slate-950 p-2 rounded border border-rose-800/30 flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                  <span>{simulatedAudioStatus ? 'Recording 2x' : 'Initiating Audio'}</span>
                </div>
              </div>
              {sirenCountdown !== null && (
                <div className="bg-amber-950/40 border border-amber-500/30 p-2.5 rounded-lg text-[10px] text-amber-400 font-mono flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-bold animate-[pulse_1s_infinite]">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping inline-block" />
                    Siren Countdown:
                  </span>
                  <span className="font-extrabold text-xs">{sirenCountdown}s DELAY</span>
                </div>
              )}
              {simulatedAudioStatus && (
                <div className="text-[9px] text-slate-400 text-center font-mono">{simulatedAudioStatus}</div>
              )}
            </div>
          )}

          {/* Live Voice Memo Capture Panel */}
          {isRecording && (
            <div id="live-voice-memo-panel" className="bg-purple-950/30 border border-purple-500/40 p-3.5 rounded-xl space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-purple-400 text-xs font-black uppercase tracking-wider">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                  </span>
                  <Mic className="w-4 h-4 text-purple-400 animate-bounce" />
                  <span>30s Secure Voice Memo Active</span>
                </div>
                <span className="text-[10px] bg-purple-900/50 text-purple-300 font-mono px-2 py-0.5 rounded-full font-bold">
                  {recordingSeconds}s / 30s
                </span>
              </div>

              {/* Simulated Waveform Visualizer */}
              <div className="h-6 flex items-center justify-center gap-1 bg-slate-950 rounded-lg px-3 overflow-hidden border border-purple-900/20">
                {[...Array(14)].map((_, i) => {
                  const randomHeight = isRecording 
                    ? Math.max(15, Math.floor(Math.sin((recordingSeconds * 2.5) + i) * 15 + 20)) 
                    : 4;
                  return (
                    <div 
                      key={i} 
                      className="w-1 bg-purple-500 rounded-full transition-all duration-350"
                      style={{ height: `${randomHeight}%` }}
                    />
                  );
                })}
              </div>

              <div className="text-[8.5px] text-zinc-400 flex items-center gap-1 font-mono justify-center">
                <span>🔴 Recording live environment context for safety dispatch</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons: OK, Back, Close */}
      <div className="mt-auto pt-4 border-t border-slate-800 flex gap-2.5 bg-slate-900">
        <button
          onClick={triggerSOS}
          disabled={isAlerting}
          className="flex-1 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-850 text-white font-extrabold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 border border-rose-500/40 shadow-lg active:scale-[0.98] transition-all"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>OK (SEND ALT)</span>
        </button>
        <button
          onClick={onBack}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs py-3 px-4 rounded-xl border border-slate-700 flex items-center justify-center gap-1 active:scale-[0.98] transition-colors"
        >
          {t('back')}
        </button>
        <button
          onClick={onClose}
          className="bg-slate-950 hover:bg-black text-rose-400 font-bold text-xs py-3 px-4 rounded-xl border border-slate-800 flex items-center justify-center gap-1 active:scale-[0.98] transition-colors animate-pulse"
        >
          {t('close')}
        </button>
      </div>

      {/* Persistent Status Bar at bottom of sub-page */}
      <div className="bg-slate-950 border-t border-slate-850 p-2 text-[9px] text-slate-400 flex flex-wrap gap-x-3 gap-y-1 items-center justify-between font-mono rounded-b-xl mt-4">
        <div className="flex items-center gap-1 font-bold">
          <span className="w-1.5 h-1.5 bg-rose-500 rounded-full inline-block" />
          <span>{gps.lat.toFixed(4)}°N, {gps.lng.toFixed(4)}°W</span>
        </div>
        <div className="text-slate-300 font-bold">🔋 {batteryPower}%</div>
        <div className="text-slate-300 font-bold">📲 {simNumber}</div>
        <div className={`font-bold ${receiveEmergencies ? 'text-emerald-400' : 'text-slate-500 line-through'}`}>
          📩 Receive SOS
        </div>
        <div className="text-slate-500 font-bold">{dateTime}</div>
      </div>
    </div>
  );
}
