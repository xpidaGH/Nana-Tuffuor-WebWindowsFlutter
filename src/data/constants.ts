import { Contact, GeneralSettings, FileItem, RecentAlert } from '../types';

export const EMERGENCY_PALETTES = [
  { name: 'SOS Yellow', fg: '000000', bg: 'facc15', label: 'SOS High-Vis Yellow', desc: 'Industry-standard warning high-contrast (Black on Yellow)' },
  { name: 'Danger Red', fg: 'ffffff', bg: 'dc2626', label: 'Danger Beacon Crimson', desc: 'Emergency response beacon (White on Red)' },
  { name: 'SAR Orange', fg: '000000', bg: 'f97316', label: 'Search & Rescue Orange', desc: 'Extreme weather SAR visibility (Black on Orange)' },
  { name: 'Cyan Signal', fg: '083344', bg: '22d3ee', label: 'Signal Cyan Highlight', desc: 'High-frequency night illumination (Dark Cyan on Cyan)' },
  { name: 'Toxic Volt', fg: '000000', bg: 'a3e635', label: 'Toxic Biohazard Volt', desc: 'Toxic advisory daylight contrast (Black on Volt Green)' },
  { name: 'Night Ops', fg: 'ffffff', bg: '000000', label: 'Tactical Matte Black', desc: 'Military-grade absolute dark contrast (White on Black)' },
  { name: 'Navy Alert', fg: 'ffffff', bg: '1d4ed8', label: 'Deep Blue Advisory', desc: 'Civilian warning signal (White on Blue)' },
  { name: 'Daylight Mono', fg: '000000', bg: 'ffffff', label: 'Absolute Mono', desc: 'Standard high-reflection contrast (Black on White)' }
];

export const DEFAULT_CONTACTS: Contact[] = [
  { id: '1', name: 'Nana K. Oppong', phone: '+233244112233', email: 'oppong@grandrespond.org', whatsApp: '+233244111222', group: 'Family', quickAction: 'location', lastContacted: '2026-06-21T18:00:00-07:00', alertFrequency: 14, tags: ['Primary', 'Uncle'] },
  { id: '2', name: 'Dr. Evelyn Mensah', phone: '+233204998877', email: 'mensah.evelyn@healthrescue.com', whatsApp: '+233204998877', group: 'Emergency Services', quickAction: 'call', lastContacted: '2026-06-22T04:19:00-07:00', alertFrequency: 8, tags: ['On-Call', 'Physician'] },
  { id: '3', name: 'Inspector Arthur', phone: '+233271100223', email: 'arthur.crimesec@police.gov', whatsApp: '+233271100223', group: 'Police', quickAction: 'sms', lastContacted: '2026-06-19T10:30:00-07:00', alertFrequency: 2, tags: ['Station-1', 'Liaison'] },
];

export const DEFAULT_SETTINGS: GeneralSettings = {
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
    duress: 'DURESS LOCK/UNLOCK TRANSITION RECORDED. SILENT AUTOMATED SOS ACTIVE.',
  },
  userEmail: 'tuffuornana@gmail.com',
  userWhatsApp: '+233 24 412 8901',
  pictureInterval: 6, // 6 seconds
  respondents: [],
  silentSms: false,
  enabledGroups: ['Family', 'Emergency Services', 'Police', 'Other'],
  panicMode: false,
  limitGpsOnLowBattery: true,
  gpsLowBatteryInterval: 30, // Default 30s instead of normal high-frequency
  disableRadiosOnLowBattery: true,
  doubleTapStatusBarToSos: false,
  silentGpsUpdates: false,
  lockScreenTimeout: true,
  autoSendSmsDuress: false,
  powerSaveScheduleEnabled: false,
  powerSaveScheduleStartHour: 22,
  powerSaveScheduleEndHour: 6,
  adaptiveDrainEnabled: false,
  adaptiveDrainGpsInterval: 45,
  adaptiveDrainRadioThrottled: false,
  adaptiveDrainPrediction: 'Awaiting first AI optimization telemetry...',
  adaptiveDrainTimeline: 'N/A',
  adaptiveDrainLastCalculated: '',
  sosStyle: 'Pulsing Red'
};

export const getInitialRecentAlerts = (): RecentAlert[] => [
  {
    id: 'hist-1',
    timestamp: new Date(Date.now() - 3600000 * 4).toLocaleString(),
    type: 'MEDICAL',
    title: 'Medical Distress Alert',
    outcome: 'Completed (Ambulance Arrived)',
    phone: '+233 24 551 2942',
    sender: 'Self (Triggered manually)',
    gps: { lat: 5.6042, lng: -0.1872 }
  },
  {
    id: 'hist-2',
    timestamp: new Date(Date.now() - 3600000 * 24).toLocaleString(),
    type: 'INTRUDER',
    title: 'Intruder Threat Detected',
    outcome: 'Suppressed / Danger Passed',
    phone: '+233 24 412 8901',
    sender: 'AI Camera Vision Trigger',
    gps: { lat: 5.6052, lng: -0.1895 }
  },
  {
    id: 'hist-3',
    timestamp: new Date(Date.now() - 3600000 * 48).toLocaleString(),
    type: 'ASSAULT',
    title: 'Silent Volume Hardware Override',
    outcome: 'Dispatched (Respondents Alerted)',
    phone: '+233 20 882 1109',
    sender: 'External Covert Trigger',
    gps: { lat: 5.6011, lng: -0.1840 }
  }
];

export const INITIAL_FOLDERS: FileItem[] = [
  {
    id: 'root-nanados',
    name: 'NanaSOS_Memory_Root',
    type: 'folder',
    path: '/assets/nanasos',
    children: [
      { id: 'guide', name: 'NanaSOS_Installation_Manifest.txt', type: 'file', path: '/assets/nanasos/manifest.txt', size: '2 KB' }
    ]
  }
];

export const SHIELD_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="%232dd4bf" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;

export const DANGER_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="%23f43f5e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
