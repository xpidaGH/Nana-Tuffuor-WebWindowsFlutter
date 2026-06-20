import { useState, useEffect, useRef } from 'react';
import { HelpCircle, Settings, ShieldAlert, BookOpen, KeyRound, Clock, BellRing, Camera, Mic, Volume2 } from 'lucide-react';
import { EmergencyType, Contact, GeneralSettings, RecentAlert } from '../types';

interface RedAlertSubPageProps {
  type: EmergencyType; // RED_ALERT or ANXIOUS_TRIPS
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
}

export default function RedAlertSubPage({
  type,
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
}: RedAlertSubPageProps) {
  const isRedAlert = type === EmergencyType.RED_ALERT;
  const title = isRedAlert ? 'Red Alert' : 'Anxious Trips';

  // Configurable state
  const [msgAlert, setMsgAlert] = useState('ALERT! I feel highly unsafe. Monitoring activated.');
  const [msgOkay, setMsgOkay] = useState('Still safe but on high watch. Check back in:');
  const [msgSafe, setMsgSafe] = useState('SAFE. The alert has been cleared. Thank you.');
  const [intervalVal, setIntervalVal] = useState<number>(isRedAlert ? 2 : 15); // 2 hours for Red Alert, 15 minutes for Anxious Trips

  // User input states inside sub-page
  const [pw1, setPw1] = useState('');
  const [pw2, setPw2] = useState('');
  const [pw3, setPw3] = useState('');

  const [activeTab, setActiveTab] = useState<'content' | 'help' | 'settings'>('content');
  const [contacts] = useState<Contact[]>([...globalSettings.respondents]);

  // Simulated Alert processes
  const [alertStage, setAlertStage] = useState<'IDLE' | 'ALERT_SENT' | 'OKAY_SENT' | 'SAFE_CLEARED'>('IDLE');
  const [isDangerMode, setIsDangerMode] = useState(false);
  const [simulatedPhotosSent, setSimulatedPhotosSent] = useState<string[]>([]);
  const [simulatedAudioStatus, setSimulatedAudioStatus] = useState<string>('');

  // Prompt / Beep timer simulation
  const [lastCheckTime, setLastCheckTime] = useState<number>(0);
  const [beepTriggered, setBeepTriggered] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // If Alert is sent, simulate the countdown to prompt user to keep pressing OKAY
    if (alertStage === 'ALERT_SENT' || alertStage === 'OKAY_SENT') {
      setBeepTriggered(false);
      // In a real device it waits, so in our simulator we'll use a speed-up to demonstrate
      // of 15 seconds representing the interval to trigger the prompt
      const demoIntervalSec = 15; 
      addLog('warning', `[Timer Sim] Configured beep test to pulse in ${demoIntervalSec}s (Demowatch mode). Please wait for the beep...`);

      timerRef.current = setTimeout(() => {
        setBeepTriggered(true);
        addLog('alert', `🚨 BEEP SOUNDING! Prompting user to press [Okay] Button immediately to declare safety...`);
        // Trigger soft browser sound
        try {
          const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc = audioCtx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 beep
          osc.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.3);
        } catch (e) {
          // Fallback if audio blocked
        }
      }, demoIntervalSec * 1000);
    } else {
      if (timerRef.current) clearTimeout(timerRef.current);
      setBeepTriggered(false);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [alertStage, lastCheckTime]);

  // Click handler for Textbox 1 + Alert button
  const handleAlert = () => {
    if (pw1.length !== 4) {
      addLog('warning', 'Please enter a valid exactly 4-digit numerical password inside Box 1.');
      return;
    }
    setAlertStage('ALERT_SENT');
    if (onAddRecentAlert) {
      onAddRecentAlert({
        type: type,
        title: `${title} Standard Alert`,
        outcome: 'Dispatched (Respondents Warned)',
        phone: simNumber || '+233 24 551 2942',
        sender: 'Self (Triggered manually)',
        gps: gps
      });
    }
    const activeGroups = globalSettings.enabledGroups || ['Family', 'Emergency Services', 'Police', 'Other'];
    const activeContacts = contacts.filter((c) => activeGroups.includes(c.group || 'Other'));
    const filteredOutContacts = contacts.filter((c) => !activeGroups.includes(c.group || 'Other'));

    if (filteredOutContacts.length > 0) {
      const bypassedNames = filteredOutContacts.map(c => `${c.name} (${c.group || 'Other'})`).join(', ');
      addLog('warning', `⚠️ Group Filters Active: Bypassed warning alerts for: [${bypassedNames}] (disabled in setups).`);
    }

    const contactsList = activeContacts.map(c => c.phone).join(', ') || 'NONE (All Filtered)';
    addLog('alert', `[SMS Alert Sent] Dispatched SMS to [${contactsList}]: NanaSOS_${pw1}_${msgAlert}`);
    if (globalSettings.silentSms) {
      addLog('alert', `🥷 [Silent SMS Active] Copied SMS bypassed on hardware carrier outbox database. Native standard history log withheld!`);
    } else {
      addLog('info', `[History Database] Saved copy to standard phone message history (SMS Outbound Registry: OK)`);
    }
  };

  // Click handler for Textbox 2 + Okay button
  const handleOkay = () => {
    if (pw2.length !== 4) {
      addLog('warning', 'Enter the 4-digit password in Box 2 to broadcast OKAY.');
      return;
    }
    setAlertStage('OKAY_SENT');
    if (onAddRecentAlert) {
      onAddRecentAlert({
        type: type,
        title: `${title} High Watch State`,
        outcome: 'Standby / Check-in Acknowledged',
        phone: simNumber || '+233 24 551 2942',
        sender: 'Self (Triggered manually)',
        gps: gps
      });
    }
    setBeepTriggered(false);
    setLastCheckTime(Date.now());
    const intervalSuffix = isRedAlert ? `${intervalVal} HOURS` : `${intervalVal} MINS`;
    const msg = `NanaSOS_${pw2}_${msgOkay}_${intervalSuffix}`.replace(/\s+/g, '_');
    
    const activeGroups = globalSettings.enabledGroups || ['Family', 'Emergency Services', 'Police', 'Other'];
    const activeContacts = contacts.filter((c) => activeGroups.includes(c.group || 'Other'));
    
    const contactsList = activeContacts.map(c => c.phone).join(', ') || 'NONE (All Filtered)';
    addLog('success', `[SMS Broadcast Okay] Sent to [${contactsList}]: ${msg}`);
    if (globalSettings.silentSms) {
      addLog('alert', `🥷 [Silent SMS Active] Broadcaster withheld standard outbox sync. History is blank!`);
    } else {
      addLog('info', `[History Database] Standard outbox history sync completed. (Registry status: SAVED)`);
    }
  };

  // Click handler for Textbox 3 + Safe button
  const handleSafe = () => {
    if (pw3.length !== 4) {
      addLog('warning', 'Enter the 4-digit password in Box 3 to clear alert status as SAFE.');
      return;
    }
    setAlertStage('SAFE_CLEARED');
    if (onAddRecentAlert) {
      onAddRecentAlert({
        type: type,
        title: `${title} Cleared`,
        outcome: 'Completed (Safe status verified)',
        phone: simNumber || '+233 24 551 2942',
        sender: 'Self (Triggered manually)',
        gps: gps
      });
    }
    setBeepTriggered(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    
    const activeGroups = globalSettings.enabledGroups || ['Family', 'Emergency Services', 'Police', 'Other'];
    const activeContacts = contacts.filter((c) => activeGroups.includes(c.group || 'Other'));

    const contactsList = activeContacts.map(c => c.phone).join(', ') || 'NONE (All Filtered)';
    addLog('success', `[SMS Alert Cleared] Sent SAFE command to [${contactsList}]: NanaSOS_${pw3}_${msgSafe}`);
    if (globalSettings.silentSms) {
      addLog('alert', `🥷 [Silent SMS Active] Standby safe-trigger broadcast completed silently. Standard SMS historical logs bypassed!`);
    } else {
      addLog('info', `[History Database] Standby outbox historical record logged successfully.`);
    }
    
    // Clear inputs
    setPw1('');
    setPw2('');
    setPw3('');
  };

  // Click handler for Danger button
  const handleDanger = () => {
    setIsDangerMode(true);
    addLog('alert', `🚨 DANGER PRESSED - COMMENCING IMMEDIATE FULL CRITICAL BLACKOUT TRANSMISSION PROTOCOL...`);

    if (onAddRecentAlert) {
      onAddRecentAlert({
        type: type,
        title: `${title} Critical Blackout (DANGER)`,
        outcome: 'In Progress (Active live media feedback)',
        phone: simNumber || '+233 24 551 2942',
        sender: 'Self (Triggered manually)',
        gps: gps
      });
    }

    const formattedGPS = `LAT:${gps.lat.toFixed(6)}_LNG:${gps.lng.toFixed(6)}`;
    const customMessage = `NanaSOS_${globalSettings.deviceId}_${formattedGPS}_BAT:${batteryPower}%_${simNumber}_${dateTime}_CRITICAL_DANGER_ALERT`.replace(/\s+/g, '_');

    const activeGroups = globalSettings.enabledGroups || ['Family', 'Emergency Services', 'Police', 'Other'];
    const activeContacts = contacts.filter((c) => activeGroups.includes(c.group || 'Other'));
    const filteredOutContacts = contacts.filter((c) => !activeGroups.includes(c.group || 'Other'));

    if (filteredOutContacts.length > 0) {
      const bypassedNames = filteredOutContacts.map(c => `${c.name} (${c.group || 'Other'})`).join(', ');
      addLog('warning', `⚠️ Group Filters Active: Bypassed blackout alert dispatches for: [${bypassedNames}] (disabled in setups).`);
    }

    activeContacts.forEach((c) => {
      addLog('success', `Dispatched un-delayable payload to contact: [Email: ${c.email}] [WhatsApp: ${c.whatsApp}] [Phone: ${c.phone}] Title: "NanaSOS"`);
      if (globalSettings.silentSms) {
        addLog('alert', `🥷 [Silent SMS Active] Covert transmission executed. Copied standard message app history: BYPASSED`);
      } else {
        addLog('info', `[History Database] Standard thread copy committed to carrier standard outbox history registry.`);
      }
    });

    // Start auto capture
    const picInterval = globalSettings.pictureInterval || 5;
    const photoIntervalId = setInterval(() => {
      const pId = Math.floor(Math.random() * 10000);
      addLog('success', `[Danger-Camera] Snap & Send Frame #${pId} unbatched via SMTP attachment immediately.`);
      setSimulatedPhotosSent((prev) => [...prev, `danger_frame_${pId}.jpg`]);
    }, picInterval * 1000);

    const audioIntervalId = setInterval(() => {
      const aId = Math.floor(Math.random() * 10000);
      addLog('info', `[Danger-Audio] Live Streaming audio_feed_${aId}.wav to secondary and primary WhatsApp numbers.`);
      setSimulatedAudioStatus(`Danger Stream: audio_feed_${aId}.wav`);
    }, (picInterval * 2) * 1000);

    // Auto-throttle sim
    setTimeout(() => {
      clearInterval(photoIntervalId);
      clearInterval(audioIntervalId);
      setIsDangerMode(false);
      addLog('info', `Danger loop throttled.`);
    }, 15000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-4 relative select-none">
      {/* Subpage Header */}
      <div className="flex justify-between items-center bg-slate-950 px-4 py-3 rounded-xl border border-slate-800 shadow-md mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-505 animate-ping" />
          <h2 className="text-sm font-black uppercase text-amber-400 select-all tracking-wider">{title}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab(activeTab === 'help' ? 'content' : 'help')}
            className={`p-1.5 rounded-lg transition-colors ${
              activeTab === 'help' ? 'bg-amber-550 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <BookOpen className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveTab(activeTab === 'settings' ? 'content' : 'settings')}
            className={`p-1.5 rounded-lg transition-colors ${
              activeTab === 'settings' ? 'bg-amber-550 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {activeTab === 'help' && (
        <div className="flex-1 overflow-y-auto bg-slate-950/90 border border-amber-500/30 p-4 rounded-xl mb-4 text-xs space-y-3">
          <h3 className="text-sm font-bold text-amber-400 flex items-center gap-1">
            <HelpCircle className="w-4 h-4" />
            <span>How to utilize {title}</span>
          </h3>
          <p className="text-slate-300 leading-relaxed">
            Red Alert and Anxious Trips act as timed safe-word structures when traveling through hazardous corridors.
          </p>
          <ol className="list-decimal pl-4 space-y-2 text-slate-400">
            <li>
              <b>Box 1 (Alert):</b> Enter a 4-number password and tap <b>Alert</b> to initiate surveillance with your contacts.
            </li>
            <li>
              <b>Box 2 (Okay):</b> Re-enter the password and tap <b>Okay</b> periodically to reset the alarm countdown.
            </li>
            <li>
              <b>Alarm Prompts:</b> A beep will ring at your preset time (every {intervalVal} {isRedAlert ? 'hours' : 'minutes'}) prompting you to interact.
            </li>
            <li>
              <b>Box 3 (Safe):</b> Enter password and tap <b>Safe</b> to completely stand down and dismiss watch contacts.
            </li>
          </ol>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="flex-1 overflow-y-auto bg-slate-950/80 border border-slate-800 p-4 rounded-xl mb-4 text-xs space-y-4">
          <h3 className="text-sm font-bold text-amber-400 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>Predefined Alert Parameters</span>
          </h3>

          <div className="space-y-3">
            <div>
              <label className="text-slate-400 font-bold block mb-1">Alert! Message</label>
              <input
                type="text"
                value={msgAlert}
                onChange={(e) => setMsgAlert(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white font-mono"
              />
            </div>

            <div>
              <label className="text-slate-400 font-bold block mb-1">Okay! Repeat Message</label>
              <input
                type="text"
                value={msgOkay}
                onChange={(e) => setMsgOkay(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white font-mono"
              />
            </div>

            <div>
              <label className="text-slate-400 font-bold block mb-1">Safe Message</label>
              <input
                type="text"
                value={msgSafe}
                onChange={(e) => setMsgSafe(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white font-mono"
              />
            </div>

            <div>
              <label className="text-slate-400 font-bold block mb-1">
                Interval Value ({isRedAlert ? 'Hours' : 'Minutes'})
              </label>
              <input
                type="number"
                value={intervalVal}
                onChange={(e) => setIntervalVal(parseInt(e.target.value) || 1)}
                className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-white font-mono"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'content' && (
        <div className="flex-1 overflow-y-auto space-y-4">
          {/* Beep Alert Warning overlay */}
          {beepTriggered && (
            <div className="bg-amber-950/80 border border-amber-500 p-3 rounded-lg flex items-center gap-2 animate-bounce">
              <BellRing className="w-5 h-5 text-amber-500 animate-pulse" />
              <div className="flex-1 text-[11px]">
                <div className="font-bold text-amber-400 uppercase">Beep Alert Pending</div>
                <div className="text-slate-300">Countdown expired! Enter password in Box 2 and tap Okay to confirm safe check-in.</div>
              </div>
            </div>
          )}

          {/* Textbox 1 & Alert Button */}
          <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl flex items-center gap-2.5 shadow">
            <div className="flex-1">
              <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">Box 1: Alert Password</label>
              <div className="relative">
                <KeyRound className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="password"
                  maxLength={4}
                  placeholder="Enter 4 digits"
                  value={pw1}
                  onChange={(e) => setPw1(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 p-1.5 text-xs text-white tracking-widest font-mono"
                />
              </div>
            </div>
            <button
              onClick={handleAlert}
              className="bg-amber-550 hover:bg-amber-600 px-4 py-2 text-xs font-black text-slate-950 rounded-lg self-end h-[34px] shadow transition-colors uppercase select-none active:scale-95"
            >
              Alert
            </button>
          </div>

          {/* Textbox 2 & Okay Button */}
          <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl flex items-center gap-2.5 shadow">
            <div className="flex-1">
              <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">Box 2: Okay Re-Verification</label>
              <div className="relative">
                <KeyRound className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="password"
                  maxLength={4}
                  placeholder="Password confirmation"
                  value={pw2}
                  onChange={(e) => setPw2(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 p-1.5 text-xs text-white tracking-widest font-mono"
                />
              </div>
            </div>
            <button
              onClick={handleOkay}
              className="bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-magenta text-white font-bold rounded-lg self-end h-[34px] shadow transition-colors uppercase active:scale-95"
            >
              Okay
            </button>
          </div>

          {/* Textbox 3 & Safe Button */}
          <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl flex items-center gap-2.5 shadow">
            <div className="flex-1">
              <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">Box 3: Safe word Clear</label>
              <div className="relative">
                <KeyRound className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="password"
                  maxLength={4}
                  placeholder="Authorize Stand Down"
                  value={pw3}
                  onChange={(e) => setPw3(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 p-1.5 text-xs text-white tracking-widest font-mono"
                />
              </div>
            </div>
            <button
              onClick={handleSafe}
              className="bg-indigo-650 hover:bg-indigo-750 px-4 py-2 text-xs font-bold text-white rounded-lg self-end h-[34px] shadow transition-colors uppercase active:scale-95"
            >
              Safe
            </button>
          </div>

          {/* Live tracking status logs on page */}
          <div className="bg-slate-950/55 p-3 rounded-xl text-xs space-y-1.5 border border-slate-850">
            <div className="text-slate-430 font-bold uppercase text-[9px] tracking-wide block flex items-center justify-between">
              <span>Alert Console Logs</span>
              {globalSettings.silentSms && <span className="text-red-400 text-[8px] font-mono leading-none bg-red-950 px-1 py-0.5 rounded border border-red-900/40">SILENT ACTIVE</span>}
            </div>
            {globalSettings.silentSms && (
              <div className="bg-red-950/20 border border-red-900/30 p-1.5 rounded text-[9px] text-red-400 font-mono">
                🥷 <i>Covert Channel:</i> Standard carrier Outbox message history bypassed beautifully.
              </div>
            )}
            <div className="font-mono text-[10px] text-zinc-400 space-y-1">
              <div>• Operational Mode: <span className="font-bold text-indigo-400">{isRedAlert ? 'Red Alert Time' : 'Trip Safe'}</span></div>
              <div>• Current State: <span className="text-amber-400 font-bold italic">{alertStage}</span></div>
              {alertStage !== 'IDLE' && (
                <div className="text-sky-400">
                  ⚡ Scheduled check every {intervalVal} {isRedAlert ? 'Hours' : 'Mins'}
                </div>
              )}
            </div>
          </div>

          {/* Danger Mode Live simulation Feed */}
          {isDangerMode && (
            <div className="bg-rose-950/40 p-3 rounded-xl border border-rose-500/30 text-xs space-y-2">
              <div className="flex items-center gap-2 text-rose-400 font-black uppercase">
                <ShieldAlert className="w-4 h-4 text-rose-500 animate-spin" />
                <span>Simulating unbatched danger photos sent!</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-300 font-mono">
                <div className="bg-slate-950 p-2 rounded">Images Sent: {simulatedPhotosSent.length}</div>
                <div className="bg-slate-950 p-2 rounded">Mic Stream: {simulatedAudioStatus ? 'ACTIVE' : 'READY'}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Primary Action Row: Danger, Back, Close */}
      <div className="mt-auto pt-4 border-t border-slate-800 flex gap-2.5 bg-slate-900">
        <button
          onClick={handleDanger}
          className="flex-1 bg-rose-650 hover:bg-rose-700 text-white font-extrabold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 border border-rose-500 shadow-xl active:scale-[0.98] transition-all"
        >
          <ShieldAlert className="w-4 h-4 text-white" />
          <span>Danger</span>
        </button>
        <button
          onClick={onBack}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs py-3 px-4 rounded-xl border border-slate-700 transition-colors"
        >
          {t('back')}
        </button>
        <button
          onClick={onClose}
          className="bg-slate-950 hover:bg-black text-rose-400 font-bold text-xs py-3 px-4 rounded-xl border border-slate-800 transition-colors"
        >
          {t('close')}
        </button>
      </div>

      {/* Bottom Status Bar */}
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
