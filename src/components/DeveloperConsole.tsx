import { useState } from 'react';
import { ToggleRight, AlertTriangle, ShieldCheck, Key, RefreshCw, Send, Plus, ListFilter, Trash2, Camera, ShieldAlert, Battery, Download } from 'lucide-react';
import { LogEntry, FileItem } from '../types';

interface DeveloperConsoleProps {
  logs: LogEntry[];
  onClearLogs: () => void;
  onSimulateSpeedChange: () => void;
  onSimulateVolumeTrigger: () => void;
  onSimulateIncomingSOS: (type: 'sms' | 'whatsapp' | 'email', payload: string, senderPhone: string) => void;
  onSimulateFaceThreat: () => void;
  monitorIntrusions: boolean;
  hasWhatsAppInstalled: boolean;
  onToggleWhatsApp: () => void;
  batteryPower: number;
  onBatteryPowerChange: (level: number) => void;
  onSimulateIdleLock: () => void;
  onAddLog?: (type: 'info' | 'success' | 'warning' | 'alert', message: string) => void;
}

export default function DeveloperConsole({
  logs,
  onClearLogs,
  onSimulateSpeedChange,
  onSimulateVolumeTrigger,
  onSimulateIncomingSOS,
  onSimulateFaceThreat,
  monitorIntrusions,
  hasWhatsAppInstalled,
  onToggleWhatsApp,
  batteryPower,
  onBatteryPowerChange,
  onSimulateIdleLock,
  onAddLog,
}: DeveloperConsoleProps) {
  const [senderPhone, setSenderPhone] = useState('+155501992');
  const [senderName, setSenderName] = useState('Nana K. Oppong');
  const [customMsg, setCustomMsg] = useState('NanaSOS_DEVICE992_LAT:5.6037_LNG:-0.1870_BAT:88%_+155501992_2026-06-19_INTRUDER_SOS_NEED_BACKUP');
  
  const [customPhone, setCustomPhone] = useState('+155502441');
  const [customFileMsg, setCustomFileMsg] = useState('NanaSOS_DEV031_LAT:37.7749_LNG:-122.4194_BAT:92%_SIM-VODAFONE_FIRE_EMERGENCY');

  const handleExportCSV = () => {
    if (logs.length === 0) return;

    const escapeCSV = (val: string) => {
      if (val === undefined || val === null) return '';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = ['ID', 'Timestamp', 'Type', 'Message'];
    const csvRows = [
      headers.join(','),
      ...logs.map(log => [
        escapeCSV(log.id),
        escapeCSV(log.timestamp),
        escapeCSV(log.type),
        escapeCSV(log.message)
      ].join(','))
    ];
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const filename = `nanasos_telemetry_logs_${new Date().toISOString().slice(0, 10)}.csv`;
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    if (onAddLog) {
      onAddLog('success', `📥 Log collection compiled and exported successfully to user device as CSV: "${filename}"`);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col h-full font-sans shadow-xl">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
        <div>
          <h2 className="text-sm font-black text-amber-500 uppercase tracking-widest flex items-center gap-1.5 leading-none">
            <ToggleRight className="w-5 h-5 text-amber-500 animate-pulse" />
            <span>Developer Hardware Control Panel</span>
          </h2>
          <p className="text-[10px] text-slate-500 mt-1">Simulate sensor parameters, physical triggers and incoming signals</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            disabled={logs.length === 0}
            className="text-[9px] font-bold text-teal-400 hover:text-teal-200 border border-teal-900/40 hover:border-teal-700 disabled:opacity-40 disabled:hover:text-teal-400 disabled:hover:border-teal-900/40 bg-slate-950 px-2.5 py-1.5 rounded flex items-center gap-1.5 transition-all cursor-pointer disabled:pointer-events-none"
            title="Export telemetry logs as a CSV file to your device"
          >
            <Download className="w-3 h-3 text-teal-400 animate-bounce" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={onClearLogs}
            className="text-[9px] font-bold text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700 bg-slate-950 px-2.5 py-1.5 rounded transition-all cursor-pointer"
          >
            Clear Outputs
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 overflow-y-auto pr-1">
        
        {/* Left Side: Sensor Simulation triggers */}
        <div className="space-y-4">
          
          {/* Quick Hardware Toggles */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 space-y-2.5">
            <div className="text-[10px] text-slate-500 uppercase font-black tracking-wider block">Local Hardware States</div>
            
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">Test Phone has WhatsApp Installed</span>
              <button
                onClick={onToggleWhatsApp}
                className={`py-1 px-2.5 rounded text-[10px] font-bold transition-all ${
                  hasWhatsAppInstalled
                    ? 'bg-emerald-600 text-white'
                    : 'bg-rose-950/40 text-rose-400 border border-rose-900/50'
                }`}
              >
                {hasWhatsAppInstalled ? 'Installed' : 'Uninstalled'}
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div className="flex flex-col">
                <span className="text-slate-300 font-medium col-span-2">Monitor Intrusions (Face detection)</span>
                <span className="text-[9px] text-slate-500 col-span-2 leading-none">Activate from home screen toggle first</span>
              </div>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${monitorIntrusions ? 'bg-indigo-950 text-indigo-400 border border-indigo-900/40 animate-pulse' : 'bg-slate-900 text-slate-500'}`}>
                {monitorIntrusions ? 'ACTIVE' : 'IDLE'}
              </span>
            </div>

            <div className="border-t border-slate-850 pt-2.5 mt-1 space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-medium">Device Battery Level</span>
                <span className={`font-mono font-bold text-[10px] px-2 py-0.5 rounded ${batteryPower < 15 ? 'bg-red-950 text-red-500 border border-red-900/40 animate-pulse font-black' : 'bg-slate-900 text-emerald-400'}`}>
                  {batteryPower}% {batteryPower < 15 ? '(CRITICAL)' : ''}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Battery className={`w-4 h-4 shrink-0 ${batteryPower < 15 ? 'text-red-500 animate-pulse' : 'text-slate-400'}`} />
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={batteryPower}
                  onChange={(e) => onBatteryPowerChange(parseInt(e.target.value) || 100)}
                  className="flex-1 accent-red-600 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
              <div className="flex gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => onBatteryPowerChange(4)}
                  className="bg-purple-950/40 hover:bg-purple-950/60 text-[9px] text-purple-400 font-mono py-1 px-2 rounded border border-purple-900/30 transition-all cursor-pointer active:scale-95"
                >
                  Set 4% (Shutdown)
                </button>
                <button
                  type="button"
                  onClick={() => onBatteryPowerChange(12)}
                  className="bg-red-950/40 hover:bg-red-950/60 text-[9px] text-red-400 font-mono py-1 px-2 rounded border border-red-900/30 transition-all cursor-pointer active:scale-95"
                >
                  Set 12% (Trigger)
                </button>
                <button
                  type="button"
                  onClick={() => onBatteryPowerChange(85)}
                  className="bg-slate-900 hover:bg-slate-850 text-[9px] text-slate-400 font-mono py-1 px-2 rounded border border-slate-850 transition-all cursor-pointer active:scale-95"
                >
                  Set 85% (Normal)
                </button>
              </div>
            </div>
          </div>

          {/* Trigger Triggers */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 space-y-3">
            <div className="text-[10px] text-slate-500 uppercase font-black tracking-wider block">Simulate Sensor Actions</div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={onSimulateSpeedChange}
                className="bg-rose-950/40 hover:bg-rose-950/60 border border-rose-900/60 hover:border-rose-500/50 text-rose-400 font-bold text-[11px] p-2.5 rounded-lg flex flex-col items-center justify-center gap-1 transition-all shadow active:scale-95 text-center leading-tight"
                title="Simulates sudden deceleration (e.g. car crash) to activate check-in prompt"
              >
                <AlertTriangle className="w-4 h-4 text-rose-500 animate-bounce" />
                <span>Simulate Crash / Speed change</span>
              </button>

              <button
                onClick={onSimulateVolumeTrigger}
                className="bg-amber-950/30 hover:bg-amber-950/50 border border-amber-900/60 hover:border-amber-500/40 text-amber-400 font-bold text-[11px] p-2.5 rounded-lg flex flex-col items-center justify-center gap-1 transition-all shadow active:scale-95 text-center leading-tight"
                title="Trigger silent covert listener by simulating physical hardware volume button holds"
              >
                <Key className="w-4 h-4 text-amber-500 animate-pulse" />
                <span>Simulate Covert Volume Key</span>
              </button>
            </div>

            <button
              onClick={onSimulateFaceThreat}
              disabled={!monitorIntrusions}
              className={`w-full font-bold text-[11px] p-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all shadow active:scale-95 ${
                monitorIntrusions
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  : 'bg-slate-800/40 text-slate-500 cursor-not-allowed border border-slate-850'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Simulate Facial Threat Capture (Intruder)</span>
            </button>

            <button
              onClick={onSimulateIdleLock}
              className="w-full bg-purple-950/45 hover:bg-purple-950/65 border border-purple-900 hover:border-purple-500/50 text-purple-400 font-bold text-[11px] p-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all shadow active:scale-95"
              title="Instantly trigger the 5-minute inactivity lock screen timeout for testing"
            >
              <ShieldAlert className="w-4 h-4 text-purple-500 animate-pulse" />
              <span>Simulate 5m Idle Timeout Lock</span>
            </button>
          </div>

        </div>

        {/* Right Side: Receiver Simulator triggers */}
        <div className="space-y-4">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 space-y-3">
            <div className="text-[10px] text-slate-500 uppercase font-black tracking-wider block">Inject Simulated Incoming SOS SMS</div>
            
            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] text-slate-500 block mb-0.5">Sender Phone</label>
                  <input
                    type="text"
                    value={customPhone}
                    onChange={(e) => setCustomPhone(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-1 font-mono text-[10px] text-white"
                  />
                </div>
                <div>
                  <label className="text-[9px] text-slate-500 block mb-0.5">Title / Suffix</label>
                  <span className="w-full bg-slate-900 border border-slate-800 rounded p-1 font-mono text-[10px] text-slate-400 block truncate">
                    NanaSOS payload
                  </span>
                </div>
              </div>

              <div>
                <label className="text-[9px] text-slate-500 block mb-0.5">Payload Content (starts with NanaSOS)</label>
                <textarea
                  value={customFileMsg}
                  onChange={(e) => setCustomFileMsg(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 font-mono text-[10px] text-white h-12 mb-1 resize-none"
                />
              </div>

              <div className="flex gap-1.5">
                <button
                  onClick={() => onSimulateIncomingSOS('sms', customFileMsg, customPhone)}
                  className="flex-1 bg-emerald-650 hover:bg-emerald-700 text-white font-bold text-[10px] py-1.5 rounded flex items-center justify-center gap-1 transition-all"
                >
                  <Send className="w-3 h-3" />
                  <span>Send SMS Alert</span>
                </button>
                <button
                  onClick={() => onSimulateIncomingSOS('whatsapp', customFileMsg, customPhone)}
                  className="flex-1 bg-sky-600 hover:bg-sky-700 text-white font-bold text-[10px] py-1.5 rounded flex items-center justify-center gap-1 transition-all"
                >
                  <Send className="w-3 h-3" />
                  <span>Send WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Dynamic Terminal output logger */}
      <div className="mt-4 border-t border-slate-850 pt-3 flex-1 min-h-[150px] flex flex-col bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono">
        <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 mb-2">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-ping" />
            <span>Transmissions Feed & Audio Streams</span>
          </span>
          <span className="text-[8px] text-slate-600">UNBATCHED RATE: IMMEDIATE</span>
        </div>
        <div className="flex-1 overflow-y-auto text-[10px] space-y-1.5 pr-1 text-slate-400 max-h-[160px] scrollbar-thin">
          {logs.map((log) => {
            let color = 'text-slate-400';
            if (log.type === 'success') color = 'text-teal-400 font-semibold';
            if (log.type === 'warning') color = 'text-amber-400';
            if (log.type === 'alert') color = 'text-rose-500 font-extrabold flex items-center gap-1 border-l-2 border-rose-600 pl-1.5 bg-rose-950/20';

            return (
              <div key={log.id} className={`${color} leading-normal break-all`}>
                <span className="text-[8px] text-slate-600 font-normal mr-1 select-none">[{log.timestamp}]</span>
                <span>{log.message}</span>
              </div>
            );
          })}
          {logs.length === 0 && (
            <div className="text-[9px] text-slate-650 text-center py-10 italic">Console idle. Trigger any emergency on the phone simulator to stream.</div>
          )}
        </div>
      </div>
    </div>
  );
}
