import { useState } from 'react';
import { HelpCircle, Folder, FileText, ChevronRight, ChevronDown, Phone, Map, Shield, PlayCircle, ToggleRight, XCircle, FileImage, Volume, Navigation } from 'lucide-react';
import MapContainer from './MapContainer';
import { FileItem } from '../types';

interface ReceiveEmergenciesSubPageProps {
  gps: { lat: number; lng: number };
  folders: FileItem[];
  sosSenders: Array<{ phone: string; name: string; deviceId: string; lastMessage: string; gps: { lat: number; lng: number } }>;
  onBack: () => void;
  onClose: () => void;
  addLog: (type: 'info' | 'success' | 'warning' | 'alert', message: string) => void;
  lang: string;
  t: (key: string) => string;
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
}: ReceiveEmergenciesSubPageProps) {
  const [selectedSenderIdx, setSelectedSenderIdx] = useState<number | null>(null);
  const [showCallCollect, setShowCallCollect] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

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

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-4 relative select-none">
      {/* Header */}
      <div className="flex justify-between items-center bg-slate-950 px-4 py-3 rounded-xl border border-slate-800 shadow-md mb-4">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400 animate-pulse" />
          <h2 className="text-sm font-black uppercase text-emerald-400 tracking-wider">Receive Emergencies</h2>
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
        <div className="bg-slate-950/90 border border-emerald-500/30 p-3.5 rounded-xl mb-4 text-xs space-y-2">
          <h3 className="font-bold text-emerald-400">Receive Monitoring Protocol</h3>
          <p className="text-slate-300 leading-relaxed">
            When <b>Receive Emergencies</b> is enabled in configurations, the app dynamically handles incoming SMS/WhatsApp triggers.
          </p>
          <ul className="list-disc pl-4 text-slate-400 space-y-1">
            <li><b>Storage selection:</b> Checks system parameters to save data to the drive with superior free bytes.</li>
            <li><b>Path nomenclature:</b> Saves media dynamically inside: <code>NanaSOS + Timestamp</code> folder.</li>
            <li><b>Priority interrupts:</b> Dispatches high-profile alarm beeps to wake up the system instantly.</li>
          </ul>
        </div>
      )}

      {/* Main Multi-grid Body: Tree View and Senders List */}
      <div className="flex-1 min-h-0 flex flex-col gap-4 overflow-y-auto mb-4">
        {/* Memory Tree View */}
        <div className="bg-slate-950/85 border border-slate-800 h-[140px] rounded-xl p-3 flex flex-col">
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
          <span className="text-[9px] uppercase font-black tracking-wider text-slate-500 mb-2 block">
            Select Incoming SOS Signal
          </span>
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

      {/* Google Map overlay modal */}
      {showMapModal && currentSelectedSOS && (
        <div className="absolute inset-0 bg-slate-950 z-50 flex flex-col p-4 animate-[fadeIn_0.2s_ease-out]">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <Map className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-bold text-slate-200">SOS Location Track: {currentSelectedSOS.name}</h3>
            </div>
            <button
              onClick={() => setShowMapModal(false)}
              className="text-slate-400 hover:text-slate-200 p-1 bg-slate-900 border border-slate-800 rounded"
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

      {/* Page Action rows */}
      <div className="mt-auto pt-4 border-t border-slate-800 flex gap-2.5 bg-slate-900">
        <button
          onClick={handleCallCollect}
          disabled={selectedSenderIdx === null}
          className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-800 disabled:text-slate-500 disabled:border-slate-850 font-extrabold text-xs py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow active:scale-[0.98] transition-all"
        >
          <Phone className="w-3.5 h-3.5" />
          <span>Call Collect</span>
        </button>
        <button
          onClick={handleShowMap}
          disabled={selectedSenderIdx === null}
          className="flex-1 bg-teal-650 hover:bg-teal-700 disabled:bg-slate-800 disabled:text-slate-500 disabled:border-slate-850 font-extrabold text-xs py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow active:scale-[0.98] transition-all"
        >
          <Map className="w-3.5 h-3.5" />
          <span>Google Map</span>
        </button>
        <button
          onClick={onBack}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs py-3 px-3.5 rounded-xl border border-slate-700 transition"
        >
          {t('back')}
        </button>
      </div>
    </div>
  );
}
