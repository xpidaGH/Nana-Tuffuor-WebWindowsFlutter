import { useState } from 'react';
import { ShieldCheck, BookOpen, Settings, CheckCircle, HelpCircle, XCircle, Users, Search, Plus, Trash2, Camera, Mic } from 'lucide-react';
import { EmergencyType, Contact, GeneralSettings } from '../types';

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
  const [searchQuery, setSearchQuery] = useState('');
  const [newContact, setNewContact] = useState({ name: '', phone: '', email: '', whatsApp: '' });
  const [showAddContact, setShowAddContact] = useState(false);

  // Active Alert Simulation states
  const [isAlerting, setIsAlerting] = useState(false);
  const [simulatedPhotosSent, setSimulatedPhotosSent] = useState<string[]>([]);
  const [simulatedAudioStatus, setSimulatedAudioStatus] = useState<string>('');

  const triggerSOS = () => {
    setIsAlerting(true);
    addLog('alert', `Initializing ${title} Protocol ...`);

    // 1. Build Custom Message String
    const formattedGPS = `LAT:${gps.lat.toFixed(6)}_LNG:${gps.lng.toFixed(6)}`;
    const customMessage = `NanaSOS_${globalSettings.deviceId}_${formattedGPS}_BAT:${batteryPower}%_${simNumber}_${dateTime}_${predefinedText}`.replace(/\s+/g, '_');

    addLog('info', `Constructed NanaSOS Payload: ${customMessage}`);

    // Log the transmission targets
    contacts.forEach((c) => {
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
    const item: Contact = {
      id: Math.random().toString(),
      ...newContact,
      whatsApp: newContact.whatsApp || newContact.phone,
    };
    setContacts([...contacts, item]);
    setNewContact({ name: '', phone: '', email: '', whatsApp: '' });
    setShowAddContact(false);
    addLog('success', `Added new respondent contact: ${item.name}`);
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
            <div className="bg-slate-900 p-3 rounded-lg border border-slate-700/60 space-y-2.5 text-xs">
              <h4 className="font-semibold text-slate-200">New Contact details</h4>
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
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowAddContact(false)}
                  className="px-2 py-1 bg-slate-800 text-slate-400 rounded hover:bg-slate-700 text-[10px]"
                >
                  Cancel
                </button>
                <button
                  onClick={addNewContactHandler}
                  className="px-3 py-1 bg-emerald-650 hover:bg-emerald-700 text-white font-bold rounded text-[10px]"
                >
                  Save
                </button>
              </div>
            </div>
          )}

          <div className="space-y-1.5 max-h-[180px] overflow-y-auto">
            {filteredContacts.map((c) => (
              <div
                key={c.id}
                className="bg-slate-900/60 border border-slate-800 p-2 rounded-lg flex justify-between items-center text-[11px]"
              >
                <div>
                  <div className="font-bold text-slate-200">{c.name}</div>
                  <div className="text-slate-400 font-mono">
                    📞 {c.phone} | WA {c.whatsApp}
                  </div>
                  <div className="text-slate-400 font-mono">✉️ {c.email}</div>
                </div>
                <button onClick={() => removeContact(c.id)} className="text-rose-500 hover:text-rose-400 p-1">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'content' && (
        <div className="flex-1 overflow-y-auto space-y-4">
          {/* Preset Editable Box */}
          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl space-y-2">
            <label className="text-xs font-bold text-slate-400 block tracking-wider uppercase">Predefined Text Message</label>
            <textarea
              value={predefinedText}
              onChange={(e) => setPredefinedText(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-white h-20 focus:outline-none focus:border-rose-500 font-mono tracking-wide leading-relaxed resize-none"
            />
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
              {simulatedAudioStatus && (
                <div className="text-[9px] text-slate-400 text-center font-mono">{simulatedAudioStatus}</div>
              )}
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
