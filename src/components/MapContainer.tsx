import { useState } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { MapPin, Navigation, Orbit, ShieldAlert } from 'lucide-react';

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

interface MapContainerProps {
  gps: { lat: number; lng: number };
  markers?: Array<{ lat: number; lng: number; title: string; type?: string }>;
  destination?: { lat: number; lng: number };
  mapId?: string;
  zoom?: number;
}

export default function MapContainer({
  gps,
  markers = [],
  destination,
  zoom = 14,
}: MapContainerProps) {
  const [mapType, setMapType] = useState<'roadmap' | 'satellite' | 'hybrid' | 'traffic'>('roadmap');

  const allMarkers = [
    { lat: gps.lat, lng: gps.lng, title: 'Your Location', type: 'user' },
    ...markers,
  ];

  if (!hasValidKey) {
    // Elegant, highly interactive simulated map dashboard representing Google Maps Advanced Features
    return (
      <div className="relative w-full h-[320px] rounded-xl overflow-hidden bg-slate-900 border border-slate-700/50 shadow-inner flex flex-col font-sans">
        {/* Sky / Grid Canvas Simulator */}
        <div className="absolute inset-0 bg-slate-950 bg-[radial-gradient(#1e293b_1px,transparent_1.5px)] [background-size:16px_16px] overflow-hidden flex items-center justify-center">
          {/* Custom simulated satellite view overlay */}
          {mapType === 'satellite' && (
            <div className="absolute inset-0 bg-teal-950/20 mix-blend-overlay border-[60px] border-emerald-950/30 filter blur-xl animate-pulse" />
          )}

          {/* Grid outline simulation of roadways */}
          <svg className="absolute inset-0 w-full h-full text-slate-800/40 opacity-70 pointer-events-none">
            {/* Main roads */}
            <line x1="0" y1="160" x2="100%" y2="160" stroke="#334155" strokeWidth="8" />
            <line x1="200" y1="0" x2="200" y2="100%" stroke="#334155" strokeWidth="8" />
            {/* Secondary diagonal routes */}
            <line x1="0" y1="0" x2="100%" y2="100%" stroke="#1e293b" strokeWidth="4" />
            <line x1="0" y1="100%" x2="100%" y2="0" stroke="#1e293b" strokeWidth="4" />

            {/* Simulated route direction line if destination exists */}
            {destination && (
              <path
                d="M 120 220 Q 200 160, 280 80 T 360 120"
                fill="transparent"
                stroke="#06b6d4"
                strokeWidth="5"
                strokeDasharray="4 6"
                className="animate-[dash_2s_linear_infinite]"
              />
            )}
          </svg>

          {/* Simulated radar pulse from caller location */}
          <div className="absolute left-[35%] top-[50%] w-24 h-24 border border-rose-500 rounded-full animate-ping opacity-35" />
          <div className="absolute left-[35%] top-[50%] w-12 h-12 border border-rose-400 rounded-full animate-ping opacity-60" />

          {/* Interactive instruction overlays */}
          <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur border border-slate-700/60 text-[11px] font-medium text-slate-300 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 shadow-lg">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            <span>Simulated Google Maps Live View</span>
          </div>

          <div className="absolute top-3 right-3 flex gap-1 bg-slate-900/90 backdrop-blur p-0.5 border border-slate-700/60 rounded-lg shadow-lg">
            {(['roadmap', 'satellite', 'traffic'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setMapType(t)}
                className={`text-[9px] font-bold px-2 py-1 rounded capitalize transition-all ${
                  mapType === t
                    ? 'bg-amber-500 text-slate-950 font-extrabold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Custom vector markers rendering */}
          <div className="absolute inset-0 pointer-events-none">
            {allMarkers.map((marker, idx) => {
              // Calculate simulated coordinate offsets based on real-ish cords
              const xPercent = 35 + (idx * 25) % 50;
              const yPercent = 50 - (idx * 20) % 40;

              return (
                <div
                  key={idx}
                  style={{ left: `${xPercent}%`, top: `${yPercent}%` }}
                  className="absolute transform -translate-x-1/2 -translate-y-full flex flex-col items-center group pointer-events-auto cursor-pointer"
                >
                  <div className="relative">
                    <MapPin
                      className={`w-8 h-8 ${
                        marker.type === 'user' ? 'text-rose-500 animate-bounce' : 'text-emerald-500 animate-pulse'
                      } filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]`}
                    />
                    <div
                      className={`absolute inset-0 w-2.5 h-2.5 rounded-full ${
                        marker.type === 'user' ? 'bg-rose-200' : 'bg-emerald-200'
                      } m-auto`}
                    />
                  </div>
                  <div className="bg-slate-950 text-white border border-slate-700 text-[10px] py-0.5 px-2 rounded-md shadow-md mt-1 font-semibold flex items-center gap-1 whitespace-nowrap">
                    {marker.type === 'user' ? (
                      <span className="w-1.5 h-1.5 bg-rose-500 rounded-full inline-block animate-ping" />
                    ) : (
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block" />
                    )}
                    {marker.title}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Setup Widget */}
          <div className="absolute bottom-3 left-3 right-3 bg-slate-950/95 backdrop-blur-sm border border-slate-800/80 p-2.5 rounded-lg flex flex-col gap-1 text-[11px] text-slate-400">
            <div className="flex justify-between items-center text-slate-200 font-medium">
              <span className="flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                GPS Coordinates Extracted
              </span>
              <span className="text-amber-400 font-mono text-[10px]">
                {gps.lat.toFixed(4)}°N, {gps.lng.toFixed(4)}°W
              </span>
            </div>
            <p className="leading-tight text-[10px] text-slate-500">
              For live production mapping, add a <b>GOOGLE_MAPS_PLATFORM_KEY</b> secret.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Live Map Component if API_KEY is set
  return (
    <APIProvider apiKey={API_KEY} version="weekly">
      <div className="w-full h-[320px] rounded-xl overflow-hidden shadow-md border border-slate-200/60 relative">
        <Map
          defaultCenter={gps}
          defaultZoom={zoom}
          mapId="NANA_SOS_MAP"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          {allMarkers.map((marker, index) => (
            <AdvancedMarker key={index} position={{ lat: marker.lat, lng: marker.lng }}>
              <Pin
                background={marker.type === 'user' ? '#f43f5e' : '#10b981'}
                borderColor="#ffffff"
                glyphColor="#ffffff"
              />
            </AdvancedMarker>
          ))}
        </Map>
      </div>
    </APIProvider>
  );
}
