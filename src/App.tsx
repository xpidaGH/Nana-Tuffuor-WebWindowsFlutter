import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldAlert, BookOpen, Settings, Info, ChevronRight, CheckSquare, BellRing, PhoneCall,
  AlertTriangle, Navigation, Battery, Smartphone, SmartphoneNfc, Wifi, Bluetooth, Languages,
  HelpCircle, VolumeX, RefreshCw, XCircle, Users, Check, ExternalLink, ShieldCheck, Camera, HelpCircle as HelpIcon,
  Phone, PhoneOff, User, Music, Clock, Calendar, MicOff, Volume2, BarChart2, Activity, Plus, Trash2, Edit2, Search,
  MoreVertical, Zap, Download, Upload, Pin, PinOff, Mail, History, QrCode, FileJson
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  AreaChart,
  Area,
  LineChart,
  Line
} from 'recharts';
import {
  Contact, PredefinedMessages, GeneralSettings, FileItem, DeviceMode, ScreenType, EmergencyType, LogEntry, RecentAlert
} from './types';
import { i18nTranslations, languagesList } from './data/i18n';
import jsQR from 'jsqr';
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

  // Predefined contact list with localStorage persistence
  const [contacts, setContacts] = useState<Contact[]>(() => {
    const saved = localStorage.getItem('nanasos_contacts_list');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback to default list below
      }
    }
    return [
      { id: '1', name: 'Nana K. Oppong', phone: '+233244112233', email: 'oppong@grandrespond.org', whatsApp: '+233244111222', group: 'Family', quickAction: 'location', lastContacted: '2026-06-21T18:00:00-07:00', alertFrequency: 14, tags: ['Primary', 'Uncle'] },
      { id: '2', name: 'Dr. Evelyn Mensah', phone: '+233204998877', email: 'mensah.evelyn@healthrescue.com', whatsApp: '+233204998877', group: 'Emergency Services', quickAction: 'call', lastContacted: '2026-06-22T04:19:00-07:00', alertFrequency: 8, tags: ['On-Call', 'Physician'] },
      { id: '3', name: 'Inspector Arthur', phone: '+233271100223', email: 'arthur.crimesec@police.gov', whatsApp: '+233271100223', group: 'Police', quickAction: 'sms', lastContacted: '2026-06-19T10:30:00-07:00', alertFrequency: 2, tags: ['Station-1', 'Liaison'] },
    ];
  });

  useEffect(() => {
    localStorage.setItem('nanasos_contacts_list', JSON.stringify(contacts));
  }, [contacts]);

  // Contact Pinning and Context Menu States
  const [pinnedContactIds, setPinnedContactIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('nanasos_pinned_contacts_list');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('nanasos_pinned_contacts_list', JSON.stringify(pinnedContactIds));
  }, [pinnedContactIds]);

  const [contactContextMenu, setContactContextMenu] = useState<{
    contact: Contact;
    clientX: number;
    clientY: number;
  } | null>(null);

  const [historySelectedContact, setHistorySelectedContact] = useState<Contact | null>(null);

  // Contact Form Popup dialog states
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [contactFormName, setContactFormName] = useState('');
  const [contactFormPhone, setContactFormPhone] = useState('');
  const [contactFormEmail, setContactFormEmail] = useState('');
  const [contactFormWhatsApp, setContactFormWhatsApp] = useState('');
  const [contactFormGroup, setContactFormGroup] = useState<string>('Family');
  const [customGroupInput, setCustomGroupInput] = useState('');
  const [quickContactSearch, setQuickContactSearch] = useState('');
  const [quickContactSortBy, setQuickContactSortBy] = useState<'none' | 'name' | 'group' | 'lastContacted' | 'alertFrequency'>('none');
  const [contactFormQuickAction, setContactFormQuickAction] = useState<'location' | 'call' | 'sms' | 'none'>('none');
  const [activeQuickActionCardId, setActiveQuickActionCardId] = useState<string | null>(null);
  const [deleteConfirmContact, setDeleteConfirmContact] = useState<Contact | null>(null);
  const [qrShareContact, setQrShareContact] = useState<Contact | null>(null);
  const [selectedGroupFilter, setSelectedGroupFilter] = useState<string>('All');
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>(['High', 'Medium', 'Low']);
  const [isPriorityDropdownOpen, setIsPriorityDropdownOpen] = useState(false);
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [isBulkAssignModalOpen, setIsBulkAssignModalOpen] = useState(false);

  // New telemetry metrics input states for contacts
  const [contactFormAlertFrequency, setContactFormAlertFrequency] = useState<number>(0);
  const [contactFormLastContacted, setContactFormLastContacted] = useState<string>('');

  // QR Scan Reader states
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [qrScanError, setQrScanError] = useState<string | null>(null);
  const scannerVideoRef = useRef<HTMLVideoElement | null>(null);
  const scannerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const scannerStreamRef = useRef<MediaStream | null>(null);
  const scannerAnimationRef = useRef<number | null>(null);

  // Parse contact card data (vCard, simple JSON, block text etc)
  const parseQRData = (data: string) => {
    let name = '';
    let phone = '';
    let email = '';

    if (data.includes('BEGIN:VCARD')) {
      const lines = data.split(/\r?\n/);
      for (const line of lines) {
        if (line.startsWith('FN:')) {
          name = line.slice(3).trim();
        } else if (line.startsWith('TEL:')) {
          phone = line.slice(4).trim();
        } else if (line.startsWith('EMAIL:')) {
          email = line.slice(6).trim();
        } else if (line.includes(':') && (line.toUpperCase().includes('FN') || line.toUpperCase().includes('TEL') || line.toUpperCase().includes('EMAIL'))) {
          // Handle fields like TEL;TYPE=CELL:+233...
          const colonIdx = line.indexOf(':');
          const keyRaw = line.substring(0, colonIdx).toUpperCase();
          const val = line.substring(colonIdx + 1).trim();
          if (keyRaw.startsWith('FN') || keyRaw.includes(';FN')) {
            name = val;
          } else if (keyRaw.startsWith('TEL') || keyRaw.includes(';TEL')) {
            phone = val;
          } else if (keyRaw.startsWith('EMAIL') || keyRaw.includes(';EMAIL')) {
            email = val;
          }
        }
      }
    } else {
      // Fallback: If it is simple JSON
      try {
        const obj = JSON.parse(data);
        name = obj.name || obj.fullName || '';
        phone = obj.phone || obj.telephone || obj.tel || '';
        email = obj.email || '';
      } catch (e) {
        // Fallback: If it is text lines with key-value or raw text
        const lines = data.split(/\n/);
        for (const line of lines) {
          const lower = line.toLowerCase();
          const colonIdx = line.indexOf(':');
          if (colonIdx !== -1) {
            const key = lower.substring(0, colonIdx).trim();
            const val = line.substring(colonIdx + 1).trim();
            if (key === 'name' || key === 'fn' || key === 'fullname') {
              name = val;
            } else if (key === 'phone' || key === 'tel' || key === 'telephone') {
              phone = val;
            } else if (key === 'email') {
              email = val;
            }
          }
        }
        // If still empty, maybe it's just plain text or CSV lines
        if (!name && !phone) {
          if (lines.length >= 2) {
            name = lines[0].trim();
            phone = lines[1].trim();
            if (lines[2]) email = lines[2].trim();
          } else {
            name = 'Scanned Contact';
            phone = data.trim();
          }
        }
      }
    }

    return { name, phone, email };
  };

  const startQrScanner = async () => {
    setQrScanError(null);
    setIsQrScannerOpen(true);
    // Wait for the modal dialog viewport elements to render
    setTimeout(async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 480 }, height: { ideal: 480 } }
        });
        scannerStreamRef.current = stream;
        if (scannerVideoRef.current) {
          scannerVideoRef.current.srcObject = stream;
          scannerVideoRef.current.setAttribute("playsinline", "true");
          await scannerVideoRef.current.play();
        }
        
        // Start decoding frame stream
        scannerAnimationRef.current = requestAnimationFrame(tickQrScanner);
      } catch (err) {
        console.error("Error accessing camera for QR scanning:", err);
        setQrScanError("Unable to access front/back camera. Make sure you have authorized camera permissions.");
        addLog('warning', "📷 Failed to trigger camera feed for QR decoding. Please permit camera access.");
      }
    }, 150);
  };

  const stopQrScanner = () => {
    if (scannerAnimationRef.current) {
      cancelAnimationFrame(scannerAnimationRef.current);
      scannerAnimationRef.current = null;
    }
    if (scannerStreamRef.current) {
      scannerStreamRef.current.getTracks().forEach(track => track.stop());
      scannerStreamRef.current = null;
    }
    if (scannerVideoRef.current) {
      scannerVideoRef.current.srcObject = null;
    }
    setIsQrScannerOpen(false);
  };

  const tickQrScanner = () => {
    if (scannerVideoRef.current && scannerVideoRef.current.readyState === scannerVideoRef.current.HAVE_ENOUGH_DATA) {
      const video = scannerVideoRef.current;
      const canvas = scannerCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          
          let decodedResult = null;
          try {
            decodedResult = jsQR(imageData.data, imageData.width, imageData.height, {
              inversionAttempts: "dontInvert",
            });
          } catch (err) {
            console.error("jsQR scan issue: ", err);
          }
          
          if (decodedResult && decodedResult.data) {
            // Stop camera immediately
            stopQrScanner();
            
            // Clear any error states
            setQrScanError(null);

            // Parse and add contact record
            const parsed = parseQRData(decodedResult.data);
            if (parsed.name && parsed.phone) {
              const newId = Math.random().toString(36).substring(2, 9);
              const newContactItem: Contact = {
                id: newId,
                name: parsed.name,
                phone: parsed.phone,
                email: parsed.email || 'covert@rescueops.net',
                whatsApp: parsed.phone,
                group: 'Family',
                quickAction: 'none',
                alertFrequency: 0,
                tags: ['Scanned', 'QR']
              };
              setContacts(prev => [...prev, newContactItem]);
              addLog('success', `📲 Decoded QR successfully! Created new contact: "${parsed.name}" (${parsed.phone}) added to Family group.`);
            } else {
              addLog('warning', "⚠️ Unable to parse valid Name or Phone details from decoded contact QR.");
            }
            return;
          }
        }
      }
    }
    // Loop
    scannerAnimationRef.current = requestAnimationFrame(tickQrScanner);
  };

  // Safe scanner component unmount cleanup
  useEffect(() => {
    return () => {
      if (scannerStreamRef.current) {
        scannerStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (scannerAnimationRef.current) {
        cancelAnimationFrame(scannerAnimationRef.current);
      }
    };
  }, []);

  // Profile photo camera states
  const [contactFormProfilePhoto, setContactFormProfilePhoto] = useState<string>('');
  const [contactFormTags, setContactFormTags] = useState<string[]>([]);
  const [tagInputText, setTagInputText] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 300 }, height: { ideal: 300 }, facingMode: 'user' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      addLog('warning', "📷 Failed to access camera. Please confirm camera permissions in your browser.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 150;
      canvas.height = 150;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, 150, 150);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setContactFormProfilePhoto(dataUrl);
        addLog('success', "📷 Contact profile photo captured successfully using camera!");
        stopCamera();
      }
    }
  };

  // Close camera on modal close
  useEffect(() => {
    if (!isContactModalOpen) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      setIsCameraActive(false);
    }
  }, [isContactModalOpen]);

  const openAddContactModal = () => {
    setEditingContact(null);
    setContactFormName('');
    setContactFormPhone('');
    setContactFormEmail('');
    setContactFormWhatsApp('');
    setContactFormGroup('Family');
    setCustomGroupInput('');
    setContactFormQuickAction('none');
    setContactFormProfilePhoto('');
    setContactFormTags([]);
    setTagInputText('');
    setContactFormAlertFrequency(0);
    setContactFormLastContacted('');
    setIsContactModalOpen(true);
  };

  const openEditContactModal = (contact: Contact) => {
    setEditingContact(contact);
    setContactFormName(contact.name);
    setContactFormPhone(contact.phone);
    setContactFormEmail(contact.email || '');
    setContactFormWhatsApp(contact.whatsApp || '');
    setContactFormQuickAction(contact.quickAction || 'none');
    setContactFormProfilePhoto(contact.profilePhoto || '');
    setContactFormTags(contact.tags || []);
    setTagInputText('');
    setContactFormAlertFrequency(contact.alertFrequency || 0);
    setContactFormLastContacted(contact.lastContacted || '');
    
    const defaults = ['Family', 'Emergency Services', 'Police', 'Other'];
    if (defaults.includes(contact.group || '')) {
      setContactFormGroup(contact.group || 'Family');
      setCustomGroupInput('');
    } else {
      setContactFormGroup('__CUSTOM__');
      setCustomGroupInput(contact.group || '');
    }
    
    setIsContactModalOpen(true);
  };

  const handleSaveContact = () => {
    if (!contactFormName.trim() || !contactFormPhone.trim()) {
      alert('Contact Name and Phone number are required.');
      return;
    }

    const finalGroup = contactFormGroup === '__CUSTOM__'
      ? (customGroupInput.trim() || 'Other')
      : contactFormGroup;

    // Auto-enable newly created custom group in active settings list so it is immediately operational
    if (finalGroup && settings.enabledGroups && !settings.enabledGroups.includes(finalGroup)) {
      setSettings(prev => ({
        ...prev,
        enabledGroups: [...(prev.enabledGroups || []), finalGroup]
      }));
    }

    if (editingContact) {
      // Modify existing
      setContacts(prev => prev.map(c => c.id === editingContact.id ? {
        ...c,
        name: contactFormName.trim(),
        phone: contactFormPhone.trim(),
        email: contactFormEmail.trim(),
        whatsApp: contactFormWhatsApp.trim() || contactFormPhone.trim(),
        group: finalGroup,
        quickAction: contactFormQuickAction,
        profilePhoto: contactFormProfilePhoto,
        alertFrequency: contactFormAlertFrequency,
        lastContacted: contactFormLastContacted || undefined,
        tags: contactFormTags
      } : c));
      addLog('success', `👤 Emergency contact details updated: "${contactFormName}" under group "${finalGroup}"`);
    } else {
      // Create new
      const newId = Math.random().toString(36).substring(2, 9);
      const newContactItem: Contact = {
        id: newId,
        name: contactFormName.trim(),
        phone: contactFormPhone.trim(),
        email: contactFormEmail.trim() || 'covert@rescueops.net',
        whatsApp: contactFormWhatsApp.trim() || contactFormPhone.trim(),
        group: finalGroup,
        quickAction: contactFormQuickAction,
        profilePhoto: contactFormProfilePhoto,
        alertFrequency: contactFormAlertFrequency,
        lastContacted: contactFormLastContacted || undefined,
        tags: contactFormTags
      };
      setContacts(prev => [...prev, newContactItem]);
      addLog('success', `👤 Registered new emergency responder: "${contactFormName}" (${contactFormPhone}) under group "${finalGroup}" with quick action: ${getQuickActionLabel(contactFormQuickAction)}`);
    }

    setIsContactModalOpen(false);
    setEditingContact(null);
  };

  const handleDeleteContact = (id: string, name: string) => {
    setContacts(prev => prev.filter(c => c.id !== id));
    addLog('warning', `👤 Contact "${name}" was deleted from registered responders.`);
  };

  const handleDownloadContactQR = async (contact: Contact) => {
    try {
      addLog('info', `⏳ Generating downloadable QR Code for "${contact.name}"...`);
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&color=2dd4bf&bgcolor=020617&data=${encodeURIComponent(
        `BEGIN:VCARD\nVERSION:3.0\nFN:${contact.name}\nTEL:${contact.phone || ''}\nEMAIL:${contact.email || ''}\nEND:VCARD`
      )}`;
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${contact.name.replace(/\s+/g, '_')}_QR.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addLog('success', `💾 QR Code downloaded successfully for "${contact.name}".`);
    } catch (error) {
      console.error("Error downloading QR: ", error);
      addLog('warning', `⚠️ Unable to download QR image. Initiating direct file download.`);
      const vcardText = `BEGIN:VCARD\nVERSION:3.0\nFN:${contact.name}\nTEL:${contact.phone || ''}\nEMAIL:${contact.email || ''}\nEND:VCARD`;
      const blob = new Blob([vcardText], { type: 'text/vcard' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${contact.name.replace(/\s+/g, '_')}.vcf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleExportContactsCSV = () => {
    if (contacts.length === 0) {
      addLog('warning', `⚠️ Export cancelled: No emergency contacts are currently registered.`);
      return;
    }

    const escapeCSV = (val: string) => {
      if (val === undefined || val === null) return '';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = ['ID', 'Name', 'Phone', 'Email', 'WhatsApp', 'Group', 'AssignedQuickAction'];
    const csvRows = [
      headers.join(','),
      ...contacts.map(c => [
        escapeCSV(c.id),
        escapeCSV(c.name),
        escapeCSV(c.phone),
        escapeCSV(c.email || ''),
        escapeCSV(c.whatsApp || ''),
        escapeCSV(c.group || ''),
        escapeCSV(c.quickAction || 'none')
      ].join(','))
    ];
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const filename = `nanasos_contacts_backup_${new Date().toISOString().slice(0, 10)}.csv`;
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    addLog('success', `📥 Contacts backup compiled and exported successfully to user device: "${filename}"`);
  };

  const handleExportSelectedContactsJSON = (selectedIds: string[]) => {
    if (selectedIds.length === 0) {
      addLog('warning', `⚠️ Export cancelled: No emergency contacts are currently selected.`);
      return;
    }

    const selectedContacts = contacts.filter(c => selectedIds.includes(c.id));
    const jsonContent = JSON.stringify(selectedContacts, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const filename = `nanasos_contacts_export_${new Date().toISOString().slice(0, 10)}.json`;
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addLog('success', `💾 Exported data for ${selectedContacts.length} selected contacts as JSON: "${filename}"`);
  };

  const getQuickActionLabel = (action?: 'location' | 'call' | 'sms' | 'none') => {
    switch (action) {
      case 'location': return 'Send Live Location';
      case 'call': return 'Call Secure Priority';
      case 'sms': return 'Trigger Silent SMS';
      default: return 'None';
    }
  };

  const handleExecuteQuickAction = (contact: Contact) => {
    const action = contact.quickAction || 'none';
    if (action === 'none') {
      addLog('info', `⚡ No Quick Action assigned to ${contact.name}. Open 'Edit Contact' to link one dynamically.`);
      return;
    }

    if (action === 'location') {
      addLog('success', `📡 [Telemetry Dispatch] Sharing real-time latitude & longitude coordinates with ${contact.name} (${contact.phone}) securely: "LAT: ${gps.lat.toFixed(5)}, LNG: ${gps.lng.toFixed(5)}"`);
    } else if (action === 'call') {
      addLog('success', `📞 [Priority Comm Link] Connecting encrypted voice carrier channel to ${contact.name} (${contact.phone}). Signal level optimal.`);
    } else if (action === 'sms') {
      const customMessage = settings.predefinedMessages.general || 'GENERAL SOS INCIDENT FIRED.';
      addLog('alert', `💬 [Covert Dispatch] Carrier outbound SMS simulation transmitted silently to ${contact.name} (${contact.phone}): "${customMessage}"`);
    }

    // Automatically update last contacted time and increment alert frequency
    setContacts(prev => prev.map(c => {
      if (c.id === contact.id) {
        return {
          ...c,
          lastContacted: new Date().toISOString(),
          alertFrequency: (c.alertFrequency || 0) + 1
        };
      }
      return c;
    }));
  };

  const isPowerSaveScheduleActive = (): boolean => {
    if (!settings.powerSaveScheduleEnabled) return false;
    const currentHour = new Date().getHours();
    const start = settings.powerSaveScheduleStartHour ?? 22;
    const end = settings.powerSaveScheduleEndHour ?? 6;
    if (start <= end) {
      return currentHour >= start && currentHour < end;
    } else {
      return currentHour >= start || currentHour < end;
    }
  };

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
    sosStyle: 'Pulsing Red',
  });

  // Sync settings respondents list with state contacts list
  useEffect(() => {
    setSettings((prev) => ({
      ...prev,
      deviceId,
      respondents: contacts,
    }));
  }, [contacts, deviceId]);

  // Call server-side Gemini adaptive endpoint whenever power/activities shift
  useEffect(() => {
    if (!settings.adaptiveDrainEnabled) return;

    const controller = new AbortController();
    const runOptimization = async () => {
      try {
        const response = await fetch('/api/adaptive-drain/optimize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            battery: batteryPower,
            logs: logs.map(l => l.message),
            isEmergency: !!selectedEmergency,
            mode: deviceMode
          }),
          signal: controller.signal
        });
        if (!response.ok) throw new Error('Failed optimization response');
        const data = await response.json();
        
        setSettings(prev => ({
          ...prev,
          adaptiveDrainGpsInterval: data.recommendedGpsInterval,
          adaptiveDrainRadioThrottled: data.throttleRadio,
          adaptiveDrainPrediction: data.analysis,
          adaptiveDrainTimeline: data.exhaustionTimeline,
          adaptiveDrainLastCalculated: new Date().toLocaleTimeString()
        }));
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.error("Adaptive battery AI correlation error:", err);
        }
      }
    };

    const delay = setTimeout(runOptimization, 500);
    return () => {
      clearTimeout(delay);
      controller.abort();
    };
  }, [settings.adaptiveDrainEnabled, batteryPower, selectedEmergency, deviceMode, logs.length]);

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

  // Live Location Sharing globally available states
  const [liveShareUrl, setLiveShareUrl] = useState<string | null>(null);
  const [shareTimeLeft, setShareTimeLeft] = useState<number>(0);
  const [hasAutoSharedOnLowBattery, setHasAutoSharedOnLowBattery] = useState(false);
  const [hasNotifiedShutdown, setHasNotifiedShutdown] = useState(false);
  const [isVibrating, setIsVibrating] = useState(false);
  const [isIdleLocked, setIsIdleLocked] = useState(false);

  // Fake Call simulation state states & references
  const [fakeCallerName, setFakeCallerName] = useState<string>('Safety Dispatcher');
  const [fakeCallRingtone, setFakeCallRingtone] = useState<string>('Modern');
  const [fakeCallSelectedSchedule, setFakeCallSelectedSchedule] = useState<string>('0');
  const [fakeCallTimePickerTime, setFakeCallTimePickerTime] = useState<string>('');
  const [fakeCallScheduledTime, setFakeCallScheduledTime] = useState<string>('');
  const [isFakeCalling, setIsFakeCalling] = useState<boolean>(false);
  const [fakeCallStage, setFakeCallStage] = useState<'ringing' | 'connected' | 'idle'>('idle');
  const [activeCallDuration, setActiveCallDuration] = useState<number>(0);

  const fakeCallAudioCtxRef = useRef<AudioContext | null>(null);
  const fakeCallOscsRef = useRef<OscillatorNode[]>([]);
  const fakeCallIntervalRef = useRef<any>(null);
  const fakeCallTimerRef = useRef<any>(null);

  const playFakeRingtoneAudio = (type: string) => {
    try {
      stopFakeRingtoneAudio();
      if (type === 'Silent') {
        addLog('info', '📳 [Ringtone Simulator] Silent mode chosen. Device pulsing vibrations and flashing visual indicator.');
        return;
      }
      
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      fakeCallAudioCtxRef.current = ctx;
      
      addLog('info', `🔔 [Ringtone Simulator] Pulsing audio ringer: "${type}" Ringtone style.`);
      
      const playRingCycle = () => {
        const now = ctx.currentTime;
        if (type === 'Modern') {
          // Dual-tone chime
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc1.frequency.setValueAtTime(440, now);
          osc2.frequency.setValueAtTime(480, now);
          
          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.15, now + 0.1);
          gain.gain.linearRampToValueAtTime(0.15, now + 1.2);
          gain.gain.linearRampToValueAtTime(0, now + 1.5);
          
          osc1.connect(gain);
          osc2.connect(gain);
          gain.connect(ctx.destination);
          
          osc1.start(now);
          osc2.start(now);
          
          osc1.stop(now + 1.6);
          osc2.stop(now + 1.6);
          
          fakeCallOscsRef.current.push(osc1, osc2);
        } else if (type === 'Classic') {
          // Rapid retro ringer
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(580, now);
          
          for (let t = 0; t < 1.4; t += 0.05) {
            osc.frequency.setValueAtTime(t % 0.1 < 0.05 ? 620 : 540, now + t);
          }
          
          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.1, now + 0.05);
          gain.gain.linearRampToValueAtTime(0.1, now + 1.2);
          gain.gain.linearRampToValueAtTime(0, now + 1.4);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start(now);
          osc.stop(now + 1.4);
          fakeCallOscsRef.current.push(osc);
        } else if (type === 'Marimba') {
          // Fast wood-block arpeggio
          const notes = [392, 523, 659, 784, 1047]; // G major
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.12, now);
          gain.connect(ctx.destination);
          
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.12);
            
            const oscGain = ctx.createGain();
            oscGain.gain.setValueAtTime(0, now);
            oscGain.gain.linearRampToValueAtTime(0.15, now + idx * 0.12 + 0.02);
            oscGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.25);
            
            osc.connect(oscGain);
            oscGain.connect(gain);
            
            osc.start(now + idx * 0.12);
            osc.stop(now + idx * 0.12 + 0.35);
            fakeCallOscsRef.current.push(osc);
          });
        }
      };
      
      playRingCycle();
      fakeCallIntervalRef.current = setInterval(playRingCycle, 3000);
    } catch (err) {
      console.warn("Web Audio API warning:", err);
    }
  };

  const stopFakeRingtoneAudio = () => {
    if (fakeCallIntervalRef.current) {
      clearInterval(fakeCallIntervalRef.current);
      fakeCallIntervalRef.current = null;
    }
    if (fakeCallOscsRef.current) {
      fakeCallOscsRef.current.forEach(osc => {
        try { osc.stop(); } catch(e) {}
      });
      fakeCallOscsRef.current = [];
    }
    if (fakeCallAudioCtxRef.current) {
      try { fakeCallAudioCtxRef.current.close(); } catch(e) {}
      fakeCallAudioCtxRef.current = null;
    }
  };

  const triggerFakeCall = (callerName: string) => {
    setIsFakeCalling(true);
    setFakeCallStage('ringing');
    addLog('warning', `📞 [Incident Deterrent] Simulated Fake Call triggered! Caller Name: "${callerName}"`);
    playFakeRingtoneAudio(fakeCallRingtone);
  };

  const handleScheduleDelay = (seconds: number, callerName: string) => {
    if (fakeCallTimerRef.current) {
      clearTimeout(fakeCallTimerRef.current);
    }
    addLog('info', `🕒 [Incident Deterrent] Scheduled simulated fake voice call from "${callerName}" in ${seconds} seconds.`);
    fakeCallTimerRef.current = setTimeout(() => {
      triggerFakeCall(callerName);
    }, seconds * 1000);
  };

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (fakeCallTimerRef.current) clearTimeout(fakeCallTimerRef.current);
      stopFakeRingtoneAudio();
    };
  }, []);

  // Duration timer update hook for Connected/Active call
  useEffect(() => {
    let intervalId: any = null;
    if (isFakeCalling && fakeCallStage === 'connected') {
      intervalId = setInterval(() => {
        setActiveCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      setActiveCallDuration(0);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isFakeCalling, fakeCallStage]);

  // Observer checking for Scheduled Time matches
  useEffect(() => {
    if (!fakeCallScheduledTime) return;

    const checkScheduledTimeHourMin = setInterval(() => {
      const now = new Date();
      const currHour = String(now.getHours()).padStart(2, '0');
      const currMin = String(now.getMinutes()).padStart(2, '0');
      const timeStr = `${currHour}:${currMin}`;

      if (timeStr === fakeCallScheduledTime) {
        triggerFakeCall(fakeCallerName || 'Safety Dispatcher');
        setFakeCallScheduledTime(''); // Clear trigger
      }
    }, 2500);

    return () => clearInterval(checkScheduledTimeHourMin);
  }, [fakeCallScheduledTime, fakeCallerName, fakeCallRingtone]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Safe Walk timer states
  const [safeWalkActive, setSafeWalkActive] = useState<boolean>(false);
  const [safeWalkTotalTime, setSafeWalkTotalTime] = useState<number>(300); // 5 minutes standard default
  const [safeWalkTimeRemaining, setSafeWalkTimeRemaining] = useState<number>(300);
  const [safeWalkInputMinutes, setSafeWalkInputMinutes] = useState<string>('5');

  // Safe Walk Timer Tick Hook
  useEffect(() => {
    let timerId: any = null;
    if (safeWalkActive && safeWalkTimeRemaining > 0) {
      timerId = setInterval(() => {
        setSafeWalkTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timerId);
            // Trigger automatic SOS alert!
            setSafeWalkActive(false);
            
            // Add logs
            addLog('alert', '🚨 [Safe Walk Alert] Walk/trip timer expired! Self safe-status check failed. Initiating automated emergency broadside.');
            
            // Dispatch/Broadside simulated to emergency contacts
            contacts.forEach(c => {
              addLog('success', `🚨 [Safe Walk SMS Broadcast] Dispatched "NanaSOS ALERT: Safe Walk Timer Expired" to ${c.name} (${c.phone || c.whatsApp || c.email}).`);
            });

            // Add recent alert
            addRecentAlert({
              type: 'SAFE_WALK_SOS',
              title: 'Safe Walk Timeout SOS',
              outcome: `Initiated automatically after zero-check-in timer reached. Alert transmitted to ${contacts.length} registered guardians.`,
              sender: 'SafeWalk Auto-Guard',
              gps: { lat: gps.lat, lng: gps.lng }
            });

            // Set app-wide active emergency and present emergency sub-page
            setSelectedEmergency(EmergencyType.GENERAL);
            setCurrentScreen(ScreenType.EMERGENCY_SUB);

            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [safeWalkActive, safeWalkTimeRemaining, contacts, gps]);

  useEffect(() => {
    if (shareTimeLeft <= 0) return;
    const interval = setInterval(() => {
      setShareTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setLiveShareUrl(null);
          addLog('warning', '⏳ Dynamic GPS sharing trace token has expired.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [shareTimeLeft]);

  const handleGenerateLiveShare = () => {
    if (liveShareUrl) return liveShareUrl;
    const uniqueId = Math.random().toString(36).substring(2, 10);
    const mockUrl = `https://nanasos.live/track/${settings.deviceId || 'NSOS'}/${uniqueId}?lat=${gps.lat.toFixed(6)}&lng=${gps.lng.toFixed(6)}`;
    setLiveShareUrl(mockUrl);
    setShareTimeLeft(3600); // 1 hour validity
    addLog('success', `🔗 [Live Link Engine] Generated secure, high-precision public locator trace card token.`);
    return mockUrl;
  };

  // Historical SOS alert timeline entries state with persistence
  const [recentAlerts, setRecentAlerts] = useState<RecentAlert[]>(() => {
    try {
      const saved = localStorage.getItem('nanasos_recent_alerts');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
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
  });

  useEffect(() => {
    localStorage.setItem('nanasos_recent_alerts', JSON.stringify(recentAlerts));
  }, [recentAlerts]);

  const addRecentAlert = (alert: Omit<RecentAlert, 'id' | 'timestamp'>) => {
    const newAlert: RecentAlert = {
      ...alert,
      id: 'alert-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      timestamp: new Date().toLocaleString()
    };
    setRecentAlerts(prev => [newAlert, ...prev]);
  };

  // Safety Trends Dashboard state and memoized datasets
  const [activeChartTab, setActiveChartTab] = useState<'CATEGORIES' | 'TRENDS' | 'BATTERY'>('CATEGORIES');

  const categoriesChartData = React.useMemo(() => {
    const categoriesList = [
      { name: 'Medical', type: 'MEDICAL', color: '#3b82f6' },
      { name: 'Assault', type: 'ASSAULT', color: '#ef4444' },
      { name: 'Intruder', type: 'INTRUDER', color: '#f97316' },
      { name: 'Road', type: 'ROAD', color: '#eab308' },
      { name: 'Fire', type: 'FIRE', color: '#ea580c' },
      { name: 'Safe Walk', type: 'SAFE_WALK_SOS', color: '#a855f7' },
      { name: 'Duress', type: 'DURESS_TRIGGER', color: '#ec4899' },
      { name: 'General', type: 'GENERAL', color: '#64748b' }
    ];

    return categoriesList.map(cat => {
      const count = recentAlerts.filter(alert => {
        const typeStr = String(alert.type || '').toUpperCase();
        return typeStr === cat.type || typeStr.includes(cat.type);
      }).length;
      return {
        name: cat.name,
        count,
        color: cat.color
      };
    });
  }, [recentAlerts]);

  const weeklyTrendData = React.useMemo(() => {
    const data = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const label = d.toLocaleDateString(undefined, { weekday: 'short' });

      // Count matches by checking if alert.timestamp matches calendar day
      const count = recentAlerts.filter(alert => {
        if (!alert.timestamp) return false;
        try {
          const alertDate = new Date(alert.timestamp);
          return alertDate.toDateString() === d.toDateString();
        } catch (e) {
          return false;
        }
      }).length;

      data.push({
        day: label,
        alerts: count
      });
    }
    return data;
  }, [recentAlerts]);

  const batteryDrainageData = React.useMemo(() => {
    const data = [];
    const now = new Date();
    
    // Generate exactly 24 hours of data working backwards from now
    for (let i = 24; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 60 * 60 * 1000);
      const hourStr = d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false });
      
      // Calculate realistic battery level progression
      // Baseline usage is about ~0.8% - 1.2% per hour
      // But we step up backwards to simulate discharge trends
      let simulatedLevel = batteryPower + (i * 1.3);
      
      let event = 'Normal Standby Mode';
      let drainAmount = 1.1;
      
      // Specific simulation hours ago to showcase heavy duty triggers
      if (i === 3 || i === 11) {
        simulatedLevel += 3.8;
        event = 'SOS Panic Broadcast Activated';
        drainAmount = 4.8;
      } else if (i === 7 || i === 15) {
        simulatedLevel += 2.5;
        event = 'Safe Walk GPS Tracking Active';
        drainAmount = 3.2;
      } else if (i === 19 || i === 23) {
        simulatedLevel += 1.8;
        event = 'BLE Diagnostics & Scan';
        drainAmount = 2.1;
      } else if (i === 5) {
        simulatedLevel += 3.0;
        event = 'Intense Audio Alarm Sounded';
        drainAmount = 4.0;
      }

      const levelPercent = Math.min(100, Math.round(simulatedLevel));
      
      data.push({
        time: hourStr,
        battery: levelPercent,
        activity: event,
        drain: parseFloat(drainAmount.toFixed(1))
      });
    }
    return data;
  }, [batteryPower]);

  const triggerDuressSms = (action: 'LOCK' | 'UNLOCK') => {
    if (!settings.autoSendSmsDuress) return;

    addLog('alert', `⚠️ [Duress Security Trigger] Device screen was ${action === 'LOCK' ? 'LOCKED' : 'UNLOCKED'} under duress! Dispatching covert silent SOS...`);

    const formattedGPS = `LAT:${gps.lat.toFixed(6)}_LNG:${gps.lng.toFixed(6)}`;
    const baseMsg = settings.predefinedMessages.duress || 'DURESS LOCK/UNLOCK TRANSITION RECORDED. SILENT AUTOMATED SOS ACTIVE.';
    const customMessage = `NanaSOS_${settings.deviceId || 'NSOS'}_${formattedGPS}_BAT:${batteryPower}%_${action}_${baseMsg}`.replace(/\s+/g, '_');

    contacts.forEach(contact => {
      addLog('success', `📡 [Auto-Send Duress SMS] Sent emergency dispatch to ${contact.name} (${contact.phone}): "${customMessage}"`);
    });

    addRecentAlert({
      type: 'DURESS_TRIGGER',
      title: `Duress Screen ${action === 'LOCK' ? 'Lock' : 'Unlock'}`,
      outcome: `Completed (Duress telegram dispatched to ${contacts.length} contacts)`,
      sender: 'Duress Safety Guard',
      gps: { lat: gps.lat, lng: gps.lng }
    });
  };

  const handleClearHistory = () => {
    setRecentAlerts([]);
    localStorage.removeItem('nanasos_recent_alerts');
    addLog('info', 'Historical SOS timeline log completely purged.');
  };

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

  // Browser Battery initialization listener
  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      // Get device bat if supported
      (navigator as any).getBattery?.().then((bat: any) => {
        setBatteryPower(Math.round(bat.level * 100));
        bat.addEventListener('levelchange', () => {
          setBatteryPower(Math.round(bat.level * 100));
        });
      });
    }
  }, []);

  // Reactive Dynamic GPS locator and tracker (with battery frequency throttling < 20% or power-save schedule)
  useEffect(() => {
    const isScheduleActive = isPowerSaveScheduleActive();
    const isLowBattery = batteryPower < 20 || isScheduleActive;
    const isLimitActive = isLowBattery && settings.limitGpsOnLowBattery;
    
    let activeIntervalSec = 10;
    let labelSuffix = ' (STANDARD MONITOR)';

    if (settings.adaptiveDrainEnabled) {
      activeIntervalSec = settings.adaptiveDrainGpsInterval ?? 45;
      labelSuffix = ' 🤖 (GEMINI ADAPTIVE OPTIMIZED MODE)';
    } else if (isLimitActive) {
      activeIntervalSec = settings.gpsLowBatteryInterval;
      labelSuffix = isScheduleActive ? ' ⚠️ (SCHEDULED ECO-SAVER ACTUATED)' : ' ⚠️ (LOW BATTERY ECO-SAVER ENFORCED)';
    }

    if (!settings.silentGpsUpdates) {
      addLog('info', `[GPS Configuration] Frequency: ${activeIntervalSec}s${labelSuffix}`);
    }

    const updatePosition = () => {
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            // Keep actual browser-level hardware coordinates, optionally updated with standard minor simulation jitter
            const jitterLat = (Math.random() - 0.5) * 0.0001;
            const jitterLng = (Math.random() - 0.5) * 0.0001;
            setGps({
              lat: pos.coords.latitude + jitterLat,
              lng: pos.coords.longitude + jitterLng,
            });
            if (!settings.silentGpsUpdates) {
              addLog('info', `📡 [GPS Locate] Coords refreshed: ${(pos.coords.latitude + jitterLat).toFixed(5)}, ${(pos.coords.longitude + jitterLng).toFixed(5)}`);
            }
          },
          () => {
            // Revert or update custom simulator fallback coordinates
            setGps((prev) => {
              const jitterLat = (Math.random() - 0.5) * 0.00015;
              const jitterLng = (Math.random() - 0.5) * 0.00015;
              const nextLat = prev.lat + jitterLat;
              const nextLng = prev.lng + jitterLng;
              if (!settings.silentGpsUpdates) {
                addLog('info', `📡 [GPS Locate Simulation] Coords auto-tick: ${nextLat.toFixed(5)}, ${nextLng.toFixed(5)}`);
              }
              return { lat: nextLat, lng: nextLng };
            });
          }
        );
      }
    };

    updatePosition(); // Initial run on change or trigger

    const gpsPollId = setInterval(updatePosition, activeIntervalSec * 1000);
    return () => clearInterval(gpsPollId);
  }, [
    batteryPower, 
    settings.limitGpsOnLowBattery, 
    settings.gpsLowBatteryInterval, 
    settings.silentGpsUpdates,
    settings.powerSaveScheduleEnabled,
    settings.powerSaveScheduleStartHour,
    settings.powerSaveScheduleEndHour,
    settings.adaptiveDrainEnabled,
    settings.adaptiveDrainGpsInterval
  ]);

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

  // Panic Mode background transmission loop & Haptic heartbeat confirmation
  useEffect(() => {
    if (!settings.panicMode) {
      setIsVibrating(false);
      return;
    }

    // Send initial notification
    const activeGroups = settings.enabledGroups || ['Family', 'Emergency Services', 'Police', 'Other'];
    const activeContacts = contacts.filter((c) => activeGroups.includes(c.group || 'Other'));

    addLog('alert', `🥷 [Panic Mode Engaged] Mock screen dimmed to 0 & Touch inputs inside the simulator locked.`);
    addLog('info', `[Telemetry Service] Commencing background telemetry transmission loop. Signal repeats every 8s.`);

    const transmit = () => {
      const formattedGPS = `LAT:${gps.lat.toFixed(6)}_LNG:${gps.lng.toFixed(6)}`;
      const payload = `PANIC_SOS_${settings.deviceId || 'NSOS'}_${formattedGPS}_BAT:${batteryPower}%_ALT_TELEMETRY`;

      addLog('info', `📡 [Panic Telemetry] Sending background coordinates and metrics: GP:${formattedGPS} BAT:${batteryPower}%`);

      if (activeContacts.length === 0) {
        addLog('warning', `⚠️ [Panic Telemetry Alert] No active recipient groups enabled. Backing up data packet in raw hardware queue.`);
      } else {
        activeContacts.forEach((c) => {
          addLog('success', `📡 [Panic Telemetry Sent] Delivered packet to [${c.name} (${c.group || 'Other'})] via secure background socket.`);
        });
      }
    };

    transmit();

    const intervalId = setInterval(transmit, 8000);

    // Setup recurring haptic feedback simulation at short intervals (every 4 seconds)
    const triggerHaptics = () => {
      // Physically vibrate the browser context if API is accessible
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([120, 80, 120]);
      }
      
      addLog('info', `📳 [Haptic Engine] Recurring tactical heartbeat vibration dispatched (120ms double pulse). Secure silent SOS broadcast is validated and online.`);
      
      // Trigger temporary visual status vibrations inside the simulator mockup
      setIsVibrating(true);
      setTimeout(() => {
        setIsVibrating(false);
      }, 350);
    };

    // Trigger initial haptic confirmation 2 seconds in, then repeat every 4 seconds
    const firstHapticTimeout = setTimeout(triggerHaptics, 2000);
    const hapticIntervalId = setInterval(triggerHaptics, 4000);

    return () => {
      clearInterval(intervalId);
      clearTimeout(firstHapticTimeout);
      clearInterval(hapticIntervalId);
      setIsVibrating(false);
      addLog('success', `🔓 [Panic Mode Deactivated] Screen restored, touch inputs unlocked. Telemetry loop terminated.`);
    };
  }, [settings.panicMode, gps, batteryPower, contacts, settings.enabledGroups, settings.deviceId]);

  // Low battery observer trigger < 15% (and < 10% for live location share, and < 5% for graceful shutdown)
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

        addRecentAlert({
          type: 'LOW_BATTERY',
          title: 'Auto Low Battery Dispatch',
          outcome: 'Completed (Contact notifications broadcasted)',
          sender: 'Automated Battery Guard',
          gps: { lat: gps.lat, lng: gps.lng }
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

    if (batteryPower < 10) {
      if (!hasAutoSharedOnLowBattery) {
        setHasAutoSharedOnLowBattery(true);
        const trackingLink = handleGenerateLiveShare();
        addLog('alert', `🔋 CRITICAL BATTERY ALARM (<10%): Initiating automatic "Share Live Location" tracking link generation.`);
        addLog('success', `🔗 [Live Link Engine] Live GPS Tracker URL created dynamically: ${trackingLink}`);
        
        addRecentAlert({
          type: 'CRITICAL_BATTERY_SHARE',
          title: 'Critical Battery Live Location Share',
          outcome: `Generated Tracking Link: ${trackingLink}`,
          sender: 'Automated Battery Guard',
          gps: { lat: gps.lat, lng: gps.lng }
        });
      }
    } else {
      if (hasAutoSharedOnLowBattery) {
        setHasAutoSharedOnLowBattery(false);
      }
    }

    if (batteryPower < 5) {
      if (!hasNotifiedShutdown) {
        setHasNotifiedShutdown(true);
        addLog('alert', `🔌 EMERGENCY SHUTDOWN WATCHDOG: Battery level critical at ${batteryPower}%!`);
        addLog('warning', `📡 [System dying] Broadcasting final coordinates packet and farewell warning message to guardians...`);
        
        // Send simulated graceful shutdown farewell SMS package to contacts
        contacts.forEach(contact => {
          addLog('success', `[Farewell Broadcast SMS] Sent dying location telemetry to ${contact.name} (${contact.phone}): "NanaSOS_SYSTEM_DYING_LAST_KNOWN_LOCATION_AT_${gps.lat.toFixed(4)}_${gps.lng.toFixed(4)}_POWER:${batteryPower}%"`);
        });

        addRecentAlert({
          type: 'SYSTEM_SHUTDOWN',
          title: 'System Dying Broadcast',
          outcome: 'Completed (Farewell packet sent. Access suspended.)',
          sender: 'Emergency Shutdown Guard',
          gps: { lat: gps.lat, lng: gps.lng }
        });
      }
    } else {
      if (hasNotifiedShutdown) {
        setHasNotifiedShutdown(false);
        addLog('success', `🔌 [Shutdown Guard] Power source attached or restored to ${batteryPower}%. Safe systems rebooted successfully.`);
      }
    }
  }, [batteryPower, contacts, gps, hasNotifiedLowBattery, hasAutoSharedOnLowBattery, hasNotifiedShutdown, settings]);

  // Lock Screen Inactivity Timeout Observer
  useEffect(() => {
    if (!settings.lockScreenTimeout || isIdleLocked) return;

    let timeoutId: any;

    const resetTimer = () => {
      if (timeoutId) clearTimeout(timeoutId);
      
      // Lock only activates if the user is on the main HOME dashboard
      if (currentScreen === ScreenType.HOME) {
        timeoutId = setTimeout(() => {
          setIsIdleLocked(true);
          addLog('warning', '💤 [Privacy Guard] App has been idle on the main dashboard for over 5 minutes. Autolock engaged to secure records.');
          triggerDuressSms('LOCK');
        }, 300000); // 5 minutes in ms
      }
    };

    // Listen to standard user interaction events
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    const handleEvent = () => resetTimer();

    events.forEach(name => {
      window.addEventListener(name, handleEvent, { passive: true });
    });

    resetTimer();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      events.forEach(name => {
        window.removeEventListener(name, handleEvent);
      });
    };
  }, [currentScreen, settings.lockScreenTimeout, isIdleLocked]);

  // WiFi & Bluetooth Programmatic Radio Scanning Simulator
  const simulateRadioScanAndAlert = (emergencyType: EmergencyType) => {
    const isScheduleActive = isPowerSaveScheduleActive();
    const shouldDisableAdaptive = settings.adaptiveDrainEnabled && settings.adaptiveDrainRadioThrottled;
    if (shouldDisableAdaptive) {
      addLog('warning', `⚡ [Gemini Intelligent Adaptive Drain Active] Radios throttled based on AI predicted timelines! Non-essential background WiFi/BT scans disabled to sustain critical signals.`);
      addLog('info', `[Radio Link] Adaptive offline mode active: MAC and BLE trackers bypassed to slow current drain.`);
      return;
    }
    if ((batteryPower < 20 || isScheduleActive) && settings.disableRadiosOnLowBattery) {
      addLog('warning', `⚠️ [Battery Saver Active] ${isScheduleActive ? 'Power-Save Schedule Active' : 'Eco-Saver active (< 20%)'}. Non-essential background WiFi and Bluetooth scans are disabled to maximize remaining runtime.`);
      addLog('info', `[Radio Link] Programmatic adapters kept offline. Local diagnostics transmission compiled without MAC references.`);
      return;
    }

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
    const senderName = senderPhone === '+155502441' ? 'Dr Evelyn Arthur (External)' : 'Incoming Emergency';
    const finalGps = { lat: gps.lat + (Math.random() - 0.5) * 0.05, lng: gps.lng + (Math.random() - 0.5) * 0.05 };

    const isAlreadyPresent = sosSenders.some(s => s.phone === senderPhone);
    if (!isAlreadyPresent) {
      setSosSenders((prev) => [
        {
          name: senderName,
          phone: senderPhone,
          deviceId: 'DEV-' + Math.floor(100 + Math.random() * 900),
          lastMessage: payload,
          gps: finalGps
        },
        ...prev
      ]);
    }

    addRecentAlert({
      type: 'INCOMING_SOS',
      title: `Simulated Alert: ${senderName}`,
      outcome: 'Completed (Local storage node initialized)',
      phone: senderPhone,
      sender: 'System Telemetry Link',
      gps: finalGps
    });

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

                {/* Simulator Panic Mode Alert Box */}
                {settings.panicMode && (
                  <div className="w-full bg-red-950/90 border border-red-500/80 rounded-xl p-3 mb-4 text-center animate-pulse shadow-lg md:max-w-[420px]">
                    <div className="text-red-400 text-xs font-black uppercase tracking-wider mb-1 flex items-center justify-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block" />
                      🚨 Simulator Panic Mode is Active
                    </div>
                    <p className="text-[10px] text-slate-300 mb-2.5 leading-relaxed font-semibold">
                      The interactive device screen is dimmed to 0 (all black) and touch events inside the mobile mockup chassis are locked.<br/>
                      Background security telemetry beacons are actively repeating in the console log below.
                    </p>
                    <div className="flex justify-center gap-3">
                      <button
                        onClick={() => {
                          setSettings(prev => ({ ...prev, panicMode: false }));
                        }}
                        className="bg-red-700 hover:bg-red-650 text-white font-black px-4 py-1.5 rounded-lg text-xs uppercase cursor-pointer transition-all active:scale-95 border-b-2 border-red-900"
                      >
                        🔓 Disable Panic Mode (Restore Touch & Screen)
                      </button>
                    </div>
                  </div>
                )}

                {/* Actual Interactive Smartphone Device Chassis casing */}
                <div className={`relative border border-slate-800 overflow-hidden bg-slate-950 w-full rounded-[40px] shadow-2xl select-none transition-all duration-75 ${
                  deviceMode === DeviceMode.WINDOWS
                    ? 'aspect-[13/9] max-w-4xl border-[16px] border-slate-800 rounded-[24px]'
                    : 'max-w-[420px] aspect-[9/19] border-[14px] border-slate-875 rounded-[46px]'
                } ${isVibrating ? 'translate-x-[1px] translate-y-[1.5px] rotate-[0.15deg] shadow-red-950/20 shadow-2xl scale-[1.002]' : 'translate-x-0 translate-y-0 rotate-0'}`}>
                  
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
              <div 
                id="smartphone-screen-content"
                className={`h-full w-full bg-slate-900 text-slate-105 flex flex-col pt-5 relative transition-all duration-500 ${
                  settings.panicMode ? 'pointer-events-none' : ''
                }`}
              >
                {(batteryPower < 5 || isIdleLocked) && (
                  <div className="absolute inset-0 bg-slate-950 z-[99999] flex flex-col items-center justify-center p-6 text-center select-none pointer-events-auto cursor-default animate-[fadeIn_0.25s_ease-out]">
                    <div className="w-16 h-16 bg-red-950/40 border-2 border-red-500/35 rounded-full flex items-center justify-center animate-pulse mb-4 text-red-500">
                      {batteryPower < 5 ? (
                        <Battery className="w-8 h-8 text-red-500 animate-bounce" />
                      ) : (
                        <ShieldAlert className="w-8 h-8 text-amber-500 animate-[pulse_2s_infinite]" />
                      )}
                    </div>
                    <div className="space-y-4 max-w-xs">
                      <h2 className="text-sm font-black uppercase text-red-500 tracking-wider">
                        {batteryPower < 5 ? "CRITICAL POWER SHUTDOWN" : "EMERGENCY IDLE LOCK"}
                      </h2>
                      <p className="text-[10px] text-slate-300 leading-relaxed font-sans">
                        {batteryPower < 5 ? (
                          <>Battery level is critically low at <span className="font-extrabold text-red-400 font-mono">{batteryPower}%</span>. Systems are locked down to protect your security.</>
                        ) : (
                          <>App has been idle on the main dashboard for over <span className="font-extrabold text-amber-400 font-mono">5 minutes</span>. Private security protocols are locked down.</>
                        )}
                      </p>
                      <div className="bg-red-950/20 border border-red-500/20 p-2.5 rounded-xl text-[9px] font-mono text-red-400 leading-normal">
                        🚨 EMERGENCY SYSTEM LOCK ENGAGED
                        <div className="mt-1 font-bold">
                          {batteryPower < 5 
                            ? '"System Dying" location broadcast was triggered automatically to all contacts.' 
                            : 'To protect your privacy, screen touch interaction has been locked.'}
                        </div>
                      </div>
                      <div className="text-[8px] font-mono text-zinc-500 border border-slate-900 bg-slate-900/65 px-2 py-1.5 rounded leading-normal">
                        Last Transmitted GPS:<br/>
                        <span className="text-zinc-400">{gps.lat.toFixed(6)}°N, {gps.lng.toFixed(6)}°W</span>
                      </div>
                      
                      {batteryPower < 5 ? (
                        <div className="text-[9px] text-zinc-405 pt-3 flex flex-col items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-505 animate-ping mb-1" />
                          <span>Please insert charger to restore operations.</span>
                          <span className="text-[7.5px] text-zinc-550 font-mono italic mt-1 leading-snug">(Increase battery above 5% on the console to simulate charging &amp; resume)</span>
                        </div>
                      ) : (
                        <div className="pt-3 flex flex-col items-center gap-2">
                          <button
                            onClick={() => {
                              setIsIdleLocked(false);
                              addLog('success', '🔓 [Idle Lock] Authenticated and restored dashboard view safely.');
                              triggerDuressSms('UNLOCK');
                            }}
                            className="bg-emerald-700 hover:bg-emerald-600 border-b-4 border-emerald-900 text-white font-extrabold text-[10px] px-5 py-2.5 rounded-xl shadow-lg uppercase tracking-wide transition-all active:scale-95 cursor-pointer"
                          >
                            Authenticate &amp; Unlock
                          </button>
                          <span className="text-[7.5px] text-zinc-500 font-mono">Tap button to safely resume your session</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Fake Call Simulation full Glass-Screen Overlay Container */}
                {isFakeCalling && (
                  <div id="fake-call-simulation-overlay" className="absolute inset-0 bg-slate-950 z-[100000] flex flex-col justify-between p-6 text-center select-none pointer-events-auto cursor-default animate-[fadeIn_0.3s_ease-out]">
                    
                    {/* Upper segment: Profile image & ID name */}
                    <div className="flex flex-col items-center mt-12 space-y-4">
                      {/* Pulsing visual avatar bubble background */}
                      <div className="relative flex items-center justify-center">
                        {fakeCallStage === 'ringing' ? (
                          <>
                            <span className="absolute inline-flex h-20 w-20 rounded-full bg-blue-500/20 animate-ping opacity-75"></span>
                            <span className="absolute inline-flex h-24 w-24 rounded-full bg-blue-500/10 animate-[ping_2s_infinite] opacity-50"></span>
                          </>
                        ) : (
                          <span className="absolute inline-flex h-20 w-20 rounded-full bg-emerald-500/10 animate-pulse"></span>
                        )}
                        <div className={`w-[72px] h-[72px] rounded-full flex items-center justify-center border-2 shadow-inner transition-colors duration-500 ${
                          fakeCallStage === 'ringing' 
                            ? 'bg-slate-900 border-blue-500/40 text-blue-400' 
                            : 'bg-slate-900 border-emerald-500/40 text-emerald-400'
                        }`}>
                          <User className={`w-8 h-8 ${fakeCallStage === 'ringing' ? 'animate-bounce' : ''}`} />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <h2 className="text-lg font-black uppercase text-white tracking-wide font-sans">{fakeCallerName}</h2>
                        <div className={`text-[10px] font-mono tracking-widest uppercase font-bold transition-colors ${
                          fakeCallStage === 'ringing' ? 'text-blue-400' : 'text-emerald-400 animate-pulse'
                        }`}>
                          {fakeCallStage === 'ringing' ? (
                            <span className="flex items-center justify-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                              Incoming call...
                            </span>
                          ) : (
                            <span>Connected ({formatDuration(activeCallDuration)})</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Middle segment: Excuses prompt or Interactive button Grid */}
                    <div className="my-auto max-w-xs mx-auto w-full px-2">
                      {fakeCallStage === 'ringing' ? (
                        <div className="bg-slate-900/60 border border-slate-800 p-3.5 rounded-2xl space-y-2">
                          <span className="text-[8px] font-mono font-black uppercase text-blue-400 block tracking-widest">
                            {fakeCallRingtone === 'Silent' ? '📳 SILENT COVERT VIBRATION' : `🔔 PLAYING RING: ${fakeCallRingtone}`}
                          </span>
                          <p className="text-[10px] text-slate-300 leading-normal font-sans">
                            Answer this incoming voice call to display a deceptive ongoing calling panel with dialer keys and custom helper cheat sheets.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3.5 animate-[fadeIn_0.35s_ease-out]">
                          {/* Dialer Grid */}
                          <div className="grid grid-cols-3 gap-3 p-1">
                            {[
                              { label: 'Mute', icon: <MicOff className="w-4 h-4 text-slate-405" /> },
                              { label: 'Keypad', icon: <span className="font-mono text-xs text-slate-400">#</span> },
                              { label: 'Speaker', icon: <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" /> },
                              { label: 'Add call', icon: <span className="font-bold text-xs text-slate-400">+</span> },
                              { label: 'FaceTime', icon: <Camera className="w-4 h-4 text-slate-400" /> },
                              { label: 'Contacts', icon: <Users className="w-4 h-4 text-slate-400" /> }
                            ].map((btn, i) => (
                              <div key={i} className="flex flex-col items-center space-y-1">
                                <button className="w-10 h-10 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-800 flex items-center justify-center transition-all active:scale-90">
                                  {btn.icon}
                                </button>
                                <span className="text-[7.5px] font-black uppercase tracking-wider text-slate-450">{btn.label}</span>
                              </div>
                            ))}
                          </div>

                          {/* Plausible excuse cheat sheet */}
                          <div className="bg-slate-900 border border-emerald-950 p-3 rounded-xl shadow-lg space-y-1.5 text-left relative overflow-hidden bg-emerald-950/5 text-xs">
                            <span className="text-[8px] font-black uppercase text-emerald-400 font-mono tracking-wider">Excuse Cheat Sheet</span>
                            <p className="text-[9.5px] text-zinc-300 leading-snug leading-snug">
                              "Pardon me, my <span className="text-emerald-300 font-extrabold">{fakeCallerName}</span> is calling about a time-sensitive issue at home. I must take this immediately."
                            </p>
                            <div className="text-[7.5px] text-zinc-500 font-mono italic">
                              💡 Read this script aloud to gracefully escape uncomfortable quarters.
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom segment: Slide / Button controls */}
                    <div className="mb-8 flex justify-around items-center w-full max-w-xs mx-auto">
                      {fakeCallStage === 'ringing' ? (
                        <>
                          {/* Decline button */}
                          <button
                            onClick={() => {
                              stopFakeRingtoneAudio();
                              setIsFakeCalling(false);
                              setFakeCallStage('idle');
                              addLog('info', `📞 [Incident Deterrent] User declined the fake call.`);
                            }}
                            className="bg-rose-600 hover:bg-rose-500 border-b-4 border-rose-800 w-14 h-14 rounded-full flex flex-col items-center justify-center gap-0.5 text-white shadow-xl active:scale-95 transition-all cursor-pointer"
                            title="Decline"
                          >
                            <PhoneOff className="w-6 h-6" />
                          </button>

                          {/* Answer button */}
                          <button
                            onClick={() => {
                              stopFakeRingtoneAudio();
                              setFakeCallStage('connected');
                              addLog('success', `📞 [Incident Deterrent] Fake Call answered! Deceptive line activated.`);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-500 border-b-4 border-emerald-800 w-14 h-14 rounded-full flex flex-col items-center justify-center gap-0.5 text-white shadow-xl active:scale-95 transition-all cursor-pointer"
                            title="Answer"
                          >
                            <Phone className="w-6 h-6 text-white animate-[bounce_1.5s_infinite]" />
                          </button>
                        </>
                      ) : (
                        /* Hang up button representing full ended call action */
                        <button
                          onClick={() => {
                            setIsFakeCalling(false);
                            setFakeCallStage('idle');
                            addLog('info', `📞 [Incident Deterrent] Fake Call ended. User safely exited state.`);
                          }}
                          className="bg-red-600 hover:bg-red-500 border-b-4 border-red-800 w-60 py-3 rounded-full flex items-center justify-center gap-2 text-white font-extrabold text-xs uppercase tracking-widest shadow-xl active:scale-[0.98] transition-all cursor-pointer"
                          title="Hang Up"
                        >
                          <PhoneOff className="w-4 h-4" />
                          <span>End Simulation Call</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Simulated Top Device Status Bar supporting Double-Tap Quick-Launch */}
                <div 
                  onDoubleClick={() => {
                    if (settings.doubleTapStatusBarToSos) {
                      addLog('alert', '⚡ [Quick-Launch Match] Double-tapped status bar! Dynamic automated SOS trigger invoked.');
                      setSelectedEmergency(EmergencyType.GENERAL);
                      setCurrentScreen(ScreenType.EMERGENCY_SUB);
                    } else {
                      addLog('info', '💡 Double-tapped status bar. (Quick-Launch double-tap is registered but bypassed because matching feature is OFF in Settings).');
                    }
                  }}
                  className="absolute top-0 left-0 right-0 h-5 px-4 flex items-center justify-between text-[8px] font-mono font-black text-slate-400 bg-slate-950 border-b border-slate-900/60 z-40 cursor-pointer select-none hover:bg-slate-900/40 transition-colors"
                  title={settings.doubleTapStatusBarToSos ? "Double-tap to instantly trigger General SOS!" : "Device Status Bar"}
                >
                  {/* Left Side: MTN-GH / Network / Time */}
                  <div className="flex items-center gap-1">
                    <span className="text-emerald-500 text-[6px]">●</span>
                    <span>MTN-GH</span>
                    <span className="text-slate-800 font-bold">|</span>
                    <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  {/* Center: Subtle Notification/Hint if enabled */}
                  {settings.doubleTapStatusBarToSos && (
                    <span className="text-[7.5px] text-amber-500 tracking-wider animate-[pulse_1.5s_infinite] uppercase font-bold">
                      ⚡ Quick-SOS Active
                    </span>
                  )}

                  {/* Right Side: Radio Icons and Battery */}
                  <div className="flex items-center gap-1.5">
                    <Wifi className="w-2.5 h-2.5 text-slate-500" />
                    <Bluetooth className="w-2.5 h-2.5 text-slate-550" />
                    <span className={`flex items-center gap-0.5 ${batteryPower < 15 ? 'text-red-500' : 'text-slate-400'}`}>
                      <Battery className={`w-2.5 h-2.5 ${batteryPower < 15 ? 'text-red-500' : 'text-emerald-500'}`} />
                      <span>{batteryPower}%</span>
                    </span>
                  </div>
                </div>
                {/* Panic Mode Complete Blackout Overlay (dims brightness to 0 and blocks clicks) */}
                {settings.panicMode && (
                  <div className="absolute inset-0 bg-black z-[99999] flex flex-col items-center justify-center text-center p-6 select-none pointer-events-auto cursor-default overflow-hidden">
                    {/* Completely black screen to simulate 0 brightness. Covert bypass enabled via double click. */}
                    <div 
                      className="absolute inset-0"
                      onDoubleClick={() => {
                        setSettings(prev => ({ ...prev, panicMode: false }));
                      }}
                      title="Stealth double-click to bypass"
                    />
                    
                    {/* Covert haptic vibration heartbeat visualization pulse */}
                    {isVibrating && (
                      <div className="absolute w-20 h-20 rounded-full border border-red-950/40 bg-red-950/20 animate-[ping_0.35s_ease-out] pointer-events-none" />
                    )}
                  </div>
                )}
                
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

                      {/* Interactive Visual Energy Health Warning Indicator */}
                      {(() => {
                        const isScheduleActive = isPowerSaveScheduleActive();
                        const isHigh = batteryPower >= 50 && !isScheduleActive;
                        const isModerate = batteryPower >= 20 && batteryPower < 50 && !isScheduleActive;
                        const isLiveCritical = batteryPower < 20 || isScheduleActive;

                        let colorClass = 'text-emerald-400 border-emerald-500/20 bg-emerald-950/10';
                        let glowBadgeColor = 'bg-emerald-500';
                        let badgeLabel = 'OPTIMAL';
                        let barColor = 'bg-gradient-to-r from-emerald-600 to-teal-400';
                        let description = 'Safe Standby Operating Level. Core GPS and diagnostics loops are operating at peak scanning rates.';
                        
                        if (isModerate) {
                          colorClass = 'text-amber-400 border-amber-500/20 bg-amber-950/10';
                          glowBadgeColor = 'bg-amber-500';
                          badgeLabel = 'WARNING';
                          barColor = 'bg-gradient-to-r from-amber-600 to-yellow-400';
                          description = 'Moderate battery power. Standby runtime remaining is sufficient, but consider charging soon.';
                        } else if (isLiveCritical) {
                          colorClass = 'text-red-400 border-red-500/35 bg-red-950/20 animate-pulse';
                          glowBadgeColor = 'bg-red-500';
                          badgeLabel = isScheduleActive ? 'ECO SCHEDULED' : 'CRITICAL';
                          barColor = 'bg-gradient-to-r from-red-600 to-rose-500';
                          description = isScheduleActive 
                            ? `Power-Save Schedule Active (forcing Eco Mode)! Scan frequency limited (${settings.gpsLowBatteryInterval}s) & background sensors throttled for runtime conservation between ${settings.powerSaveScheduleStartHour?.toString().padStart(2, '0')}:00 and ${settings.powerSaveScheduleEndHour?.toString().padStart(2, '0')}:00.`
                            : `Critical battery reserved! Automatic low-power adapters activated: scan frequency limited (${settings.gpsLowBatteryInterval}s) & background sensors throttled.`;
                        }

                        return (
                          <div className={`p-3 rounded-xl border mb-3 shadow transition-all duration-300 shrink-0 ${colorClass}`}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <span className="relative flex h-2 w-2">
                                  {isLiveCritical && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-450 opacity-75"></span>}
                                  <span className={`relative inline-flex rounded-full h-2 w-2 ${glowBadgeColor}`}></span>
                                </span>
                                <div className="flex flex-col text-left">
                                  <span className="text-[7.5px] font-mono tracking-widest text-slate-400 uppercase leading-none">ENERGY HEALTH STATUS</span>
                                  <span className="text-[10px] font-black uppercase tracking-wider mt-0.5">
                                    {badgeLabel}: {batteryPower}% CHARGE
                                  </span>
                                </div>
                              </div>
                              <span className={`text-[7px] font-black uppercase px-1.5 py-0.5 rounded font-mono border ${
                                isHigh ? 'bg-emerald-950/85 border-emerald-900/60 text-emerald-400' :
                                isModerate ? 'bg-amber-950/85 border-amber-900/60 text-amber-400' :
                                'bg-red-950/85 border-red-900/60 text-red-400'
                              }`}>
                                {isHigh ? 'HEALTHY' : isModerate ? 'ECO MODERATE' : 'DURESS DRAIN'}
                              </span>
                            </div>

                            {/* Tactical energy bar gauge meter representing the exact scale */}
                            <div className="w-full bg-slate-950 rounded-full h-2 mt-2.5 overflow-hidden border border-slate-900 relative">
                              <div 
                                className={`h-full rounded-full transition-all duration-500 ${barColor}`} 
                                style={{ width: `${batteryPower}%` }}
                              />
                            </div>

                            <p className="text-[8px] text-zinc-400 leading-normal mt-2">
                              {description}
                            </p>

                            {/* Power-Save Schedule Controls Section */}
                            <div className="mt-3 pt-2.5 border-t border-slate-800/60 text-slate-300">
                              <div className="flex items-center justify-between mb-1.5">
                                <div className="flex flex-col text-left">
                                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-200">Power-Save Schedule</span>
                                  <span className="text-[7.5px] text-zinc-400 leading-none mt-0.5">Force Eco Mode during specified hours</span>
                                </div>
                                <input
                                  type="checkbox"
                                  checked={settings.powerSaveScheduleEnabled || false}
                                  onChange={(e) => {
                                    const checked = e.target.checked;
                                    setSettings(prev => ({ ...prev, powerSaveScheduleEnabled: checked }));
                                    addLog('info', `⏰ [Schedule] Power-Save Schedule tracker is now: ${checked ? 'ACTIVE' : 'INACTIVE'}`);
                                  }}
                                  className="w-3.5 h-3.5 accent-teal-500 cursor-pointer"
                                />
                              </div>

                              {settings.powerSaveScheduleEnabled && (
                                <div className="space-y-2 mt-2 bg-slate-950/90 p-2.5 rounded-lg border border-slate-850">
                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="flex flex-col text-left">
                                      <label className="text-[6.5px] uppercase font-bold text-slate-400 mb-0.5">Start Hour (24h)</label>
                                      <select
                                        value={settings.powerSaveScheduleStartHour ?? 22}
                                        onChange={(e) => {
                                          const start = parseInt(e.target.value);
                                          setSettings(prev => ({ ...prev, powerSaveScheduleStartHour: start }));
                                          addLog('info', `⏰ [Schedule] Updated Power-Save Start Hour to: ${start.toString().padStart(2, '0')}:05`);
                                        }}
                                        className="bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 text-[9px] text-zinc-200 font-mono focus:outline-none focus:border-teal-500 cursor-pointer"
                                      >
                                        {Array.from({ length: 24 }).map((_, i) => (
                                          <option key={i} value={i} className="bg-slate-950 text-white">
                                            {i.toString().padStart(2, '0')}:00 ({i >= 12 ? `${i === 12 ? 12 : i - 12} PM` : `${i === 0 ? 12 : i} AM`})
                                          </option>
                                        ))}
                                      </select>
                                    </div>

                                    <div className="flex flex-col text-left">
                                      <label className="text-[6.5px] uppercase font-bold text-slate-400 mb-0.5">End Hour (24h)</label>
                                      <select
                                        value={settings.powerSaveScheduleEndHour ?? 6}
                                        onChange={(e) => {
                                          const end = parseInt(e.target.value);
                                          setSettings(prev => ({ ...prev, powerSaveScheduleEndHour: end }));
                                          addLog('info', `⏰ [Schedule] Updated Power-Save End Hour to: ${end.toString().padStart(2, '0')}:05`);
                                        }}
                                        className="bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 text-[9px] text-zinc-200 font-mono focus:outline-none focus:border-teal-500 cursor-pointer"
                                      >
                                        {Array.from({ length: 24 }).map((_, i) => (
                                          <option key={i} value={i} className="bg-slate-950 text-white">
                                            {i.toString().padStart(2, '0')}:00 ({i >= 12 ? `${i === 12 ? 12 : i - 12} PM` : `${i === 0 ? 12 : i} AM`})
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  </div>

                                  <div className="flex items-center justify-between text-[6.5px] font-mono border-t border-slate-900 pt-1.5 mt-1 leading-none text-zinc-500">
                                    <span>CURRENT DEVICE HOUR:</span>
                                    <span className="font-bold text-zinc-300">
                                      {new Date().getHours().toString().padStart(2, '0')}:{new Date().getMinutes().toString().padStart(2, '0')}
                                    </span>
                                  </div>

                                  <div className="flex items-center justify-between text-[7.5px] font-mono leading-none">
                                    <span>SCHEDULE STATUS:</span>
                                    {isPowerSaveScheduleActive() ? (
                                      <span className="text-emerald-400 font-black uppercase tracking-tight flex items-center gap-1">
                                        <span className="relative flex h-1.5 w-1.5 shrink-0">
                                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                                        </span>
                                        FORCED ECO-SAVER ON
                                      </span>
                                    ) : (
                                      <span className="text-zinc-500 font-bold uppercase tracking-tight">STDBY (INACTIVE)</span>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Gemini Intelligent Adaptive Drain Mode section */}
                            <div className="mt-3 pt-2.5 border-t border-slate-800/60 text-slate-300">
                              <div className="flex items-center justify-between mb-1.5">
                                <div className="flex flex-col text-left">
                                  <span className="text-[9px] font-black uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                                    <span className="relative flex h-1.5 w-1.5">
                                      {settings.adaptiveDrainEnabled && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>}
                                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-teal-450"></span>
                                    </span>
                                    Adaptive Drain (Gemini AI)
                                  </span>
                                  <span className="text-[7.5px] text-zinc-400 leading-none mt-0.5">Optimizes GPS & Radio via exhaustion timeline learning</span>
                                </div>
                                <input
                                  type="checkbox"
                                  checked={settings.adaptiveDrainEnabled || false}
                                  onChange={(e) => {
                                    const checked = e.target.checked;
                                    setSettings(prev => ({ ...prev, adaptiveDrainEnabled: checked }));
                                    addLog('info', `🤖 [Adaptive Drain] Intelligent Adaptive battery mode is now: ${checked ? 'ACTIVE' : 'INACTIVE'}`);
                                  }}
                                  className="w-3.5 h-3.5 accent-teal-500 cursor-pointer"
                                />
                              </div>

                              {settings.adaptiveDrainEnabled && (
                                <div className="space-y-2 mt-2 bg-teal-950/25 p-2.5 rounded-lg border border-teal-900/40 text-[8px]">
                                  <div className="flex justify-between font-mono border-b border-teal-900/20 pb-1 leading-none">
                                    <span className="text-teal-450 uppercase">EXHAUSTION TIMELINE:</span>
                                    <span className="font-extrabold text-teal-300 uppercase tracking-wider">
                                      {settings.adaptiveDrainTimeline || 'Calculating...'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between font-mono pb-1 leading-none">
                                    <span className="text-zinc-500 uppercase">GPS INTERVAL ADAPTED:</span>
                                    <span className="font-extrabold text-zinc-300">
                                      {settings.adaptiveDrainGpsInterval ?? 45}s
                                    </span>
                                  </div>
                                  <div className="flex justify-between font-mono border-b border-teal-900/20 pb-1.5 leading-none">
                                    <span className="text-zinc-500 uppercase">RADIO ADAPTERS:</span>
                                    <span className={`font-extrabold ${settings.adaptiveDrainRadioThrottled ? 'text-amber-400' : 'text-emerald-400'}`}>
                                      {settings.adaptiveDrainRadioThrottled ? 'THROTTLED (LOW DRAIN)' : 'ACTIVE (NOMINAL)'}
                                    </span>
                                  </div>
                                  <div className="text-zinc-450 leading-relaxed font-sans text-left mt-1 text-[7.5px] bg-slate-950/80 p-1.5 rounded border border-teal-950">
                                    <div className="text-[6.5px] font-mono font-black text-teal-400 uppercase tracking-wider mb-1 flex justify-between items-center">
                                      <span>Gemini Strategy Insights</span>
                                      {settings.adaptiveDrainLastCalculated && (
                                        <span className="text-[5.5px] text-zinc-500 lowercase">Refreshed: {settings.adaptiveDrainLastCalculated}</span>
                                      )}
                                    </div>
                                    {settings.adaptiveDrainPrediction || 'Waiting for Gemini API analytics...'}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      {/* Monitor Intrusion Face Toggle row */}
                      <div className="bg-slate-950/80 border border-slate-850 p-3 rounded-xl flex items-center justify-between mb-3 shadow shrink-0">
                        <div className="flex flex-col text-left">
                          <span className="text-[11px] font-black uppercase text-slate-300">{t('monitorIntrusions')}</span>
                          <span className="text-[9px] text-slate-500 leading-none mt-0.5">Auto-fire Intruder on facial threat</span>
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

                      {/* Dedicated Emergency Panic Mode Toggle Card */}
                      <div className="bg-red-950/20 border border-red-900/40 p-3 rounded-xl flex items-center justify-between mb-4 shadow shrink-0">
                        <div className="flex items-center gap-2 text-left">
                          <span className="text-sm">🥷</span>
                          <div className="flex flex-col">
                            <span className="text-[11px] font-black uppercase text-red-400 tracking-tight">Emergency Panic Mode</span>
                            <span className="text-[9px] text-zinc-400 leading-none mt-0.5">Immediately black out screen & stealth lock</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[7px] font-mono font-black uppercase px-1 py-0.5 rounded leading-none ${
                            settings.panicMode ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-950 text-slate-500'
                          }`}>
                            {settings.panicMode ? 'ENGAGED' : 'STANDBY'}
                          </span>
                          <input
                            type="checkbox"
                            checked={settings.panicMode}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setSettings(prev => ({ ...prev, panicMode: checked }));
                            }}
                            className="w-10 h-5 bg-slate-950 border border-slate-800 rounded-full appearance-none checked:bg-red-650 relative transition-colors duration-200 cursor-pointer before:content-[''] before:absolute before:w-3.5 before:h-3.5 before:rounded-full before:bg-white before:top-[2px] before:left-[2px] before:transition-all checked:before:translate-x-5"
                          />
                        </div>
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

                        {/* Safe Walk Trip Guard Component Panel */}
                        <div id="safe-walk-trip-guard-panel" className="bg-slate-950 p-3.5 rounded-xl border border-purple-900/40 space-y-3 bg-purple-950/5 text-left">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase text-purple-400 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 inline-block animate-[pulse_1.5s_infinite]" />
                              Safe Walk Trip Guard
                            </span>
                            <span className="text-[8px] text-zinc-400 leading-tight mt-0.5">
                              Failsafe countdown tracker. If you do not mark yourself "Safe" before time runs out, a high-priority distress SOS is auto-broadcasted to all active contacts.
                            </span>
                          </div>

                          {safeWalkActive ? (
                            <div className="bg-slate-900/95 border border-purple-800/40 rounded-lg p-3 space-y-3 animate-[fadeIn_0.2s_ease-out]">
                              {/* Active timer view */}
                              <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                  <span className="text-[7px] font-mono font-bold tracking-widest text-purple-400 uppercase block">GUARD TIMER ACTIVE</span>
                                  <span className="text-2xl font-black font-mono tracking-tight text-white block">
                                    {formatDuration(safeWalkTimeRemaining)}
                                  </span>
                                </div>
                                <div className="flex flex-col items-end">
                                  <span className="text-[8px] font-black uppercase text-amber-500 animate-pulse flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 block animate-ping" />
                                    MONITORING
                                  </span>
                                  <span className="text-[7px] font-mono text-zinc-500 mt-0.5">
                                    Total: {formatDuration(safeWalkTotalTime)}
                                  </span>
                                </div>
                              </div>

                              {/* Progress bar */}
                              <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                                <div 
                                  className="bg-purple-500 h-1.5 transition-all duration-1000"
                                  style={{ width: `${(safeWalkTimeRemaining / safeWalkTotalTime) * 105}%` }}
                                />
                              </div>

                              {/* Controls */}
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSafeWalkActive(false);
                                    addLog('success', '🚶 [Safe Walk Check-in] Checked in successfully! Safe Walk Trip monitoring has been securely disarmed.');
                                  }}
                                  className="flex-1 bg-emerald-650 hover:bg-emerald-550 border-b-2 border-emerald-800 text-white font-black text-[9px] py-1.5 px-2.5 rounded-lg uppercase flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer"
                                >
                                  <Check className="w-3 h-3" />
                                  Check In Safe
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSafeWalkTimeRemaining(prev => prev + 120);
                                    setSafeWalkTotalTime(prev => prev + 120);
                                    addLog('info', '🚶 [Safe Walk Extension] Added +2 minutes to remaining trip duration.');
                                  }}
                                  className="bg-slate-805 hover:bg-slate-750 border border-slate-700 text-slate-200 font-bold text-[9px] py-1.5 px-2 rounded-lg transition-all active:scale-95 cursor-pointer"
                                >
                                  +2 Min
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSafeWalkTimeRemaining(prev => prev + 300);
                                    setSafeWalkTotalTime(prev => prev + 300);
                                    addLog('info', '🚶 [Safe Walk Extension] Added +5 minutes to remaining trip duration.');
                                  }}
                                  className="bg-slate-805 hover:bg-slate-750 border border-slate-700 text-slate-200 font-bold text-[9px] py-1.5 px-2 rounded-lg transition-all active:scale-95 cursor-pointer"
                                >
                                  +5 Min
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {/* Selector & Presets */}
                              <div className="grid grid-cols-5 gap-1.5">
                                {[
                                  { label: '30s', val: 30, desc: '30 seconds (For testing)' },
                                  { label: '2m', val: 120, desc: '2 minutes' },
                                  { label: '5m', val: 300, desc: '5 minutes' },
                                  { label: '15m', val: 900, desc: '15 minutes' },
                                  { label: '30m', val: 1800, desc: '30 minutes' }
                                ].map((preset) => (
                                  <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => {
                                      setSafeWalkInputMinutes(String(preset.val / 60));
                                      setSafeWalkTimeRemaining(preset.val);
                                      setSafeWalkTotalTime(preset.val);
                                      setSafeWalkActive(true);
                                      addLog('info', `🚶 [Safe Walk Initiated] Trip Guard active for ${preset.desc}. Please check in as "safe" before expiry!`);
                                    }}
                                    className="bg-slate-900 hover:bg-slate-850 hover:text-white border border-slate-800 hover:border-purple-800 text-[9px] font-black text-slate-300 py-1.5 px-1 rounded-lg uppercase transition-all duration-200 text-center cursor-pointer block"
                                    title={`Start Trip for ${preset.desc}`}
                                  >
                                    {preset.label}
                                  </button>
                                ))}
                              </div>

                              {/* Custom Duration slider/input segment */}
                              <div className="flex gap-2.5 items-center bg-slate-900 border border-slate-800 p-2 rounded-lg">
                                <span className="text-[8px] uppercase font-bold text-zinc-400 font-mono">Custom Min</span>
                                <input
                                  type="number"
                                  min="1"
                                  max="120"
                                  value={safeWalkInputMinutes}
                                  onChange={(e) => setSafeWalkInputMinutes(e.target.value)}
                                  className="w-14 bg-slate-950 border border-slate-800 rounded p-1 text-white font-mono text-[9.5px] text-center focus:border-purple-500 focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const mins = parseFloat(safeWalkInputMinutes) || 5;
                                    const secs = Math.round(mins * 60);
                                    if (secs <= 0) return;
                                    setSafeWalkTimeRemaining(secs);
                                    setSafeWalkTotalTime(secs);
                                    setSafeWalkActive(true);
                                    addLog('info', `🚶 [Safe Walk Initiated] Trip Guard active for custom duration of ${mins} minutes. Safe travel loop armed.`);
                                  }}
                                  className="flex-1 bg-purple-600 hover:bg-purple-500 border-b-2 border-purple-800 text-white font-extrabold text-[9px] py-1.5 px-3 rounded-md uppercase transition-all cursor-pointer text-center"
                                >
                                  🛡️ Start Trip
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Safety Trends Live Dashboard */}
                        <div id="safety-analytics-dashboard" className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-3 bg-gradient-to-br from-slate-950 to-slate-900/40 text-left">
                          <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                              <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider flex items-center gap-1.5">
                                <BarChart2 className="w-3.5 h-3.5" />
                                Safety Analytics
                              </span>
                              <span className="text-[8px] text-zinc-400 mt-0.5">
                                Real-time dynamic emergency telemetry & trigger history
                              </span>
                            </div>

                            {/* Tab Switcher */}
                            <div className="flex bg-slate-900 p-0.5 rounded-md border border-slate-800 shrink-0">
                              <button
                                type="button"
                                onClick={() => setActiveChartTab('CATEGORIES')}
                                className={`text-[8px] font-black uppercase px-1.5 py-1 rounded transition-colors cursor-pointer ${
                                  activeChartTab === 'CATEGORIES'
                                    ? 'bg-amber-500 text-slate-950 font-black shadow'
                                    : 'text-slate-400 hover:text-white'
                                }`}
                              >
                                Categories
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveChartTab('TRENDS')}
                                className={`text-[8px] font-black uppercase px-1.5 py-1 rounded transition-colors cursor-pointer ${
                                  activeChartTab === 'TRENDS'
                                    ? 'bg-amber-500 text-slate-950 font-black shadow'
                                    : 'text-slate-400 hover:text-white'
                                }`}
                              >
                                6-Day Volume
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveChartTab('BATTERY')}
                                className={`text-[8px] font-black uppercase px-1.5 py-1 rounded transition-colors cursor-pointer ${
                                  activeChartTab === 'BATTERY'
                                    ? 'bg-emerald-500 text-slate-950 font-black shadow'
                                    : 'text-slate-400 hover:text-white'
                                }`}
                              >
                                Battery (24h)
                              </button>
                            </div>
                          </div>

                          {/* Render active chart view */}
                          <div className="h-44 w-full bg-slate-900/45 rounded-lg border border-slate-900 select-none p-1.5 pt-3">
                            {activeChartTab === 'CATEGORIES' && (
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                  data={categoriesChartData}
                                  layout="vertical"
                                  margin={{ top: 0, right: 10, left: -10, bottom: 0 }}
                                >
                                  <XAxis
                                    type="number"
                                    stroke="#64748b"
                                    fontSize={8}
                                    fontWeight="bold"
                                    tickLine={false}
                                    axisLine={false}
                                    allowDecimals={false}
                                  />
                                  <YAxis
                                    dataKey="name"
                                    type="category"
                                    stroke="#94a3b8"
                                    fontSize={8}
                                    fontWeight="bold"
                                    tickLine={false}
                                    axisLine={false}
                                    width={55}
                                  />
                                  <Tooltip
                                    cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }}
                                    content={({ active, payload }) => {
                                      if (active && payload && payload.length) {
                                        const node = payload[0].payload;
                                        return (
                                          <div className="bg-slate-950 border border-slate-800 p-1.5 rounded-md text-[8.5px] font-mono shadow-xl text-slate-100 z-50">
                                            <p className="font-bold uppercase tracking-wider text-slate-400 mb-0.5">{node.name}</p>
                                            <p className="font-extrabold text-amber-500 text-[8.5px]">Active Spikes: <span className="text-white text-[10px] font-black">{node.count}</span></p>
                                          </div>
                                        );
                                      }
                                      return null;
                                    }}
                                  />
                                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={8}>
                                    {categoriesChartData.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                  </Bar>
                                </BarChart>
                              </ResponsiveContainer>
                            )}

                            {activeChartTab === 'TRENDS' && (
                              <ResponsiveContainer width="100%" height="100%">
                                <AreaChart
                                  data={weeklyTrendData}
                                  margin={{ top: 5, right: 10, left: -25, bottom: 0 }}
                                >
                                  <defs>
                                    <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4}/>
                                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0}/>
                                    </linearGradient>
                                  </defs>
                                  <XAxis
                                    dataKey="day"
                                    stroke="#64748b"
                                    fontSize={8}
                                    fontWeight="bold"
                                    tickLine={false}
                                    axisLine={false}
                                  />
                                  <YAxis
                                    stroke="#64748b"
                                    fontSize={8}
                                    fontWeight="bold"
                                    tickLine={false}
                                    axisLine={false}
                                    allowDecimals={false}
                                  />
                                  <Tooltip
                                    content={({ active, payload }) => {
                                      if (active && payload && payload.length) {
                                        return (
                                          <div className="bg-slate-950 border border-slate-800 p-1.5 rounded-md text-[8.5px] font-mono shadow-xl text-slate-100 z-50">
                                            <p className="font-bold text-slate-400 mb-0.5">{payload[0].payload.day}</p>
                                            <p className="font-extrabold text-amber-500 text-[8.5px]">Alerts: <span className="text-white text-[10px] font-black">{payload[0].value}</span></p>
                                          </div>
                                        );
                                      }
                                      return null;
                                    }}
                                  />
                                  <Area
                                    type="monotone"
                                    dataKey="alerts"
                                    stroke="#f59e0b"
                                    strokeWidth={2}
                                    fillOpacity={1}
                                    fill="url(#colorAlerts)"
                                    activeDot={{ r: 4, stroke: '#15171c', strokeWidth: 1.5 }}
                                  />
                                </AreaChart>
                              </ResponsiveContainer>
                            )}

                            {activeChartTab === 'BATTERY' && (
                              <ResponsiveContainer width="100%" height="100%">
                                <LineChart
                                  data={batteryDrainageData}
                                  margin={{ top: 5, right: 10, left: -25, bottom: 0 }}
                                >
                                  <XAxis
                                    dataKey="time"
                                    stroke="#64748b"
                                    fontSize={7}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(v, idx) => (idx % 6 === 0 ? v : '')}
                                  />
                                  <YAxis
                                    stroke="#64748b"
                                    fontSize={8}
                                    fontWeight="bold"
                                    tickLine={false}
                                    axisLine={false}
                                    domain={[0, 100]}
                                  />
                                  <Tooltip
                                    content={({ active, payload }) => {
                                      if (active && payload && payload.length) {
                                        const node = payload[0].payload;
                                        return (
                                          <div className="bg-slate-950 border border-slate-800 p-2 rounded-md text-[8.5px] font-mono shadow-2xl text-slate-100 z-50 max-w-[180px]">
                                            <p className="font-black text-emerald-400 border-b border-slate-900 pb-1 mb-1">⏰ {node.time}</p>
                                            <p className="font-bold text-slate-350 select-none">Charge: <span className="text-white font-black">{node.battery}%</span></p>
                                            <p className="font-bold text-rose-450 mt-0.5 select-none">Est. Drain: <span className="text-rose-400 font-extrabold">-{node.drain}%</span></p>
                                            <div className="mt-1.5 pt-1.5 border-t border-slate-900 text-zinc-400 text-[7.5px] leading-snug">
                                              🛡️ <span className="text-zinc-300 font-bold">{node.activity}</span>
                                            </div>
                                          </div>
                                        );
                                      }
                                      return null;
                                    }}
                                  />
                                  <Line
                                    type="monotone"
                                    dataKey="battery"
                                    stroke="#10b981"
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 4, stroke: '#15171c', strokeWidth: 1.5 }}
                                  />
                                </LineChart>
                              </ResponsiveContainer>
                            )}
                          </div>

                          {/* Visual Summary stats block */}
                          <div className="grid grid-cols-3 gap-2 text-center pt-1 shrink-0">
                            <div className="bg-slate-900 border border-slate-850 p-1.5 rounded-md flex flex-col justify-center">
                              <span className="text-[6.5px] font-mono uppercase tracking-widest text-slate-500 font-bold">TOTAL DISPATCHES</span>
                              <span className="text-xs font-black text-amber-500 font-mono mt-0.5">
                                {recentAlerts.length}
                              </span>
                            </div>
                            <div className="bg-slate-900 border border-slate-850 p-1.5 rounded-md flex flex-col justify-center">
                              <span className="text-[6.5px] font-mono uppercase tracking-widest text-slate-500 font-bold">CRITICAL SPIKES</span>
                              <span className="text-xs font-black text-red-500 font-mono mt-0.5">
                                {categoriesChartData.filter(c => c.count > 0).length}
                              </span>
                            </div>
                            <div className="bg-slate-900 border border-slate-850 p-1.5 rounded-md flex flex-col justify-center">
                              <span className="text-[6.5px] font-mono uppercase tracking-widest text-slate-500 font-bold">STATUS LEVEL</span>
                              <span className="text-[8.5px] font-black uppercase text-emerald-400 font-display mt-0.5 tracking-wider animate-[pulse_1.5s_infinite]">
                                SECURED
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Quick Contact Grid - Highly Interactive Component */}
                        <div id="quick-contact-grid-panel" className="bg-slate-950 p-3.5 rounded-xl border border-teal-900/40 space-y-3 bg-teal-950/5 text-left">
                          <div className="flex flex-col gap-2.5 border-b border-slate-900/60 pb-2.5">
                            <div className="flex items-center justify-between">
                              <div className="flex flex-col">
                                <span className="text-[10px] font-black uppercase text-teal-400 flex items-center gap-1.5">
                                  <Users className="w-3.5 h-3.5 text-teal-500" />
                                  Quick Contacts Grid
                                </span>
                                <span className="text-[8px] text-zinc-400 leading-tight mt-0.5">
                                  Simple popup form to instantly add, edit or remove responder details.
                                </span>
                              </div>
                              <div className="flex gap-1.5 items-center shrink-0">
                                <button
                                  type="button"
                                  onClick={handleExportContactsCSV}
                                  className="bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800 font-extrabold text-[8.5px] py-1 px-2 rounded-lg flex items-center gap-1 uppercase select-none transition-colors active:scale-95 cursor-pointer"
                                  title="Export all contacts as a downloadable CSV file to back up your data externally."
                                >
                                  <Download className="w-3 h-3 text-teal-500" />
                                  <span>Export Backup</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={startQrScanner}
                                  className="bg-amber-600/90 hover:bg-amber-500 text-white font-extrabold text-[8.5px] py-1 px-2 rounded-lg flex items-center gap-1 uppercase select-none transition-colors active:scale-95 cursor-pointer"
                                  title="Scan a vCard QR code using your webcam to register a new contact instantaneously."
                                >
                                  <QrCode className="w-3 h-3" />
                                  <span>Scan QR</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={openAddContactModal}
                                  className="bg-teal-600 hover:bg-teal-500 text-white font-extrabold text-[8.5px] py-1 px-2 rounded-lg flex items-center gap-1 uppercase select-none transition-colors active:scale-95 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Add</span>
                                </button>
                              </div>
                            </div>

                            {/* Persistent 'Quick Search' filter & dynamic sorting inside the header */}
                            <div className="relative">
                              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-teal-500" />
                              <input
                                type="text"
                                value={quickContactSearch}
                                onChange={(e) => setQuickContactSearch(e.target.value)}
                                placeholder="Quick Search contacts by name, phone, group, or custom tags..."
                                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-7.5 pr-6 py-1 text-[8.5px] text-white placeholder-slate-500 font-sans focus:outline-none focus:border-teal-500/65"
                                title="Enter terms to immediately filter active contacts"
                              />
                              {quickContactSearch && (
                                <button
                                  type="button"
                                  onClick={() => setQuickContactSearch('')}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-slate-400 hover:text-white cursor-pointer px-1 font-sans"
                                >
                                  ✕
                                </button>
                              )}
                            </div>

                            {/* Dropdowns row: Sorting and Priority Multi-select */}
                            <div className="flex gap-1.5 items-center justify-between">
                              {/* Custom Multi-select Dropdown Filter for Priority */}
                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={() => setIsPriorityDropdownOpen(!isPriorityDropdownOpen)}
                                  className="bg-slate-900 border border-slate-800 hover:border-teal-500/40 rounded-lg px-2 py-1 text-[8.5px] text-zinc-300 hover:text-white font-sans flex items-center justify-between gap-1 w-[165px] h-[23px] cursor-pointer transition-colors"
                                  title="Filter by Contact Priority level"
                                >
                                  <div className="flex items-center gap-1 truncate max-w-[135px]">
                                    <span className={`w-1.5 h-1.5 rounded-full ${selectedPriorities.length > 0 ? 'bg-teal-400 animate-pulse' : 'bg-zinc-600'}`}></span>
                                    <span className="truncate">Priority: {selectedPriorities.length === 3 ? 'All Levels' : selectedPriorities.length === 0 ? 'None selected' : selectedPriorities.join(', ')}</span>
                                  </div>
                                  <span className="text-[6.5px] font-mono text-zinc-550">▼</span>
                                </button>
                                
                                {isPriorityDropdownOpen && (
                                  <>
                                    <div 
                                      className="fixed inset-0 z-40" 
                                      onClick={() => setIsPriorityDropdownOpen(false)}
                                    />
                                    <div className="absolute left-0 mt-1 w-[165px] bg-slate-900 border border-slate-800 rounded-lg shadow-2xl py-1.5 z-55 text-left animate-[zoomIn_0.08s_ease-out]">
                                      <div className="px-2.5 py-1 border-b border-slate-850 text-[7px] font-black uppercase text-teal-400 tracking-wider">
                                        Priority Levels Filter
                                      </div>
                                      <div className="py-1 space-y-0.5 animate-[fadeIn_0.1s_ease-out]">
                                        {['High', 'Medium', 'Low'].map((level) => {
                                          const isChecked = selectedPriorities.includes(level);
                                          const count = contacts.filter((c) => {
                                            const freq = c.alertFrequency || 0;
                                            const priority = freq >= 10 ? 'High' : (freq >= 5 ? 'Medium' : 'Low');
                                            return priority === level && (selectedGroupFilter === 'All' || (c.group || 'Other') === selectedGroupFilter);
                                          }).length;
                                          
                                          let colorClass = 'text-emerald-400 bg-emerald-950/40';
                                          if (level === 'High') colorClass = 'text-red-400 bg-red-950/40';
                                          else if (level === 'Medium') colorClass = 'text-amber-500 bg-amber-950/40';

                                          return (
                                            <label
                                              key={level}
                                              className="flex items-center justify-between px-2.5 py-1 hover:bg-slate-800/80 cursor-pointer select-none transition-colors group"
                                            >
                                              <div className="flex items-center gap-1.5">
                                                <input
                                                  type="checkbox"
                                                  checked={isChecked}
                                                  onChange={() => {
                                                    if (isChecked) {
                                                      setSelectedPriorities(prev => prev.filter(p => p !== level));
                                                    } else {
                                                      setSelectedPriorities(prev => [...prev, level]);
                                                    }
                                                  }}
                                                  className="rounded bg-slate-950 border-slate-800 accent-teal-500 focus:ring-0 focus:ring-offset-0 w-2.5 h-2.5 cursor-pointer"
                                                />
                                                <span className={`text-[8px] font-bold ${isChecked ? 'text-zinc-200' : 'text-zinc-500 group-hover:text-zinc-300'}`}>
                                                  {level} Priority
                                                </span>
                                              </div>
                                              <span className={`text-[6.5px] px-1 py-0.2 rounded font-mono ${colorClass}`}>
                                                {count}
                                              </span>
                                            </label>
                                          );
                                        })}
                                      </div>
                                      <div className="flex justify-between items-center px-2.5 pt-1.5 mt-1 border-t border-slate-850">
                                        <button
                                          type="button"
                                          onClick={() => setSelectedPriorities(['High', 'Medium', 'Low'])}
                                          className="text-[6.5px] text-teal-400 hover:text-teal-300 font-extrabold uppercase transition-colors"
                                        >
                                          All
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setSelectedPriorities([])}
                                          className="text-[6.5px] text-zinc-500 hover:text-zinc-300 font-extrabold uppercase transition-colors"
                                        >
                                          Reset
                                        </button>
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5">
                                <label className="text-[7.5px] uppercase font-bold text-zinc-500 font-mono">Sort:</label>
                                <select
                                  value={quickContactSortBy}
                                  onChange={(e) => setQuickContactSortBy(e.target.value as any)}
                                  className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-[8.5px] text-zinc-300 font-sans focus:outline-none focus:border-teal-500/65 cursor-pointer max-w-[95px] h-[23px]"
                                  title="Sort Contacts"
                                >
                                  <option value="none">Default</option>
                                  <option value="name">A-Z Name</option>
                                  <option value="group">Group Type</option>
                                  <option value="lastContacted">Most Recent</option>
                                  <option value="alertFrequency">Alert Freq</option>
                                </select>
                              </div>
                            </div>
                          </div>

                          {/* Horizontal Emergency Group Filters */}
                          <div 
                            id="emergency-group-tabs-filter" 
                            className="flex items-center gap-1 overflow-x-auto pb-1.5 scrollbar-none"
                            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                          >
                            {['All', 'Family', 'Emergency Services', 'Police', 'Other', ...(() => {
                              const uniqueCustom = new Set(contacts.map(c => c.group).filter(Boolean));
                              uniqueCustom.delete('Family');
                              uniqueCustom.delete('Emergency Services');
                              uniqueCustom.delete('Police');
                              uniqueCustom.delete('Other');
                              return Array.from(uniqueCustom);
                            })()].map((group) => {
                              const isSelected = selectedGroupFilter === group;
                              const matchingCount = contacts.filter(c => group === 'All' || (c.group || 'Other') === group).length;
                              return (
                                <button
                                  key={group}
                                  type="button"
                                  onClick={() => setSelectedGroupFilter(group)}
                                  className={`px-2 py-1 text-[7.5px] font-black uppercase tracking-wider rounded-md border whitespace-nowrap transition-all duration-150 cursor-pointer flex items-center gap-1 ${
                                    isSelected
                                      ? 'bg-teal-950/80 text-teal-400 border-teal-500/80 shadow-sm shadow-teal-500/20'
                                      : 'bg-slate-900 border-slate-800 hover:text-slate-200 hover:border-slate-750'
                                  }`}
                                >
                                  <span>{group}</span>
                                  <span className={`text-[6.5px] px-1 rounded-full ${
                                    isSelected ? 'bg-teal-900 text-teal-300 font-black' : 'bg-slate-950 text-slate-500'
                                  }`}>
                                    {matchingCount}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-slate-900 max-h-[175px] overflow-y-auto pr-0.5">
                            {(() => {
                              const filtered = contacts.filter((c) => {
                                const term = quickContactSearch.toLowerCase().trim();
                                const freq = c.alertFrequency || 0;
                                const priority = freq >= 10 ? 'High' : (freq >= 5 ? 'Medium' : 'Low');
                                const matchesPriority = selectedPriorities.includes(priority);

                                if (!matchesPriority) return false;

                                const matchesSearch = !term || (
                                  c.name.toLowerCase().includes(term) ||
                                  c.phone.includes(term) ||
                                  (c.group || '').toLowerCase().includes(term) ||
                                  (c.tags && c.tags.some(tag => tag.toLowerCase().includes(term)))
                                );

                                if (selectedGroupFilter === 'All') return matchesSearch;
                                const contactGroup = c.group || 'Other';
                                return matchesSearch && contactGroup === selectedGroupFilter;
                              });

                              // Sort contacts based on chosen method, keeping pinned ones ALWAYS on top
                              filtered.sort((a, b) => {
                                const aPinned = pinnedContactIds.includes(a.id);
                                const bPinned = pinnedContactIds.includes(b.id);
                                if (aPinned && !bPinned) return -1;
                                if (!aPinned && bPinned) return 1;

                                if (quickContactSortBy === 'name') {
                                  return a.name.localeCompare(b.name);
                                } else if (quickContactSortBy === 'group') {
                                  return (a.group || 'Other').localeCompare(b.group || 'Other');
                                } else if (quickContactSortBy === 'lastContacted') {
                                  const dateA = a.lastContacted ? new Date(a.lastContacted).getTime() : 0;
                                  const dateB = b.lastContacted ? new Date(b.lastContacted).getTime() : 0;
                                  return dateB - dateA; // descending
                                } else if (quickContactSortBy === 'alertFrequency') {
                                  return (b.alertFrequency || 0) - (a.alertFrequency || 0); // descending
                                }
                                return 0;
                              });

                              if (filtered.length === 0) {
                                return (
                                  <div className="col-span-2 text-center py-4 text-[9px] text-zinc-500 font-mono">
                                    No matching contacts found
                                  </div>
                                );
                              }

                              return filtered.map((contact) => {
                                const isGroupEnabled = settings.enabledGroups ? settings.enabledGroups.includes(contact.group || 'Other') : true;
                                const isContactPinned = pinnedContactIds.includes(contact.id);
                                return (
                                  <div
                                    key={contact.id}
                                    onContextMenu={(e) => {
                                      e.preventDefault();
                                      const container = document.getElementById('smartphone-screen-content');
                                      let x = 120;
                                      let y = 200;
                                      if (container) {
                                        const rect = container.getBoundingClientRect();
                                        x = Math.max(10, Math.min(rect.width - 130, e.clientX - rect.left));
                                        y = Math.max(10, Math.min(rect.height - 120, e.clientY - rect.top));
                                      }
                                      setContactContextMenu({
                                        contact,
                                        clientX: x,
                                        clientY: y
                                      });
                                    }}
                                    onTouchStart={(e) => {
                                      const touch = e.touches[0];
                                      const cx = touch.clientX;
                                      const cy = touch.clientY;
                                      const timer = setTimeout(() => {
                                        const container = document.getElementById('smartphone-screen-content');
                                        let x = 120;
                                        let y = 200;
                                        if (container) {
                                          const rect = container.getBoundingClientRect();
                                          x = Math.max(10, Math.min(rect.width - 130, cx - rect.left));
                                          y = Math.max(10, Math.min(rect.height - 120, cy - rect.top));
                                        }
                                        setContactContextMenu({
                                          contact,
                                          clientX: x,
                                          clientY: y
                                        });
                                      }, 600);
                                      (e.currentTarget as any)._longPressTimer = timer;
                                    }}
                                    onTouchEnd={(e) => {
                                      if ((e.currentTarget as any)._longPressTimer) {
                                        clearTimeout((e.currentTarget as any)._longPressTimer);
                                      }
                                    }}
                                    onTouchMove={(e) => {
                                      if ((e.currentTarget as any)._longPressTimer) {
                                        clearTimeout((e.currentTarget as any)._longPressTimer);
                                      }
                                    }}
                                    onMouseDown={(e) => {
                                      const cx = e.clientX;
                                      const cy = e.clientY;
                                      const timer = setTimeout(() => {
                                        const container = document.getElementById('smartphone-screen-content');
                                        let x = 120;
                                        let y = 200;
                                        if (container) {
                                          const rect = container.getBoundingClientRect();
                                          x = Math.max(10, Math.min(rect.width - 130, cx - rect.left));
                                          y = Math.max(10, Math.min(rect.height - 120, cy - rect.top));
                                        }
                                        setContactContextMenu({
                                          contact,
                                          clientX: x,
                                          clientY: y
                                        });
                                      }, 600);
                                      (e.currentTarget as any)._mouseHoldTimer = timer;
                                    }}
                                    onMouseUp={(e) => {
                                      if ((e.currentTarget as any)._mouseHoldTimer) {
                                        clearTimeout((e.currentTarget as any)._mouseHoldTimer);
                                      }
                                    }}
                                    onMouseLeave={(e) => {
                                      if ((e.currentTarget as any)._mouseHoldTimer) {
                                        clearTimeout((e.currentTarget as any)._mouseHoldTimer);
                                      }
                                    }}
                                    className={`p-2 rounded-lg border flex flex-col justify-between min-h-[118px] h-auto pb-1.5 relative transition-all group select-none ${
                                      isGroupEnabled 
                                        ? isContactPinned
                                          ? 'bg-slate-900 border-amber-500/40 hover:border-amber-500 shadow-md shadow-amber-955/5 ring-1 ring-amber-500/10'
                                          : 'bg-slate-900/95 border-slate-800 hover:border-teal-500/50' 
                                        : 'bg-slate-950/60 border-slate-900 opacity-60'
                                    }`}
                                  >
                                    <div className="min-w-0">
                                      <div className="flex items-center justify-between gap-1">
                                        <div className="flex items-center gap-1 min-w-0 flex-1">
                                          <input
                                            type="checkbox"
                                            checked={selectedContactIds.includes(contact.id)}
                                            onChange={(e) => {
                                              e.stopPropagation();
                                              const cid = contact.id;
                                              if (selectedContactIds.includes(cid)) {
                                                setSelectedContactIds(prev => prev.filter(id => id !== cid));
                                              } else {
                                                setSelectedContactIds(prev => [...prev, cid]);
                                              }
                                            }}
                                            className="w-3 h-3 rounded border border-slate-700 bg-slate-950 text-teal-500 focus:ring-0 focus:ring-offset-0 cursor-pointer accent-teal-600 shrink-0 transition-opacity"
                                            onClick={(e) => e.stopPropagation()}
                                          />
                                          <div className="relative group/avatar shrink-0 select-none">
                                            <div className="w-6 h-6 rounded-full overflow-hidden border border-slate-700 bg-slate-950 flex items-center justify-center relative shadow-inner">
                                              {contact.profilePhoto ? (
                                                <img 
                                                  src={contact.profilePhoto} 
                                                  alt="" 
                                                  className="w-full h-full object-cover" 
                                                  referrerPolicy="no-referrer"
                                                />
                                              ) : (
                                                <User className="w-3 h-3 text-zinc-400" />
                                              )}
                                            </div>
                                            {/* Hover Upload Label Button Overlay */}
                                            <label 
                                              className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-slate-950 hover:bg-teal-950 border border-slate-800 hover:border-teal-500/50 text-slate-400 hover:text-teal-400 flex items-center justify-center shadow-md transition-all cursor-pointer pointer-events-auto shrink-0"
                                              title="Upload profile photo from local files"
                                              onClick={(e) => e.stopPropagation()}
                                            >
                                              <Upload className="w-1.5 h-1.5 shrink-0" />
                                              <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(e) => {
                                                  const file = e.target.files?.[0];
                                                  if (file) {
                                                    const reader = new FileReader();
                                                    reader.onloadend = () => {
                                                      const dataUrl = reader.result as string;
                                                      setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, profilePhoto: dataUrl } : c));
                                                      addLog('success', `👤 Profile photo uploaded successfully for responder "${contact.name}".`);
                                                    };
                                                    reader.readAsDataURL(file);
                                                  }
                                                }}
                                              />
                                            </label>
                                          </div>
                                          <span className="text-[9px] font-black text-slate-100 truncate flex-1 block flex items-center gap-1">
                                            {isContactPinned && (
                                              <Pin className="w-2 h-2 text-amber-500 fill-amber-500 shrink-0 transform -rotate-45" title="Pinned to top" />
                                            )}
                                            <span className="truncate block leading-none">
                                              <span className="truncate block font-black">{contact.name || 'Anonymous'}</span>
                                              {contact.tags && contact.tags.length > 0 && (
                                                <span className="flex flex-wrap gap-0.5 mt-0.5 overflow-hidden max-h-[16px] leading-none select-none">
                                                  {contact.tags.map((tag) => (
                                                    <span key={tag} className="text-[5.5px] font-black uppercase bg-teal-955/80 border border-teal-900/50 text-teal-400 px-1 rounded-full whitespace-nowrap leading-none py-0.5">
                                                      {tag}
                                                    </span>
                                                  ))}
                                                </span>
                                              )}
                                            </span>
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-1 shrink-0">
                                          <span className={`text-[6px] font-extrabold uppercase px-1 rounded shrink-0 font-mono ${
                                            contact.group === 'Family' ? 'bg-purple-950/80 text-purple-400 border border-purple-900/60' :
                                            contact.group === 'Emergency Services' ? 'bg-blue-950/80 text-blue-400 border border-blue-900/60' :
                                            contact.group === 'Police' ? 'bg-red-950/80 text-red-400 border border-red-900/60' :
                                            'bg-zinc-950/80 text-zinc-400 border border-zinc-900/60'
                                          }`}>
                                            {(() => {
                                              const g = (contact.group || '').toLowerCase();
                                              const icon = g.includes('family') ? (
                                                <Users className="w-2 h-2 text-purple-400 shrink-0" />
                                              ) : g.includes('emergency') || g.includes('medical') || g.includes('hospital') || g.includes('health') || g.includes('rescue') ? (
                                                <Activity className="w-2 h-2 text-blue-400 shrink-0" />
                                              ) : g.includes('police') || g.includes('law') || g.includes('security') || g.includes('sheriff') ? (
                                                <ShieldCheck className="w-2 h-2 text-red-400 shrink-0" />
                                              ) : (
                                                <ShieldAlert className="w-2 h-2 text-zinc-400 shrink-0" />
                                              );
                                              return (
                                                <span className="flex items-center gap-1">
                                                  {icon}
                                                  <span className="truncate max-w-[45px] leading-none">{contact.group || 'Other'}</span>
                                                </span>
                                              );
                                            })()}
                                          </span>
                                          
                                          {/* Mini Action Dots Menu Trigger */}
                                          <button
                                            type="button"
                                            onClick={() => setActiveQuickActionCardId(activeQuickActionCardId === contact.id ? null : contact.id)}
                                            className="p-1 rounded bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-850 cursor-pointer pointer-events-auto transition-colors"
                                            title="Quick Actions Menu"
                                          >
                                            <MoreVertical className="w-2.5 h-2.5" />
                                          </button>
                                        </div>
                                      </div>
                                      <div className="flex items-center justify-between gap-1 mt-0.5">
                                        <span className="text-[8px] font-mono text-zinc-400 truncate">
                                          {contact.phone || 'No phone'}
                                        </span>

                                        <div className="flex items-center gap-1 shrink-0">
                                          {/* Color-coded dynamic alertFrequency Priority Badge */}
                                          {(() => {
                                            const freq = contact.alertFrequency || 0;
                                            let badgeStyle = '';
                                            let label = '';
                                            if (freq >= 10) {
                                              badgeStyle = 'bg-red-950/80 text-red-400 border border-red-900/50';
                                              label = 'High';
                                            } else if (freq >= 5) {
                                              badgeStyle = 'bg-amber-950/80 text-amber-500 border border-amber-900/50';
                                              label = 'Medium';
                                            } else {
                                              badgeStyle = 'bg-emerald-950/80 text-emerald-400 border border-emerald-900/50';
                                              label = 'Low';
                                            }
                                            return (
                                              <span 
                                                className={`text-[6.5px] font-black uppercase px-1 rounded-sm ${badgeStyle}`}
                                                title={`Alert Frequency: ${freq}x times per cycle`}
                                              >
                                                {label}
                                              </span>
                                            );
                                          })()}

                                          {/* Silent Status Marker of Assigned Quick Action */}
                                          {contact.quickAction && contact.quickAction !== 'none' && (
                                            <span className="text-[6.5px] text-teal-400 font-mono font-black uppercase tracking-tight flex items-center gap-0.5" title={`Assigned: ${getQuickActionLabel(contact.quickAction)}`}>
                                              ⚡{contact.quickAction === 'location' ? 'LOC' : contact.quickAction === 'call' ? 'CALL' : 'SMS'}
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      {/* Email address with direct Mailto link */}
                                      {contact.email ? (
                                        <a
                                          href={`mailto:${contact.email}`}
                                          onClick={(e) => e.stopPropagation()}
                                          className="flex items-center gap-1 mt-0.5 text-[7.5px] text-sky-400 hover:text-sky-300 font-medium truncate pointer-events-auto cursor-pointer"
                                          title={`Email ${contact.name}: ${contact.email}`}
                                        >
                                          <Mail className="w-2 h-2 text-sky-500 shrink-0" />
                                          <span className="truncate hover:underline">{contact.email}</span>
                                        </a>
                                      ) : (
                                        <div className="flex items-center gap-1 mt-0.5 text-[7.5px] text-zinc-650 font-mono italic">
                                          <Mail className="w-2 h-2 text-zinc-700 shrink-0 opacity-40" />
                                          <span>No email defined</span>
                                        </div>
                                      )}

                                      {/* Telemetry metrics sub-row (frequency + last contacted time) */}
                                      <div className="flex items-center justify-between gap-1 mt-0.5 text-[7px] text-zinc-500 font-mono leading-none">
                                        <span>Freq: <b className="text-zinc-300 font-extrabold">{contact.alertFrequency || 0}x</b></span>
                                        <span className="truncate max-w-[65%]">
                                          Last: {contact.lastContacted ? (() => {
                                            const d = new Date(contact.lastContacted);
                                            const month = d.toLocaleDateString('en-US', { month: 'short' });
                                            const day = d.getDate();
                                            const timeStr = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
                                            return `${month} ${day}, ${timeStr}`;
                                          })() : 'Never'}
                                        </span>
                                      </div>
                                    </div>
                                    
                                    <div className="flex justify-between items-center gap-1 pt-1 mt-auto shrink-0 border-t border-slate-900">
                                      {/* Immediate Trigger Shortcut Button */}
                                      {contact.quickAction && contact.quickAction !== 'none' ? (
                                        <button
                                          type="button"
                                          onClick={() => handleExecuteQuickAction(contact)}
                                          className="text-[7.5px] font-black text-amber-400 hover:text-white flex items-center gap-0.5 px-1.5 py-0.5 bg-amber-950/40 hover:bg-amber-950 rounded border border-amber-900/40 hover:border-amber-700 transition-all cursor-pointer pointer-events-auto"
                                          title={`Run shortcut: ${getQuickActionLabel(contact.quickAction)}`}
                                        >
                                          <Zap className="w-1.5 h-1.5 text-amber-400 animate-pulse" />
                                          <span>Trigger</span>
                                        </button>
                                      ) : (
                                        <span className="text-[6px] font-mono text-zinc-650 italic">No Quick Action</span>
                                      )}

                                      <div className="flex gap-1">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setQrShareContact(contact);
                                            addLog('info', `📲 Generated credential QR for "${contact.name}".`);
                                          }}
                                          className="text-[7.5px] font-bold text-amber-400 hover:text-white flex items-center gap-0.5 px-1 py-0.5 bg-slate-950 hover:bg-amber-950 rounded border border-slate-800 transition-colors pointer-events-auto cursor-pointer"
                                          title="Share QR Code"
                                        >
                                          <QrCode className="w-2 h-2" />
                                          <span>QR</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDownloadContactQR(contact)}
                                          className="text-[7.5px] font-bold text-emerald-400 hover:text-white flex items-center gap-0.5 px-1 py-0.5 bg-slate-950 hover:bg-emerald-950 rounded border border-slate-800 transition-colors pointer-events-auto cursor-pointer"
                                          title="Download contact QR code PNG format"
                                        >
                                          <Download className="w-2 h-2" />
                                          <span>DL</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => openEditContactModal(contact)}
                                          className="text-[7.5px] font-bold text-teal-400 hover:text-white flex items-center gap-0.5 px-1 py-0.5 bg-slate-950 hover:bg-teal-950 rounded border border-slate-800 transition-colors pointer-events-auto cursor-pointer"
                                          title="Edit Contact"
                                        >
                                          <Edit2 className="w-2 h-2" />
                                          <span>Edit</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setDeleteConfirmContact(contact)}
                                          className="text-[7.5px] font-bold text-red-400 hover:text-white flex items-center gap-0.5 px-1 py-0.5 bg-slate-950 hover:bg-red-950 rounded border border-slate-800 transition-colors pointer-events-auto cursor-pointer"
                                          title="Delete Contact"
                                        >
                                          <Trash2 className="w-2 h-2" />
                                        </button>
                                      </div>
                                    </div>

                                    {/* Quick Actions Dropdown Overlay Card */}
                                    {activeQuickActionCardId === contact.id && (
                                      <div className="absolute right-1 top-6 z-40 bg-slate-950 border border-slate-750/90 rounded-lg shadow-2xl py-1 w-40 text-left animate-[fadeIn_0.1s_ease-out] select-none">
                                        
                                        {/* SECTION 1: DISCOVERABLE CONTEXT ACTIONS */}
                                        <div className="px-1.5 py-1 border-b border-slate-900 text-[6px] uppercase font-black text-slate-400 tracking-wider">
                                          Responder Actions
                                        </div>
                                        
                                        <div className="py-0.5 space-y-0.5">
                                          {/* Pin to top Toggle Action */}
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const cid = contact.id;
                                              const isPinned = pinnedContactIds.includes(cid);
                                              if (isPinned) {
                                                setPinnedContactIds(prev => prev.filter(id => id !== cid));
                                                addLog('info', `📌 Unpinned contact "${contact.name}" from priority top.`);
                                              } else {
                                                setPinnedContactIds(prev => [...prev, cid]);
                                                addLog('success', `📌 Pinned contact "${contact.name}" to top priorities.`);
                                              }
                                              setActiveQuickActionCardId(null);
                                            }}
                                            className="w-full text-left px-2 py-1 text-[7.5px] font-bold text-slate-200 hover:text-white hover:bg-slate-900 rounded flex items-center gap-1.5 cursor-pointer transition-colors"
                                          >
                                            {pinnedContactIds.includes(contact.id) ? (
                                              <>
                                                <PinOff className="w-2 h-2 text-zinc-400 shrink-0" />
                                                <span>Unpin from Top</span>
                                              </>
                                            ) : (
                                              <>
                                                <Pin className="w-2 h-2 text-amber-500 shrink-0 transform -rotate-45" />
                                                <span className="font-extrabold text-amber-400">Pin to Top</span>
                                              </>
                                            )}
                                          </button>

                                          {/* Email Action button */}
                                          <button
                                            type="button"
                                            onClick={() => {
                                              if (contact.email) {
                                                window.location.href = `mailto:${contact.email}`;
                                                addLog('success', `✉️ Dispatched email carrier package to SMTP server: ${contact.email}`);
                                              } else {
                                                addLog('warning', `⚠️ No email defined for contact "${contact.name}".`);
                                              }
                                              setActiveQuickActionCardId(null);
                                            }}
                                            className={`w-full text-left px-2 py-1 text-[7.5px] font-bold rounded flex items-center gap-1.5 cursor-pointer transition-colors ${
                                              contact.email 
                                                ? 'text-slate-200 hover:text-white hover:bg-slate-900' 
                                                : 'text-slate-500 cursor-not-allowed opacity-50'
                                            }`}
                                            title={contact.email ? `Email: ${contact.email}` : "No email address defined"}
                                          >
                                            <Mail className="w-2 h-2 text-sky-450 shrink-0" />
                                            <span className="truncate">Email Direct</span>
                                          </button>

                                          {/* View history Action option */}
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setHistorySelectedContact(contact);
                                              setActiveQuickActionCardId(null);
                                            }}
                                            className="w-full text-left px-2 py-1 text-[7.5px] font-bold text-slate-200 hover:text-white hover:bg-slate-900 rounded flex items-center gap-1.5 cursor-pointer transition-colors"
                                          >
                                            <History className="w-2 h-2 text-teal-400 shrink-0" />
                                            <span>View History Logs</span>
                                          </button>

                                          {/* Share QR Code Action option */}
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setQrShareContact(contact);
                                              setActiveQuickActionCardId(null);
                                              addLog('info', `📲 Generated credential QR for "${contact.name}".`);
                                            }}
                                            className="w-full text-left px-2 py-1 text-[7.5px] font-bold text-amber-400 hover:text-white hover:bg-slate-900 rounded flex items-center gap-1.5 cursor-pointer transition-colors"
                                          >
                                            <QrCode className="w-2 h-2 text-amber-500 shrink-0" />
                                            <span>Share QR Code</span>
                                          </button>

                                          {/* Upload Profile Picture Action Option */}
                                          <label className="w-full text-left px-2 py-1 text-[7.5px] font-bold text-emerald-450 hover:text-white hover:bg-slate-900 rounded flex items-center gap-1.5 cursor-pointer transition-colors">
                                            <Upload className="w-2 h-2 text-emerald-450 shrink-0" />
                                            <span>Upload Photo (Files)</span>
                                            <input
                                              type="file"
                                              accept="image/*"
                                              className="hidden"
                                              onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                  const reader = new FileReader();
                                                  reader.onloadend = () => {
                                                    const dataUrl = reader.result as string;
                                                    setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, profilePhoto: dataUrl } : c));
                                                    addLog('success', `👤 Profile photo uploaded successfully for responder "${contact.name}".`);
                                                  };
                                                  reader.readAsDataURL(file);
                                                }
                                                setActiveQuickActionCardId(null);
                                              }}
                                            />
                                          </label>
                                        </div>

                                        {/* SECTION 2: AUTO-TELEMETRY SHORTCUT SETTINGS */}
                                        <div className="px-1.5 py-1 mt-1 border-t border-b border-slate-900 text-[6px] uppercase font-black text-slate-400 tracking-wider">
                                          SOS Assignment
                                        </div>

                                        {contact.quickAction && contact.quickAction !== 'none' && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              handleExecuteQuickAction(contact);
                                              setActiveQuickActionCardId(null);
                                            }}
                                            className="w-full text-left px-2 py-1 text-[7.5px] font-black text-amber-450 hover:bg-slate-900 flex items-center gap-1.5 cursor-pointer border-b border-slate-900"
                                          >
                                            <Zap className="w-1.5 h-1.5 text-amber-450 animate-pulse" />
                                            <span>⚡ Run: {contact.quickAction === 'location' ? 'Location' : contact.quickAction === 'call' ? 'Call' : 'Silent SMS'}</span>
                                          </button>
                                        )}

                                        <button
                                          type="button"
                                          onClick={() => {
                                            setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, quickAction: 'location' } : c));
                                            setActiveQuickActionCardId(null);
                                            addLog('success', `⚡ Assigned "Send Live Location" quick action to ${contact.name}`);
                                          }}
                                          className={`w-full text-left px-2 py-1 text-[7px] hover:bg-slate-900 flex items-center gap-1 cursor-pointer ${contact.quickAction === 'location' ? 'text-teal-400 font-black' : 'text-slate-300'}`}
                                        >
                                          <Navigation className="w-1.5 h-1.5 text-teal-500" />
                                          <span>Set Location</span>
                                        </button>
                                        
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, quickAction: 'call' } : c));
                                            setActiveQuickActionCardId(null);
                                            addLog('success', `⚡ Assigned "Call Secure Priority" quick action to ${contact.name}`);
                                          }}
                                          className={`w-full text-left px-2 py-1 text-[7px] hover:bg-slate-900 flex items-center gap-1 cursor-pointer ${contact.quickAction === 'call' ? 'text-teal-400 font-black' : 'text-slate-300'}`}
                                        >
                                          <Phone className="w-1.5 h-1.5 text-emerald-500" />
                                          <span>Set Priority Call</span>
                                        </button>
                                        
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, quickAction: 'sms' } : c));
                                            setActiveQuickActionCardId(null);
                                            addLog('success', `⚡ Assigned "Trigger Silent SMS" quick action to ${contact.name}`);
                                          }}
                                          className={`w-full text-left px-2 py-1 text-[7px] hover:bg-slate-900 flex items-center gap-1 cursor-pointer ${contact.quickAction === 'sms' ? 'text-teal-400 font-black' : 'text-slate-300'}`}
                                        >
                                          <Smartphone className="w-1.5 h-1.5 text-blue-500" />
                                          <span>Set Silent SMS</span>
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() => {
                                            setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, quickAction: 'none' } : c));
                                            setActiveQuickActionCardId(null);
                                            addLog('info', `⚡ Cleared quick action assignment for ${contact.name}`);
                                          }}
                                          className="w-full text-left px-2 py-1 text-[6.5px] uppercase font-bold hover:bg-slate-900 text-slate-500 hover:text-red-400 border-t border-slate-900 mt-0.5 cursor-pointer"
                                        >
                                          ✕ Clear Action
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                );
                              });
                            })()}
                          </div>

                          {/* Dynamic Bulk Actions Toolbar */}
                          {selectedContactIds.length > 0 && (
                            <div className="bg-slate-900 border border-teal-500/40 p-2 text-[9px] rounded-lg shadow-xl space-y-1.5 animate-[fadeIn_0.15s_ease-out] relative">
                              <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                                <span className="text-[7.5px] font-mono font-black text-teal-400 uppercase tracking-wider flex items-center gap-1">
                                  <span className="w-1 h-1 rounded-full bg-teal-400 animate-ping" />
                                  {selectedContactIds.length} contact{selectedContactIds.length > 1 ? 's' : ''} selected
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setSelectedContactIds([])}
                                  className="text-[7.5px] uppercase font-bold text-slate-500 hover:text-slate-300 cursor-pointer"
                                >
                                  Clear selection
                                </button>
                              </div>
                              
                              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                {/* 1. Bulk Email Action */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const selectedContacts = contacts.filter(c => selectedContactIds.includes(c.id));
                                    const emails = selectedContacts.map(c => c.email).filter(Boolean);
                                    if (emails.length > 0) {
                                      window.location.href = `mailto:${emails.join(',')}`;
                                      addLog('success', `✉️ Dispatched bulk email to ${emails.length} responders: ${emails.join(', ')}`);
                                    } else {
                                      addLog('warning', `⚠️ None of the selected responders have an email address configured.`);
                                    }
                                  }}
                                  className="flex-1 min-w-[55px] bg-sky-950/85 hover:bg-sky-900 border border-sky-900/60 text-sky-200 hover:text-white font-extrabold text-[7.5px] py-1 px-1.5 rounded flex items-center justify-center gap-1 transition-colors cursor-pointer select-none"
                                >
                                  <Mail className="w-2.5 h-2.5 text-sky-450 shrink-0" />
                                  <span>Email</span>
                                </button>

                                {/* 2. Bulk Assign Group Action Dropdown */}
                                <div className="relative flex-1 min-w-[75px]">
                                  <button
                                    type="button"
                                    onClick={() => setIsBulkAssignModalOpen(!isBulkAssignModalOpen)}
                                    className="w-full bg-slate-950 hover:bg-slate-900 border border-slate-850 text-teal-400 hover:text-teal-300 font-extrabold text-[7.5px] py-1 px-1.5 rounded flex items-center justify-center gap-1 transition-colors cursor-pointer select-none"
                                  >
                                    <Users className="w-2.5 h-2.5 shrink-0" />
                                    <span>Set Group</span>
                                  </button>

                                  {isBulkAssignModalOpen && (
                                    <div className="absolute right-0 bottom-full mb-1.5 z-55 bg-slate-950 border border-slate-800 p-1.5 rounded shadow-2xl w-32 space-y-1 animate-[fadeIn_0.1s_ease-out]">
                                      <div className="text-[6px] uppercase font-black tracking-wider text-slate-500 font-mono border-b border-slate-900 pb-0.5">
                                        Assign Destination:
                                      </div>
                                      <div className="max-h-[90px] overflow-y-auto space-y-0.5">
                                        {['Family', 'Emergency Services', 'Police', 'Other', ...(() => {
                                          const groups = new Set(contacts.map(c => c.group).filter(Boolean));
                                          groups.delete('Family');
                                          groups.delete('Emergency Services');
                                          groups.delete('Police');
                                          groups.delete('Other');
                                          return Array.from(groups);
                                        })()].map((grp) => (
                                          <button
                                            key={grp}
                                            type="button"
                                            onClick={() => {
                                              setContacts(prev => prev.map(c => selectedContactIds.includes(c.id) ? { ...c, group: grp } : c));
                                              addLog('success', `👥 Batch assigned group "${grp}" to ${selectedContactIds.length} select responders.`);
                                              setSelectedContactIds([]);
                                              setIsBulkAssignModalOpen(false);
                                            }}
                                            className="w-full text-left px-1 py-0.5 text-[7px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 rounded cursor-pointer transition-colors"
                                          >
                                            {grp}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {/* Export to JSON Action */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleExportSelectedContactsJSON(selectedContactIds);
                                    setSelectedContactIds([]);
                                  }}
                                  className="flex-1 min-w-[55px] bg-emerald-950/85 hover:bg-emerald-900 border border-emerald-900/60 text-emerald-200 hover:text-white font-extrabold text-[7.5px] py-1 px-1.5 rounded flex items-center justify-center gap-1 transition-colors cursor-pointer select-none"
                                  title="Export selected contacts to a downloadable JSON file."
                                >
                                  <FileJson className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                                  <span>Export JSON</span>
                                </button>

                                {/* 3. Bulk Delete Action */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (window.confirm(`Are you sure you want to permanently delete the ${selectedContactIds.length} selected contacts?`)) {
                                      setContacts(prev => prev.filter(c => !selectedContactIds.includes(c.id)));
                                      addLog('alert', `🗑️ Bulk deleted ${selectedContactIds.length} responders from local memory.`);
                                      setSelectedContactIds([]);
                                    }
                                  }}
                                  className="flex-1 min-w-[55px] bg-red-950/85 hover:bg-red-900 border border-red-900/60 text-red-200 hover:text-white font-extrabold text-[7.5px] py-1 px-1.5 rounded flex items-center justify-center gap-1 transition-colors cursor-pointer select-none"
                                >
                                  <Trash2 className="w-2.5 h-2.5 text-red-500 shrink-0" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </div>
                          )}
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

                      {/* Visual SOS Animation Overlay */}
                      {selectedEmergency && (() => {
                        const currentSosStyle = settings.sosStyle || 'Pulsing Red';
                        
                        // Style mappings
                        let overlayClass = "absolute inset-0 bg-slate-950/95 z-50 flex flex-col justify-between p-4 overflow-hidden border-2 border-red-600/60 rounded-[28px] animate-fade-in";
                        let ring1Class = "absolute w-44 h-44 rounded-full border-2 border-rose-500/50 pulse-ring-element pointer-events-none";
                        let ring2Class = "absolute w-44 h-44 rounded-full border border-red-500/30 pulse-ring-element-delayed pointer-events-none";
                        let targetCoreClass = "absolute w-28 h-28 rounded-full bg-rose-950/40 border border-rose-500/25 pointer-events-none";
                        let beaconBtnClass = "relative w-24 h-24 rounded-full bg-red-600 hover:bg-red-500 border-4 border-slate-950 flex flex-col items-center justify-center text-center cursor-pointer transition-transform hover:scale-105 active:scale-95 shadow-2xl z-10";
                        let beaconAnim = "beacon-glow 1.8s ease-in-out infinite";
                        let sosTextClass = "text-[17px] font-black text-white leading-none tracking-widest animate-pulse";
                        let labelText1Class = "text-[7.5px] font-mono font-black text-red-100 uppercase mt-1 tracking-tight leading-none";
                        let labelText2Class = "text-[7px] font-mono text-white/70 uppercase tracking-tighter leading-none mt-0.5";
                        
                        let badgeClass = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/80 border border-red-500/50 text-red-400 text-[9px] font-black uppercase tracking-widest leading-none";
                        let badgeDotClass = "w-1.5 h-1.5 rounded-full bg-red-500 animate-ping";
                        let badgeLabelText = "ACTIVE DISTRESS SIGNAL BROADCASTING";
                        let titleClass = "text-[20px] font-black text-rose-500 leading-tight mt-1 animate-pulse tracking-tight";
                        let tickerContainerClass = "ticker-container rounded-lg shrink-0";
                        
                        let actionBtnClass = "w-full bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[11px] uppercase tracking-wider py-2.5 rounded-xl border-b-4 border-red-800 flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all cursor-pointer";
                        let actionIconClass = "w-3.5 h-3.5 text-white animate-pulse";
                        
                        if (currentSosStyle === 'Strobe White') {
                          overlayClass = "absolute inset-0 bg-black z-50 flex flex-col justify-between p-4 overflow-hidden border-2 border-white rounded-[28px] animate-[strobe-flash-bg_1s_infinite]";
                          ring1Class = "absolute w-44 h-44 rounded-full border-2 border-white pulse-ring-element-strobe pointer-events-none";
                          ring2Class = "absolute w-44 h-44 rounded-full border border-zinc-300 pulse-ring-element-delayed-strobe pointer-events-none";
                          targetCoreClass = "absolute w-28 h-28 rounded-full bg-zinc-950 border border-zinc-650 pointer-events-none";
                          beaconBtnClass = "relative w-24 h-24 rounded-full bg-white hover:bg-zinc-100 border-4 border-black flex flex-col items-center justify-center text-center cursor-pointer transition-transform hover:scale-105 active:scale-95 shadow-[0_0_35px_rgba(255,255,255,0.8)] z-10";
                          beaconAnim = "beacon-strobe 0.4s ease-in-out infinite";
                          sosTextClass = "text-[17px] font-black text-black leading-none tracking-widest animate-pulse";
                          labelText1Class = "text-[7.5px] font-mono font-black text-zinc-900 uppercase mt-1 tracking-tight leading-none";
                          labelText2Class = "text-[7px] font-mono text-zinc-700 uppercase tracking-tighter leading-none mt-0.5";
                          
                          badgeClass = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-white text-white text-[9px] font-black uppercase tracking-widest leading-none";
                          badgeDotClass = "w-1.5 h-1.5 rounded-full bg-white animate-ping";
                          badgeLabelText = "STROBE EMERGENCY ENGAGED";
                          titleClass = "text-[20px] font-black text-white leading-tight mt-1 animate-[strobe-text_0.4s_infinite] tracking-tight";
                          tickerContainerClass = "ticker-container-strobe rounded-lg shrink-0";
                          actionBtnClass = "w-full bg-white hover:bg-zinc-100 text-black font-extrabold text-[11px] uppercase tracking-wider py-2.5 rounded-xl border-b-4 border-zinc-300 flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all cursor-pointer";
                          actionIconClass = "w-3.5 h-3.5 text-zinc-600 animate-pulse";
                        } else if (currentSosStyle === 'Silent Fade') {
                          overlayClass = "absolute inset-0 bg-zinc-950 z-50 flex flex-col justify-between p-4 overflow-hidden border border-zinc-900 rounded-[28px]";
                          ring1Class = "absolute w-44 h-44 rounded-full border border-zinc-900/40 pulse-ring-element-silent pointer-events-none";
                          ring2Class = "hidden pointer-events-none";
                          targetCoreClass = "absolute w-28 h-28 rounded-full bg-zinc-950 border border-zinc-900/10 pointer-events-none";
                          beaconBtnClass = "relative w-24 h-24 rounded-full bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 flex flex-col items-center justify-center text-center cursor-pointer transition-transform hover:scale-105 active:scale-95 shadow-none z-10";
                          beaconAnim = "beacon-silent 8s ease-in-out infinite";
                          sosTextClass = "text-[17px] font-bold text-zinc-500 leading-none tracking-widest";
                          labelText1Class = "text-[7.5px] font-mono text-zinc-600 mt-1 tracking-tight leading-none uppercase";
                          labelText2Class = "text-[7px] font-mono text-zinc-750 uppercase tracking-tighter leading-none mt-0.5";
                          
                          badgeClass = "inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-zinc-950 border border-zinc-900 text-zinc-500 text-[9px] font-semibold tracking-widest leading-none";
                          badgeDotClass = "w-1.5 h-1.5 rounded-full bg-zinc-800";
                          badgeLabelText = "SILENT BROADCAST ACTIVE";
                          titleClass = "text-[13px] font-bold text-zinc-600 leading-tight mt-1 tracking-wide text-center";
                          tickerContainerClass = "ticker-container-silent rounded-lg shrink-0";
                          actionBtnClass = "w-full bg-zinc-900 hover:bg-zinc-850 text-zinc-400 font-bold text-[10px] uppercase tracking-wider py-2 rounded-xl border border-zinc-800 flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-all cursor-pointer";
                          actionIconClass = "w-3 h-3 text-zinc-500";
                        }
                        
                        return (
                          <div className={overlayClass}>
                            <style>{`
                              @keyframes pulse-ring {
                                0% { transform: scale(0.6); opacity: 0; }
                                50% { opacity: 0.6; }
                                100% { transform: scale(1.4); opacity: 0; }
                              }
                              @keyframes pulse-ring-strobe {
                                0% { transform: scale(0.6); opacity: 0; }
                                50% { opacity: 0.95; }
                                100% { transform: scale(1.4); opacity: 0; }
                              }
                              @keyframes pulse-ring-silent {
                                0% { transform: scale(0.85); opacity: 0; }
                                50% { opacity: 0.15; }
                                100% { transform: scale(1.15); opacity: 0; }
                              }
                              @keyframes ticker-scroll {
                                0% { transform: translateX(0); }
                                100% { transform: translateX(-50%); }
                              }
                              @keyframes beacon-glow {
                                0%, 100% { opacity: 0.2; box-shadow: 0 0 10px rgba(239, 68, 68, 0.2); }
                                55% { opacity: 0.9; box-shadow: 0 0 30px rgba(239, 68, 68, 0.8); }
                              }
                              @keyframes beacon-strobe {
                                0%, 100% { box-shadow: 0 0 5px rgba(255,255,255,0.2); transform: scale(0.97); }
                                50% { box-shadow: 0 0 40px rgba(255,255,255,1); transform: scale(1.03); }
                              }
                              @keyframes beacon-silent {
                                0%, 100% { opacity: 0.6; }
                                50% { opacity: 0.9; }
                              }
                              @keyframes strobe-flash-bg {
                                0%, 100% { background-color: #000000; }
                                50% { background-color: #1c1917; }
                              }
                              @keyframes strobe-text {
                                0%, 100% { opacity: 0.3; }
                                50% { opacity: 1; text-shadow: 0 0 10px rgba(255,255,255,0.9); }
                              }
                              
                              .pulse-ring-element {
                                animation: pulse-ring 3s cubic-bezier(0.215, 0.610, 0.355, 1) infinite;
                              }
                              .pulse-ring-element-delayed {
                                animation: pulse-ring 3s cubic-bezier(0.215, 0.610, 0.355, 1) infinite;
                                animation-delay: 1.5s;
                              }
                              .pulse-ring-element-strobe {
                                animation: pulse-ring-strobe 1s cubic-bezier(0.1, 0.8, 0.3, 1) infinite;
                              }
                              .pulse-ring-element-delayed-strobe {
                                animation: pulse-ring-strobe 1s cubic-bezier(0.1, 0.8, 0.3, 1) infinite;
                                animation-delay: 0.5s;
                              }
                              .pulse-ring-element-silent {
                                animation: pulse-ring-silent 6s ease-in-out infinite;
                              }
                              
                              .ticker-inner {
                                display: inline-block;
                                animation: ticker-scroll 15s linear infinite;
                                white-space: nowrap;
                              }
                              
                              .ticker-container {
                                overflow: hidden;
                                white-space: nowrap;
                                background: #991b1b;
                                color: #ffffff;
                                font-family: monospace;
                                font-size: 11px;
                                padding: 6px 0;
                                font-weight: 900;
                                letter-spacing: 0.15em;
                                text-transform: uppercase;
                                border-top: 1px solid rgba(255,255,255,0.2);
                                border-bottom: 1px solid rgba(255,255,255,0.2);
                                box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
                              }
                              
                              .ticker-container-strobe {
                                overflow: hidden;
                                white-space: nowrap;
                                background: #ffffff;
                                color: #000000;
                                font-family: monospace;
                                font-size: 11px;
                                padding: 6px 0;
                                font-weight: 950;
                                letter-spacing: 0.15em;
                                text-transform: uppercase;
                                border-top: 1px solid rgba(0,0,0,0.2);
                                border-bottom: 1px solid rgba(0,0,0,0.2);
                                box-shadow: 0 4px 12px rgba(255,255,255,0.2);
                              }
                              
                              .ticker-container-silent {
                                overflow: hidden;
                                white-space: nowrap;
                                background: #09090b;
                                color: #3f3f46;
                                font-family: monospace;
                                font-size: 9px;
                                padding: 4px 0;
                                letter-spacing: 0.1em;
                                text-transform: uppercase;
                                border-top: 1px solid #18181b;
                                border-bottom: 1px solid #18181b;
                                opacity: 0.35;
                              }
                            `}</style>
  
                            {/* Header Section */}
                            <div className="text-center mt-2">
                              <div className={badgeClass}>
                                <span className={badgeDotClass} />
                                <span>{badgeLabelText}</span>
                              </div>
                              <h2 className={titleClass}>
                                {currentSosStyle === 'Silent Fade' ? 'DISCREET BEACON IN PROCESS' : `🚨 ${selectedEmergency} ALERT ON 🚨`}
                              </h2>
                            </div>
  
                            {/* Center pulsing circular sonar visual feedback */}
                            <div className="relative flex items-center justify-center h-48 w-full">
                              {/* Wave Ring 1 */}
                              <div className={ring1Class} />
                              {/* Wave Ring 2 */}
                              {currentSosStyle !== 'Silent Fade' && <div className={ring2Class} />}
                              
                              {/* Outer Pulse core background */}
                              <div className={targetCoreClass} />
                              
                              {/* Action Core Button / Badge */}
                              <div 
                                onClick={() => {
                                  // Direct entry to active emergency screen type
                                  setCurrentScreen(ScreenType.EMERGENCY_SUB);
                                }}
                                style={{ animation: beaconAnim }}
                                className={beaconBtnClass}
                              >
                                <span className={sosTextClass}>SOS</span>
                                <span className={labelText1Class}>TAP CHASSIS</span>
                                <span className={labelText2Class}>TO INTERACT</span>
                              </div>
                            </div>
  
                            {/* High-visibility rolling text ticker */}
                            <div className={tickerContainerClass}>
                              <div className="ticker-inner">
                                <span>
                                  ALERT SYSTEM TRANSMITTING SECURE COORDINATES • DURESS SMS BROADCAST ACTIVATED • CALL SIGNAL PROXIED • GPS BEACON CONTINUOUS • ACTIVE ROUTE THREAT MONITOR ONLINE • NANA SOS ACTIVE •&nbsp;
                                </span>
                                <span>
                                  ALERT SYSTEM TRANSMITTING SECURE COORDINATES • DURESS SMS BROADCAST ACTIVATED • CALL SIGNAL PROXIED • GPS BEACON CONTINUOUS • ACTIVE ROUTE THREAT MONITOR ONLINE • NANA SOS ACTIVE •&nbsp;
                                </span>
                              </div>
                            </div>
  
                            {/* Quick Action Navigation Buttons */}
                            <div className="space-y-2 mb-2">
                              <button
                                onClick={() => setCurrentScreen(ScreenType.EMERGENCY_SUB)}
                                className={actionBtnClass}
                              >
                                <Activity className={actionIconClass} />
                                <span>Open Emergency Control Hub</span>
                              </button>
  
                              <button
                                onClick={() => {
                                  setSelectedEmergency(null);
                                  addLog('info', 'Secure stand down requested and verified via SOS Visual Overlay.');
                                }}
                                className="w-full bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white font-black text-[9px] uppercase tracking-wider py-2 rounded-xl border border-slate-800/80 flex items-center justify-center gap-1 hover:border-red-500/30 transition-all cursor-pointer"
                              >
                                <XCircle className="w-3 h-3 text-red-500" />
                                <span>Disarm & Terminate SOS Broadcast</span>
                              </button>
                            </div>
                          </div>
                        );
                      })()}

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

                        {/* Panic Mode (Blackout) Toggle */}
                        <div className="bg-slate-950 p-3 rounded-xl border border-rose-950 flex justify-between items-center bg-zinc-950">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase text-red-500 tracking-wider">⚠️ Panic Mode (Blackout)</span>
                            <span className="text-[8px] text-zinc-450 leading-tight mt-0.5">Dims smartphone screen to 0 (completely black overlay) and blocks all touch interaction inside while continuing to transmit background SOS telemetry.</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.panicMode}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setSettings({ ...settings, panicMode: checked });
                              if (checked) {
                                addLog('alert', `🚨 PANIC MODE ENGAGED: Device simulation screen dimmed to 0 & interactive clicks locked. Background SOS telemetry transmissions are active.`);
                              } else {
                                addLog('success', `🔓 PANIC MODE DISARMED: Device screen returned to normal operation.`);
                              }
                            }}
                            className="w-4 h-4 accent-red-650 cursor-pointer"
                          />
                        </div>

                        {/* Quick-Launch Toggle Switch */}
                        <div className="bg-slate-950 p-3 rounded-xl border border-amber-950 flex justify-between items-center bg-amber-950/10">
                          <div className="flex flex-col pr-2">
                            <span className="text-[10px] font-black uppercase text-amber-500">⚡ Status Bar Quick-Launch</span>
                            <span className="text-[8px] text-zinc-450 leading-tight mt-0.5 font-sans">Enable a double-tap on the top device status bar to instantly trigger a General SOS event from any screen without entering the dashboard.</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.doubleTapStatusBarToSos}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setSettings({ ...settings, doubleTapStatusBarToSos: checked });
                              addLog('info', `Config modified: Double-tap status bar to SOS: ${checked ? 'ACTIVE' : 'INACTIVE'}`);
                            }}
                            className="w-4 h-4 accent-amber-500 cursor-pointer flex-shrink-0"
                          />
                        </div>

                        {/* SOS Overlay Animation Style Toggle */}
                        <div className="bg-slate-950 p-3 rounded-xl border border-rose-950 flex flex-col gap-2 bg-red-950/5">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase text-red-400">🎨 SOS Animation Overlay Style</span>
                            <span className="text-[8px] text-zinc-500 leading-tight font-sans">Choose the animation theme & visual behavior for active SOS distress events</span>
                          </div>
                          <div className="grid grid-cols-3 gap-1 pl-0.5 mt-1">
                            {(['Pulsing Red', 'Strobe White', 'Silent Fade'] as const).map((styleOpt) => (
                              <button
                                key={styleOpt}
                                type="button"
                                onClick={() => {
                                  setSettings({ ...settings, sosStyle: styleOpt });
                                  addLog('info', `Config modified: SOS Animation Overlay theme changed to: ${styleOpt.toUpperCase()}`);
                                }}
                                className={`text-[8.5px] font-bold uppercase py-1.5 px-0.5 rounded-lg border transition-all text-center cursor-pointer ${
                                  (settings.sosStyle || 'Pulsing Red') === styleOpt
                                    ? styleOpt === 'Pulsing Red'
                                      ? 'bg-rose-700 text-white border-red-500 shadow-md font-black'
                                      : styleOpt === 'Strobe White'
                                        ? 'bg-white text-black border-zinc-300 shadow-md font-black'
                                        : 'bg-zinc-800 text-zinc-100 border-zinc-650 shadow-md font-black'
                                    : 'bg-slate-900 text-zinc-400 border-slate-800 hover:text-white hover:border-zinc-700'
                                }`}
                              >
                                {styleOpt}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Silent GPS Mode Toggle Switch */}
                        <div className="bg-slate-950 p-3 rounded-xl border border-teal-950/85 flex justify-between items-center bg-teal-950/5">
                          <div className="flex flex-col pr-2">
                            <span className="text-[10px] font-black uppercase text-teal-400">🔇 Silent GPS Mode</span>
                            <span className="text-[8px] text-zinc-450 leading-tight mt-0.5 font-sans">Suppresses all automatic GPS coordinate polling messages and location ticks in the developer console to maintain stealth telemetry.</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.silentGpsUpdates}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setSettings({ ...settings, silentGpsUpdates: checked });
                              addLog('info', `Config modified: Silent GPS Mode set to: ${checked ? 'ACTIVE (Console logs muted)' : 'INACTIVE (Console logs visible)'}`);
                            }}
                            className="w-4 h-4 accent-teal-500 cursor-pointer flex-shrink-0"
                          />
                        </div>

                        {/* Lock Screen Timeout Switch */}
                        <div className="bg-slate-950 p-3 rounded-xl border border-purple-950 flex justify-between items-center bg-purple-950/10">
                          <div className="flex flex-col pr-2">
                            <span className="text-[10px] font-black uppercase text-purple-400">💤 Lock Screen Timeout</span>
                            <span className="text-[8px] text-zinc-450 leading-tight mt-0.5 font-sans">Enforce an automatic 5-minute inactivity lock screen if the system is left unattended on the main security dashboard.</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.lockScreenTimeout}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setSettings({ ...settings, lockScreenTimeout: checked });
                              addLog('info', `Config modified: Lock Screen Timeout set to: ${checked ? 'ACTIVE (5m Idle Lock enabled)' : 'INACTIVE'}`);
                            }}
                            className="w-4 h-4 accent-purple-500 cursor-pointer flex-shrink-0"
                          />
                        </div>

                        {/* Auto-Send SMS under Duress toggle */}
                        <div className="bg-slate-950 p-3 rounded-xl border border-rose-950 flex justify-between items-center bg-rose-950/10">
                          <div className="flex flex-col pr-2">
                            <span className="text-[10px] font-black uppercase text-rose-400">📲 Auto-Send SMS (Duress)</span>
                            <span className="text-[8px] text-zinc-450 leading-tight mt-0.5 font-sans">Automatically dispatch a predefined emergency SMS message to your custom contact list whenever the screen is locked/unlocked under duress or coercion.</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.autoSendSmsDuress || false}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setSettings({ ...settings, autoSendSmsDuress: checked });
                              addLog('info', `Config modified: Auto-Send SMS on Duress Lock/Unlock: ${checked ? 'ACTIVE' : 'INACTIVE'}`);
                            }}
                            className="w-4 h-4 accent-rose-500 cursor-pointer flex-shrink-0"
                          />
                        </div>

                        {/* Fake Call Simulation Panel */}
                        <div className="bg-slate-950 p-3.5 rounded-xl border border-blue-900/60 space-y-3 bg-blue-950/5">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase text-blue-400 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block animate-pulse" />
                              Duress Deterrent: Fake Call Control
                            </span>
                            <span className="text-[8px] text-zinc-400 leading-tight mt-0.5">
                              Simulate a highly realistic incoming phone call with ringtones and an active call screen to construct a perfect excuse to exit awkward or insecure situations safely.
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5 pt-1.5 border-t border-slate-900">
                            <div>
                              <label className="text-[9px] uppercase font-bold text-zinc-400 block mb-1">Caller ID Name</label>
                              <input
                                type="text"
                                value={fakeCallerName}
                                onChange={(e) => setFakeCallerName(e.target.value)}
                                placeholder="e.g. Safety Dispatcher, Mum"
                                className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-white font-mono text-[10px] focus:border-blue-500 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] uppercase font-bold text-zinc-400 block mb-1">Select Ringtone</label>
                              <select
                                value={fakeCallRingtone}
                                onChange={(e) => setFakeCallRingtone(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-white font-mono text-[10px] focus:border-blue-500 focus:outline-none"
                              >
                                <option value="Modern">🔔 Modern Chime</option>
                                <option value="Classic">☎️ Classic Bell</option>
                                <option value="Marimba">🎵 Marimba Arpeggio</option>
                                <option value="Silent">📳 Silent Vibration</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="text-[9px] uppercase font-bold text-zinc-400 block mb-1">Delay Scheduler</label>
                              <div className="flex gap-1">
                                <select
                                  value={fakeCallSelectedSchedule}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setFakeCallSelectedSchedule(val);
                                    if (val !== '0' && val !== 'custom') {
                                      handleScheduleDelay(parseInt(val, 10), fakeCallerName);
                                    }
                                  }}
                                  className="flex-1 bg-slate-900 border border-slate-800 rounded p-1.5 text-white font-mono text-[10px] focus:border-blue-500 focus:outline-none"
                                >
                                  <option value="0">Immediate Trigger</option>
                                  <option value="5">In 5 Seconds</option>
                                  <option value="30">In 30 Seconds</option>
                                  <option value="60">In 1 Minute</option>
                                  <option value="300">In 5 Minutes</option>
                                  <option value="600">In 10 Minutes</option>
                                  <option value="custom">Specific Time</option>
                                </select>
                              </div>
                            </div>

                            {fakeCallSelectedSchedule === 'custom' ? (
                              <div>
                                <label className="text-[9px] uppercase font-bold text-zinc-400 block mb-1">Specific Time</label>
                                <div className="flex gap-1 items-center">
                                  <input
                                    type="time"
                                    value={fakeCallTimePickerTime}
                                    onChange={(e) => {
                                      setFakeCallTimePickerTime(e.target.value);
                                      setFakeCallScheduledTime(e.target.value);
                                      addLog('info', `🕒 [Schedule] Configured specific time fake call for ${e.target.value} with "${fakeCallerName}" Caller ID and "${fakeCallRingtone}" Ringtone.`);
                                    }}
                                    className="flex-1 bg-slate-900 border border-slate-800 rounded p-1 text-white font-mono text-[9px] focus:border-blue-500 focus:outline-none"
                                  />
                                  {fakeCallScheduledTime && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setFakeCallScheduledTime('');
                                        setFakeCallTimePickerTime('');
                                        addLog('info', '🕒 [Schedule] Cancelled specific time scheduled fake call.');
                                      }}
                                      className="text-xs text-red-500 hover:text-red-400 font-bold px-1"
                                      title="Cancel Schedule"
                                    >
                                      ✕
                                    </button>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-end">
                                <button
                                  type="button"
                                  onClick={() => {
                                    triggerFakeCall(fakeCallerName || 'Safety Dispatcher');
                                    setCurrentScreen(ScreenType.HOME);
                                  }}
                                  className="w-full bg-blue-600 hover:bg-blue-500 border-b-2 border-blue-800 text-white font-extrabold text-[10px] py-2 px-3 rounded-lg flex items-center justify-center gap-1 uppercase transition-all"
                                >
                                  <PhoneCall className="w-3.5 h-3.5 animate-pulse" />
                                  <span>Trigger Now</span>
                                </button>
                              </div>
                            )}
                          </div>

                          {fakeCallScheduledTime && (
                            <div className="text-[8px] text-blue-400 font-mono bg-blue-950/40 p-1.5 rounded border border-blue-900/30 flex items-center justify-between">
                              <span>📅 Scheduled for: <span className="font-bold underline">{fakeCallScheduledTime}</span></span>
                              <span className="animate-pulse">Waiting...</span>
                            </div>
                          )}
                        </div>

                        {/* Battery-Efficiency Toggles (Battery < 20%) */}
                        <div className="bg-slate-950 p-3 rounded-xl border border-emerald-950/70 space-y-3 bg-emerald-950/5">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase text-emerald-400 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                              Eco Power-Saver settings (Battery &lt; 20%)
                            </span>
                            <span className="text-[8px] text-zinc-500 leading-tight mt-0.5">Automated low-power policies that activate when smartphone charge drops below 20%.</span>
                          </div>

                          {/* Limit GPS Polling frequency */}
                          <div className="space-y-2 pt-1 border-t border-slate-900">
                            <div className="flex justify-between items-center">
                              <label className="flex flex-col cursor-pointer select-none pr-2">
                                <span className="text-[10px] font-bold text-slate-200">Limit GPS Polling Rate</span>
                                <span className="text-[8px] text-zinc-500 leading-none">Throttle high-frequency GPS coordinate queries to save battery</span>
                              </label>
                              <input
                                type="checkbox"
                                checked={settings.limitGpsOnLowBattery}
                                onChange={(e) => {
                                  setSettings({ ...settings, limitGpsOnLowBattery: e.target.checked });
                                  addLog('info', `Eco Config: Limit GPS frequency on low battery set to: ${e.target.checked ? 'ACTIVE' : 'INACTIVE'}`);
                                }}
                                className="w-4 h-4 accent-emerald-500 cursor-pointer flex-shrink-0"
                              />
                            </div>

                            {settings.limitGpsOnLowBattery && (
                              <div className="bg-slate-900 border border-slate-800/80 p-2 rounded-lg space-y-1.5">
                                <div className="flex justify-between text-[8px] font-mono text-slate-400">
                                  <span>LOW BATTERY POLLING FREQUENCY</span>
                                  <span className="text-emerald-400 font-bold">{settings.gpsLowBatteryInterval} SECONDS</span>
                                </div>
                                <input
                                  type="range"
                                  min="20"
                                  max="180"
                                  step="10"
                                  value={settings.gpsLowBatteryInterval}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    setSettings({ ...settings, gpsLowBatteryInterval: val });
                                  }}
                                  className="w-full accent-emerald-500 h-1 bg-slate-950 rounded cursor-pointer"
                                />
                                <div className="flex justify-between text-[7.5px] text-slate-500 font-mono leading-none">
                                  <span>20s (Fast Eco)</span>
                                  <span>180s (Max Life)</span>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Disable non-essential background radio scans */}
                          <div className="flex justify-between items-center pt-2 border-t border-slate-900">
                            <label className="flex flex-col cursor-pointer select-none pr-2">
                              <span className="text-[10px] font-bold text-slate-200">Disable Background WiFi/BT scans</span>
                              <span className="text-[8px] text-zinc-500 leading-tight">Block passive BLE beacon & WiFi hotspot diagnostic tracking inside emergency alerts</span>
                            </label>
                            <input
                              type="checkbox"
                              checked={settings.disableRadiosOnLowBattery}
                              onChange={(e) => {
                                setSettings({ ...settings, disableRadiosOnLowBattery: e.target.checked });
                                addLog('info', `Eco Config: Disable radios on low battery set to: ${e.target.checked ? 'ACTIVE' : 'INACTIVE'}`);
                              }}
                              className="w-4 h-4 accent-emerald-500 cursor-pointer flex-shrink-0"
                            />
                          </div>

                          {/* Intelligent Adaptive Drain Settings Panel */}
                          <div className="pt-2 border-t border-slate-900">
                            <div className="flex justify-between items-center">
                              <label className="flex flex-col cursor-pointer select-none pr-2">
                                <span className="text-[10px] font-bold text-teal-400 flex items-center gap-1">
                                  ⚡ Intelligent Adaptive Drain (Gemini AI)
                                </span>
                                <span className="text-[8px] text-zinc-500 leading-tight">Learn user activity patterns using Gemini to dynamically optimize GPS and radios</span>
                              </label>
                              <input
                                type="checkbox"
                                checked={settings.adaptiveDrainEnabled || false}
                                onChange={(e) => {
                                  const val = e.target.checked;
                                  setSettings({ ...settings, adaptiveDrainEnabled: val });
                                  addLog('info', `🤖 Eco Config: Intelligent Adaptive Drain mode toggled to: ${val ? 'ACTIVE' : 'INACTIVE'}`);
                                }}
                                className="w-4 h-4 accent-teal-500 cursor-pointer flex-shrink-0"
                              />
                            </div>

                            {settings.adaptiveDrainEnabled && (
                              <div className="bg-slate-900 border border-teal-950 p-2.5 rounded-lg space-y-2 mt-2">
                                <div className="flex justify-between text-[7px] font-mono leading-none">
                                  <span className="text-teal-400">GEMINI STATUS</span>
                                  <span className="font-bold text-teal-300">ONLINE</span>
                                </div>
                                <div className="flex justify-between text-[7.5px] font-mono leading-none text-slate-400">
                                  <span>PREDICTED EXHAUSTION TIMELINE</span>
                                  <span className="text-zinc-250 font-extrabold">{settings.adaptiveDrainTimeline}</span>
                                </div>
                                <div className="flex justify-between text-[7.5px] font-mono leading-none text-slate-400">
                                  <span>GPS SCAN FREQUENCY</span>
                                  <span className="text-teal-400 font-extrabold">{settings.adaptiveDrainGpsInterval ?? 45} seconds</span>
                                </div>
                                <div className="flex justify-between text-[7.5px] font-mono leading-none text-slate-400">
                                  <span>RADIO DUTY THROT</span>
                                  <span className={`font-bold ${settings.adaptiveDrainRadioThrottled ? 'text-amber-400' : 'text-emerald-400'}`}>
                                    {settings.adaptiveDrainRadioThrottled ? 'ENFORCED (THROTTLED)' : 'NOMINAL'}
                                  </span>
                                </div>
                                <div className="p-1.5 rounded bg-slate-950 font-sans text-left text-[7.5px] leading-relaxed text-zinc-400 border border-teal-950">
                                  <span className="font-mono text-[6.5px] text-teal-450 uppercase block font-bold mb-0.5">Gemini Current Strategy Analysis:</span>
                                  {settings.adaptiveDrainPrediction}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Outgoing Alert Group Filtering */}
                        <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-2">
                          <div className="flex flex-col mb-1 animate-pulse">
                            <span className="text-[10px] font-black uppercase text-amber-500 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
                              Active Recipient Groups
                            </span>
                            <span className="text-[8px] text-slate-500 leading-none mt-0.5">Filter outgoing emergency alerts by checking allowed contact groups</span>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2 mt-1">
                            {Array.from(new Set(['Family', 'Emergency Services', 'Police', 'Other', ...contacts.map(c => c.group).filter(Boolean)])).map((groupName) => {
                              const isChecked = settings.enabledGroups.includes(groupName);
                              return (
                                <label
                                  key={groupName}
                                  className={`flex items-center gap-1.5 p-2 rounded-lg border cursor-pointer select-none transition-all ${
                                    isChecked
                                      ? 'bg-amber-950/20 border-amber-900/50 text-amber-400'
                                      : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-400'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={(e) => {
                                      const updatedGroups = e.target.checked
                                        ? [...settings.enabledGroups, groupName]
                                        : settings.enabledGroups.filter(g => g !== groupName);
                                      setSettings({ ...settings, enabledGroups: updatedGroups });
                                      addLog('info', `Alert Filter: Group "${groupName}" turned ${e.target.checked ? 'ACTIVE' : 'FILTERED OUT'} for outgoing dispatches.`);
                                    }}
                                    className="accent-amber-500 cursor-pointer w-3.5 h-3.5"
                                  />
                                  <span className="text-[9px] font-bold uppercase tracking-tight">{groupName}</span>
                                </label>
                              );
                            })}
                          </div>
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
                            <div>
                              <label className="block text-[#a7a7a7] mb-0.5">Predefined Duress MSG</label>
                              <input
                                type="text"
                                value={settings.predefinedMessages.duress || ''}
                                onChange={(e) => setSettings({
                                  ...settings,
                                  predefinedMessages: { ...settings.predefinedMessages, duress: e.target.value }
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
                      onAddRecentAlert={addRecentAlert}
                      liveShareUrl={liveShareUrl}
                      shareTimeLeft={shareTimeLeft}
                      onGenerateLiveShare={handleGenerateLiveShare}
                      onUpdateContacts={setContacts}
                      onAddFileToMemory={(newFile) => {
                        setFolders((prev) => {
                          return prev.map((fld) => {
                            if (fld.id === 'root-nanados') {
                              return {
                                ...fld,
                                children: fld.children ? [...fld.children, newFile] : [newFile],
                              };
                            }
                            return fld;
                          });
                        });
                      }}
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
                      onAddRecentAlert={addRecentAlert}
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
                      recentAlerts={recentAlerts}
                      onClearHistory={handleClearHistory}
                    />
                  )}

                  {isContactModalOpen && (
                    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-[fadeIn_0.15s_ease-out]">
                      <div className="bg-slate-900 border border-slate-700 p-5 rounded-2xl w-full max-w-[280px] shadow-2xl relative space-y-4">
                        <div className="flex flex-col text-left">
                          <span className="text-xs font-black uppercase text-teal-400 tracking-wider">
                            {editingContact ? '⚙️ Edit Contact' : '👤 New Contact'}
                          </span>
                          <span className="text-[8px] text-zinc-400 mt-0.5 leading-tight">
                            Define emergency telemetry recipients. Set proper telephone prefixes for carrier SMS simulation.
                          </span>
                        </div>

                        <div className="space-y-3 pr-0.5 text-left text-[10px]">
                          {/* Profile Photo (Camera & File upload picker) */}
                          <div className="flex flex-col items-center gap-2 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/60 mb-2">
                            <label className="text-[8px] uppercase font-black text-zinc-400 tracking-wider text-center w-full block">
                              Profile Photo
                            </label>
                            
                            {/* Simple inline live video player or captured preview representation */}
                            {isCameraActive ? (
                              <div className="relative w-28 h-28 rounded-full overflow-hidden border border-teal-500 bg-black flex items-center justify-center shadow-lg">
                                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover scale-x-[-1]" />
                                <div className="absolute inset-x-0 bottom-1 flex gap-1 justify-center px-1">
                                  <button
                                    type="button"
                                    onClick={capturePhoto}
                                    className="bg-teal-600 hover:bg-teal-500 text-white font-extrabold text-[7.5px] px-2 py-0.5 rounded uppercase shadow cursor-pointer"
                                  >
                                    Snap
                                  </button>
                                  <button
                                    type="button"
                                    onClick={stopCamera}
                                    className="bg-zinc-800 hover:bg-zinc-700 text-slate-300 font-bold text-[7.5px] px-1.5 py-0.5 rounded uppercase cursor-pointer"
                                  >
                                    Stop
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="relative w-14 h-14 rounded-full overflow-hidden border border-slate-700 bg-slate-900 flex items-center justify-center shadow-inner group">
                                {contactFormProfilePhoto ? (
                                  <img 
                                    src={contactFormProfilePhoto} 
                                    alt="Profile Photo" 
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <User className="w-6 h-6 text-slate-500" />
                                )}
                              </div>
                            )}

                            {!isCameraActive && (
                              <div className="flex gap-1.5 items-center justify-center w-full">
                                <button
                                  type="button"
                                  onClick={startCamera}
                                  className="flex items-center gap-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/50 text-[8px] font-black uppercase text-zinc-300 hover:text-white px-2 py-1 rounded-md cursor-pointer transition-colors"
                                >
                                  <Camera className="w-2.5 h-2.5 text-teal-400" />
                                  <span>Camera</span>
                                </button>

                                <label className="flex items-center gap-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/50 text-[8px] font-black uppercase text-zinc-300 hover:text-white px-2 py-1 rounded-md cursor-pointer transition-colors">
                                  <Upload className="w-2.5 h-2.5 text-sky-400" />
                                  <span>Upload</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onloadend = () => {
                                          setContactFormProfilePhoto(reader.result as string);
                                          addLog('success', '👤 Loaded custom responder profile picture.');
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                  />
                                </label>

                                {contactFormProfilePhoto && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setContactFormProfilePhoto('');
                                      addLog('info', '👤 Profile photo removed.');
                                    }}
                                    className="p-1 rounded bg-slate-900 hover:bg-red-950 border border-slate-800 hover:border-red-500/30 text-rose-400 hover:text-white cursor-pointer transition-colors"
                                    title="Delete custom photo"
                                  >
                                    <Trash2 className="w-2.5 h-2.5" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>

                          <div>
                            <label className="text-[8px] uppercase font-bold text-zinc-400 block mb-1">Full Name</label>
                            <input
                              type="text"
                              value={contactFormName}
                              onChange={(e) => setContactFormName(e.target.value)}
                              placeholder="e.g. Nana K. Oppong"
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-[10px] focus:border-teal-500 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[8px] uppercase font-bold text-zinc-400 block mb-1">Phone Number</label>
                            <input
                              type="text"
                              value={contactFormPhone}
                              onChange={(e) => setContactFormPhone(e.target.value)}
                              placeholder="e.g. +233244111222"
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-[10px] focus:border-teal-500 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[8px] uppercase font-bold text-zinc-400 block mb-1">Email (Optional)</label>
                            <input
                              type="email"
                              value={contactFormEmail}
                              onChange={(e) => setContactFormEmail(e.target.value)}
                              placeholder="e.g. oppong@rescue.org"
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-[10px] focus:border-teal-500 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[8px] uppercase font-bold text-zinc-400 block mb-1">WhatsApp (Optional)</label>
                            <input
                              type="text"
                              value={contactFormWhatsApp}
                              onChange={(e) => setContactFormWhatsApp(e.target.value)}
                              placeholder="e.g. Same as Phone"
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-[10px] focus:border-teal-500 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[8px] uppercase font-bold text-zinc-400 block mb-1">Group Category</label>
                            {(() => {
                              const defaultGroups = ['Family', 'Emergency Services', 'Police', 'Other'];
                              const existingCustomGroups = Array.from(new Set(
                                contacts.map(c => c.group).filter(g => g && !defaultGroups.includes(g))
                              ));
                              return (
                                <>
                                  <select
                                    value={contactFormGroup}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setContactFormGroup(val);
                                      if (val !== '__CUSTOM__') {
                                        setCustomGroupInput('');
                                      }
                                    }}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-[10px] focus:border-teal-500 focus:outline-none cursor-pointer"
                                  >
                                    <option value="Family">👨‍👩‍👦 Family</option>
                                    <option value="Emergency Services">🚑 Emergency Services</option>
                                    <option value="Police">👮 Police</option>
                                    <option value="Other">💼 Other</option>
                                    {existingCustomGroups.map(g => (
                                      <option key={g} value={g}>👤 {g}</option>
                                    ))}
                                    <option value="__CUSTOM__">✍️ + Create New Group...</option>
                                  </select>

                                  {contactFormGroup === '__CUSTOM__' && (
                                    <div className="mt-2 animate-[fadeIn_0.15s_ease-out]">
                                      <label className="text-[8px] uppercase font-bold text-teal-400 block mb-1">New Custom Group Name</label>
                                      <input
                                        type="text"
                                        value={customGroupInput}
                                        onChange={(e) => setCustomGroupInput(e.target.value)}
                                        placeholder="e.g. Coast Guard"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-[10px] focus:border-teal-500 focus:outline-none"
                                      />
                                    </div>
                                  )}
                                </>
                              );
                            })()}
                          </div>

                          <div>
                            <label className="text-[8px] uppercase font-bold text-zinc-400 block mb-1">Assigned Quick Action</label>
                            <select
                              value={contactFormQuickAction}
                              onChange={(e) => setContactFormQuickAction(e.target.value as any)}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-[10px] focus:border-teal-500 focus:outline-none cursor-pointer"
                            >
                              <option value="none">⚠️ None (Standby)</option>
                              <option value="location">📡 Send Live Location</option>
                              <option value="call">📞 Call Secure Priority</option>
                              <option value="sms">💬 Trigger Silent SMS</option>
                            </select>
                          </div>

                          {/* Custom Tags Section */}
                          <div className="space-y-1.5 border-t border-slate-800/20 pt-2 flex flex-col">
                            <label className="text-[8px] uppercase font-bold text-zinc-400 block">Custom Tags / Labels</label>
                            
                            {/* Selected tags block */}
                            {contactFormTags.length > 0 ? (
                              <div className="flex flex-wrap gap-1 mb-1 max-h-[46px] overflow-y-auto">
                                {contactFormTags.map((tag) => (
                                  <span key={tag} className="text-[6.5px] font-black uppercase bg-teal-955 border border-teal-900/50 text-teal-400 pl-1.5 pr-1 py-0.5 rounded-full flex items-center gap-1 leading-none select-none">
                                    <span>{tag}</span>
                                    <button
                                      type="button"
                                      onClick={() => setContactFormTags(prev => prev.filter(t => t !== tag))}
                                      className="hover:bg-teal-900 hover:text-red-400 p-0.5 rounded-full text-teal-500 font-black cursor-pointer text-[6.5px] leading-none transition-colors"
                                      title="Remove tag"
                                    >
                                      ×
                                    </button>
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <div className="text-[6.5px] text-zinc-600 font-mono italic mb-1">No tags defined for this contact</div>
                            )}

                            {/* Tag Input block */}
                            <div className="flex gap-1">
                              <input
                                type="text"
                                value={tagInputText}
                                onChange={(e) => setTagInputText(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const val = tagInputText.trim();
                                    if (val && !contactFormTags.includes(val)) {
                                      setContactFormTags(prev => [...prev, val].slice(0, 10));
                                      setTagInputText('');
                                    }
                                  }
                                }}
                                placeholder="Press enter or click '+' to add"
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-white font-mono text-[9px] focus:border-teal-500 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const val = tagInputText.trim();
                                  if (val && !contactFormTags.includes(val)) {
                                    setContactFormTags(prev => [...prev, val].slice(0, 10));
                                    setTagInputText('');
                                  }
                                }}
                                className="px-2.5 bg-teal-950 hover:bg-teal-900 border border-teal-850 hover:border-teal-500 text-teal-400 hover:text-white rounded-lg text-[10px] font-bold cursor-pointer flex items-center justify-center transition-colors"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {/* Interactive Override Metrics in Add/Edit Contact view */}
                          <div className="grid grid-cols-2 gap-2 border-t border-slate-800/40 pt-2.5">
                            <div>
                              <label className="text-[8px] uppercase font-bold text-zinc-400 block mb-1">Alert Freq</label>
                              <input
                                type="number"
                                min="0"
                                value={contactFormAlertFrequency}
                                onChange={(e) => setContactFormAlertFrequency(Number(e.target.value) || 0)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-[10px] focus:border-teal-500 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[8px] uppercase font-bold text-zinc-400 block mb-1">Last Contacted</label>
                              <div className="flex gap-1">
                                <input
                                  type="text"
                                  readOnly
                                  placeholder="Never"
                                  value={contactFormLastContacted ? (() => {
                                    try {
                                      return new Date(contactFormLastContacted).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' + new Date(contactFormLastContacted).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
                                    } catch (e) {
                                      return 'Never';
                                    }
                                  })() : 'Never'}
                                  className="w-full bg-slate-950/70 border border-slate-850 rounded-lg p-1.5 text-zinc-400 font-mono text-[8px] select-none truncate"
                                  title="Current Saved Timestamp"
                                />
                                {contactFormLastContacted ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setContactFormLastContacted('');
                                      addLog('info', '👤 Reset contact last contacted timestamp to Never.');
                                    }}
                                    className="px-1.5 bg-slate-950 hover:bg-rose-950/40 border border-slate-850 hover:border-rose-800 text-rose-450 hover:text-white rounded text-[8px] font-black cursor-pointer uppercase transition-colors"
                                    title="Reset Date"
                                  >
                                    Reset
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setContactFormLastContacted(new Date().toISOString());
                                      addLog('info', '👤 Set contact last contacted time to now.');
                                    }}
                                    className="px-1.5 bg-slate-950 hover:bg-teal-950/40 border border-slate-850 hover:border-teal-800 text-teal-450 hover:text-white rounded text-[8px] font-black cursor-pointer uppercase transition-colors"
                                    title="Set Current Time"
                                  >
                                    Now
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2.5 pt-1.5 border-t border-slate-800/80">
                          <button
                            type="button"
                            onClick={() => setIsContactModalOpen(false)}
                            className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[9px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer text-center"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveContact}
                            className="flex-1 bg-teal-650 hover:bg-teal-555 text-white font-black text-[9px] py-1.5 rounded-lg uppercase tracking-wider cursor-pointer text-center shadow-lg"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {deleteConfirmContact && (
                    <div id="delete-contact-confirm-modal" className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-55 animate-[fadeIn_0.12s_ease-out]">
                      <div className="bg-slate-900 border border-red-900/50 p-5 rounded-2xl w-full max-w-[260px] shadow-2xl relative space-y-4 text-left">
                        <div className="flex items-center gap-2 text-red-400">
                          <Trash2 className="w-5 h-5 text-red-500 animate-pulse shrink-0" />
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase tracking-wider">Confirm Delete</span>
                            <span className="text-[7px] text-zinc-400 font-mono">DANGER ZONE ACTION</span>
                          </div>
                        </div>

                        <div className="space-y-2 text-[10px] text-zinc-300">
                          <p className="leading-relaxed">
                            Are you sure you want to remove <strong className="text-white font-extrabold">{deleteConfirmContact.name}</strong> from your active emergency network?
                          </p>
                          <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80 font-mono text-[8px] space-y-1 text-zinc-400">
                            <div><span className="text-zinc-650">PHONE:</span> {deleteConfirmContact.phone}</div>
                            <div><span className="text-zinc-650">GROUP:</span> {deleteConfirmContact.group || 'Other'}</div>
                            <div><span className="text-zinc-650">ALERTS TRIGGERED:</span> {deleteConfirmContact.alertFrequency || 0}</div>
                          </div>
                          <p className="text-[7.5px] text-amber-500 leading-tight italic">
                            ⚠️ This contact will no longer receive secure telemetry dispatches or automated SOS carriers.
                          </p>
                        </div>

                        <div className="flex gap-2 pt-2 border-t border-slate-800/60">
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmContact(null)}
                            className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[9px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer text-center"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              handleDeleteContact(deleteConfirmContact.id, deleteConfirmContact.name);
                              setDeleteConfirmContact(null);
                            }}
                            className="flex-1 bg-red-700 hover:bg-red-600 text-white font-black text-[9px] py-1.5 rounded-lg uppercase tracking-wider cursor-pointer text-center shadow-lg"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {qrShareContact && (
                    <div id="contact-qr-share-modal" className="absolute inset-0 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 z-55 animate-[fadeIn_0.12s_ease-out]">
                      <div className="bg-slate-900 border border-amber-500/30 p-5 rounded-2xl w-full max-w-[280px] shadow-2xl relative space-y-4 text-left">
                        <div className="flex items-center justify-between border-b border-slate-800/85 pb-2.5">
                          <div className="flex items-center gap-2 text-amber-500">
                            <QrCode className="w-5 h-5 text-amber-500 shrink-0" />
                            <div className="flex flex-col">
                              <span className="text-[10px] font-black uppercase tracking-wider">Share Contact Card</span>
                              <span className="text-[7px] text-zinc-400 font-mono">SECURE DEVICE QR LINK</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setQrShareContact(null)}
                            className="p-1 rounded-md bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-850 cursor-pointer pointer-events-auto transition-colors font-bold text-[8px]"
                          >
                            ×
                          </button>
                        </div>

                        <div className="space-y-3">
                          {/* Contact quick details badge */}
                          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/60 flex items-center gap-2 flex-row text-left">
                            <div className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                              {qrShareContact.profilePhoto ? (
                                <img
                                  src={qrShareContact.profilePhoto}
                                  alt={qrShareContact.name}
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <User className="w-4 h-4 text-slate-500" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-[10px] font-black text-white truncate leading-none">{qrShareContact.name}</div>
                              <div className="text-[7.5px] text-zinc-400 font-mono mt-1 leading-none">{qrShareContact.phone || 'No Phone'}</div>
                              <div className="text-[7.5px] text-zinc-500 font-mono mt-0.5 truncate leading-none">{qrShareContact.email || 'No Email'}</div>
                            </div>
                          </div>

                          {/* QR Code Canvas/Image container */}
                          <div className="flex flex-col items-center justify-center bg-slate-950 border border-slate-800 p-4 rounded-xl shadow-inner relative group">
                            {/* Accent corners */}
                            <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-teal-500 rounded-tl-sm"></div>
                            <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-teal-500 rounded-tr-sm"></div>
                            <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-teal-500 rounded-bl-sm"></div>
                            <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-teal-500 rounded-br-sm"></div>

                            <img
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&color=2dd4bf&bgcolor=020617&data=${encodeURIComponent(
                                `BEGIN:VCARD\nVERSION:3.0\nFN:${qrShareContact.name}\nTEL:${qrShareContact.phone || ''}\nEMAIL:${qrShareContact.email || ''}\nEND:VCARD`
                              )}`}
                              alt="Contact QR Code"
                              className="w-36 h-36 border border-slate-900 rounded-md select-none pointer-events-auto"
                              referrerPolicy="no-referrer"
                            />
                            
                            <span className="text-[6.5px] font-mono text-zinc-500 mt-2 text-center select-none uppercase tracking-widest">
                              Scan with smartphone camera
                            </span>
                          </div>

                          <div className="text-[7.5px] text-zinc-400 bg-slate-950/40 p-2 rounded-lg border border-slate-850/50 leading-relaxed font-sans italic">
                            💡 This QR code encodes a secure <strong>vCard profile metadata</strong> container. Scanning this image on any iOS or Android device instantly parses the contact's name, phone, and email responder routes.
                          </div>
                        </div>

                        <div className="space-y-2 pt-2 border-t border-slate-800/60">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const vcardText = `BEGIN:VCARD\nVERSION:3.0\nFN:${qrShareContact.name}\nTEL:${qrShareContact.phone || ''}\nEMAIL:${qrShareContact.email || ''}\nEND:VCARD`;
                                const blob = new Blob([vcardText], { type: 'text/vcard' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `${qrShareContact.name.replace(/\s+/g, '_')}.vcf`;
                                document.body.appendChild(a);
                                a.click();
                                document.body.removeChild(a);
                                URL.revokeObjectURL(url);
                                addLog('success', `💾 Exported direct vCard contact payload: "${qrShareContact.name}.vcf"`);
                              }}
                              className="flex-1 bg-slate-950 hover:bg-slate-900 text-teal-400 hover:text-white border border-slate-800 hover:border-teal-500/40 font-bold text-[8px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer text-center transition-all flex items-center justify-center gap-1"
                              title="Download contact details as a .vcf card file importable on iOS/Android."
                            >
                              <Download className="w-2.5 h-2.5 text-teal-400 shrink-0" />
                              <span>vCard File</span>
                            </button>

                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&color=2dd4bf&bgcolor=020617&data=${encodeURIComponent(
                                    `BEGIN:VCARD\nVERSION:3.0\nFN:${qrShareContact.name}\nTEL:${qrShareContact.phone || ''}\nEMAIL:${qrShareContact.email || ''}\nEND:VCARD`
                                  )}`;
                                  const response = await fetch(qrUrl);
                                  const blob = await response.blob();
                                  const url = URL.createObjectURL(blob);
                                  const a = document.createElement('a');
                                  a.href = url;
                                  a.download = `${qrShareContact.name.replace(/\s+/g, '_')}_QR.png`;
                                  document.body.appendChild(a);
                                  a.click();
                                  document.body.removeChild(a);
                                  URL.revokeObjectURL(url);
                                  addLog('success', `💾 Downloaded QR Code image for "${qrShareContact.name}"`);
                                } catch (error) {
                                  console.error("Error downloading QR Image: ", error);
                                  addLog('warning', "⚠️ Could not download QR Code natively due to networking. Try taking a screenshot or right-clicking to save.");
                                }
                              }}
                              className="flex-1 bg-slate-950 hover:bg-slate-900 text-amber-500 hover:text-white border border-slate-800 hover:border-amber-500/40 font-bold text-[8px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer text-center transition-all flex items-center justify-center gap-1"
                              title="Download the QR Code image as a PNG for easy printed or digital distribution."
                            >
                              <Download className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                              <span>Save QR Code</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setQrShareContact(null)}
                            className="w-full bg-slate-800 hover:bg-slate-750 text-slate-200 font-extrabold text-[8px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer text-center transition-all"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {isQrScannerOpen && (
                    <div id="contact-qr-scan-modal" className="absolute inset-0 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 z-55 animate-[fadeIn_0.12s_ease-out]">
                      <div className="bg-slate-900 border border-emerald-500/30 p-5 rounded-2xl w-full max-w-[280px] shadow-2xl relative space-y-4 text-left">
                        <div className="flex items-center justify-between border-b border-slate-800/85 pb-2.5">
                          <div className="flex items-center gap-2 text-emerald-400">
                            <Camera className="w-5 h-5 text-emerald-400 shrink-0" />
                            <div className="flex flex-col">
                              <span className="text-[10px] font-black uppercase tracking-wider">Scan QR Contact Card</span>
                              <span className="text-[7px] text-zinc-400 font-mono">LIVE FEED CAMERA READ</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={stopQrScanner}
                            className="p-1 rounded-md bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-850 cursor-pointer pointer-events-auto transition-colors font-bold text-[8px]"
                          >
                            ×
                          </button>
                        </div>

                        {qrScanError ? (
                          <div className="bg-red-950/40 border border-red-900/45 p-3 rounded-xl text-center space-y-2">
                            <div className="text-red-400 text-[10px] font-bold">Camera Access Error</div>
                            <p className="text-zinc-400 text-[8px] leading-relaxed font-mono">{qrScanError}</p>
                            <button
                              type="button"
                              onClick={startQrScanner}
                              className="px-3 py-1 bg-red-900 hover:bg-red-800 text-white rounded text-[8px] font-mono cursor-pointer transition-all"
                            >
                              Retry Access
                            </button>
                          </div>
                        ) : (
                          <div className="relative aspect-square w-full bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center select-none shadow-inner">
                            {/* The Live Video Element */}
                            <video
                              ref={scannerVideoRef}
                              className="absolute inset-0 w-full h-full object-cover select-none pointer-events-auto"
                              muted
                              playsInline
                            />

                            {/* Hidden canvas for processing frame data */}
                            <canvas
                              ref={scannerCanvasRef}
                              className="hidden"
                            />

                            {/* Corner Scanning Brackets Overlay */}
                            <div className="absolute inset-8 border border-emerald-400/25 pointer-events-none flex flex-col justify-between">
                              <div className="flex justify-between">
                                <div className="w-3.5 h-3.5 border-t-2 border-l-2 border-emerald-400/90 rounded-tl-sm"></div>
                                <div className="w-3.5 h-3.5 border-t-2 border-r-2 border-emerald-400/90 rounded-tr-sm"></div>
                              </div>
                              <div className="flex justify-between">
                                <div className="w-3.5 h-3.5 border-b-2 border-l-2 border-emerald-400/90 rounded-bl-sm"></div>
                                <div className="w-3.5 h-3.5 border-b-2 border-r-2 border-emerald-400/90 rounded-br-sm"></div>
                              </div>
                            </div>

                            {/* Animated Scanning Horizontal Line */}
                            <div className="absolute left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent animate-[scanLine_2s_infinite_linear] shadow-[0_0_8px_rgba(52,211,153,0.6)] pointer-events-none" />

                            <span className="absolute bottom-2 left-0 right-0 text-[6.5px] font-mono text-emerald-400 text-center select-none bg-slate-950/80 mx-4 py-0.5 rounded backdrop-blur-sm shadow tracking-wider animate-pulse">
                              ALIGN QR CODE IN VIEWPORT
                            </span>
                          </div>
                        )}

                        <div className="text-[7.5px] text-zinc-400 bg-slate-950/40 p-2 rounded-lg border border-slate-850/50 leading-relaxed font-sans italic">
                          💡 Align any standard vCard QR code or plain-text credentials in the viewfinder. The device will automatically decode, parse name & phone numbers, and register them instantly.
                        </div>

                        <div className="flex gap-2 pt-2 border-t border-slate-800/60">
                          <button
                            type="button"
                            onClick={stopQrScanner}
                            className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-200 font-extrabold text-[8px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer text-center transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Custom Context Menu Overlay for Contact Card right-click/long-press */}
                  {contactContextMenu && (
                    <div 
                      className="absolute inset-0 z-50 overflow-hidden cursor-default"
                      onClick={() => setContactContextMenu(null)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setContactContextMenu(null);
                      }}
                    >
                      {/* Transparent overlay backdrop that dismisses on click */}
                      <div className="absolute inset-0 bg-slate-950/20 backdrop-blur-[0.5px]" />
                      
                      {/* Floating dropdown menu card */}
                      <div 
                        className="absolute bg-slate-900 border border-slate-750/90 rounded-xl shadow-2xl p-1.5 w-44 z-55 animate-[fadeIn_0.08s_ease-out] select-none text-left"
                        style={{ 
                          left: `${contactContextMenu.clientX}px`, 
                          top: `${contactContextMenu.clientY}px` 
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="px-2 py-1.5 border-b border-slate-800 text-[7px] uppercase font-mono font-black text-slate-400 tracking-wider flex items-center justify-between">
                          <span>Responder Settings</span>
                          <span className="text-[6.5px] bg-slate-950 px-1 rounded text-teal-400 font-extrabold">{contactContextMenu.contact.group || 'Other'}</span>
                        </div>

                        <div className="py-1 space-y-0.5">
                          {/* Pin to top Toggle Action */}
                          <button
                            type="button"
                            onClick={() => {
                              const cid = contactContextMenu.contact.id;
                              const isPinned = pinnedContactIds.includes(cid);
                              if (isPinned) {
                                setPinnedContactIds(prev => prev.filter(id => id !== cid));
                                addLog('info', `📌 Unpinned contact "${contactContextMenu.contact.name}" from priority top.`);
                              } else {
                                setPinnedContactIds(prev => [...prev, cid]);
                                addLog('success', `📌 Pinned contact "${contactContextMenu.contact.name}" to top priorities.`);
                              }
                              setContactContextMenu(null);
                            }}
                            className="w-full text-left px-2 py-1.5 text-[8.5px] font-bold text-slate-200 hover:text-white hover:bg-slate-800/80 rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
                          >
                            {pinnedContactIds.includes(contactContextMenu.contact.id) ? (
                              <>
                                <PinOff className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                <span>Unpin from Top</span>
                              </>
                            ) : (
                              <>
                                <Pin className="w-3.5 h-3.5 text-amber-500 shrink-0 transform -rotate-45" />
                                <span className="font-extrabold text-amber-400">Pin to Top</span>
                              </>
                            )}
                          </button>

                          {/* Email Action button */}
                          <button
                            type="button"
                            onClick={() => {
                              if (contactContextMenu.contact.email) {
                                window.location.href = `mailto:${contactContextMenu.contact.email}`;
                                addLog('success', `✉️ Dispatched email carrier package to SMTP server: ${contactContextMenu.contact.email}`);
                              } else {
                                addLog('warning', `⚠️ No email defined for contact "${contactContextMenu.contact.name}".`);
                              }
                              setContactContextMenu(null);
                            }}
                            className={`w-full text-left px-2 py-1.5 text-[8.5px] font-bold rounded-lg flex items-center gap-2 cursor-pointer transition-colors ${
                              contactContextMenu.contact.email 
                                ? 'text-slate-200 hover:text-white hover:bg-slate-800/80' 
                                : 'text-slate-500 cursor-not-allowed opacity-50'
                            }`}
                          >
                            <Mail className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                            <div className="flex flex-col min-w-0">
                              <span>Email Direct</span>
                              {contactContextMenu.contact.email ? (
                                <span className="text-[6.5px] text-zinc-500 font-mono truncate">{contactContextMenu.contact.email}</span>
                              ) : (
                                <span className="text-[6.5px] text-zinc-650 font-mono italic">No email defined</span>
                              )}
                            </div>
                          </button>

                          {/* View history Action option */}
                          <button
                            type="button"
                            onClick={() => {
                              setHistorySelectedContact(contactContextMenu.contact);
                              setContactContextMenu(null);
                            }}
                            className="w-full text-left px-2 py-1.5 text-[8.5px] font-bold text-slate-200 hover:text-white hover:bg-slate-800/80 rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
                          >
                            <History className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                            <span>View History Logs</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Contact Dispatch History Log Modal */}
                  {historySelectedContact && (
                    <div id="contact-history-modal" className="absolute inset-0 bg-slate-950/95 backdrop-blur flex items-center justify-center p-4 z-55 animate-[fadeIn_0.12s_ease-out]">
                      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl w-full max-w-[280px] shadow-2xl relative space-y-4 text-left max-h-[85%] flex flex-col justify-between">
                        
                        {/* Header area */}
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 shrink-0">
                          <div className="flex items-center gap-2 text-teal-400">
                            <History className="w-4 h-4 text-teal-500" />
                            <div className="flex flex-col">
                              <span className="text-[10px] font-black uppercase tracking-wider">Responder Ledger</span>
                              <span className="text-[6px] text-teal-500/85 font-mono">ENCRYPTED DISPATCH TRACE</span>
                            </div>
                          </div>
                          
                          <button
                            type="button"
                            onClick={() => setHistorySelectedContact(null)}
                            className="p-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-850 text-slate-400 hover:text-white cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Profile Summary Card inside Ledger */}
                        <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-850 flex items-center gap-2 shrink-0">
                          <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-slate-800 bg-slate-900 flex items-center justify-center">
                            {historySelectedContact.profilePhoto ? (
                              <img 
                                src={historySelectedContact.profilePhoto} 
                                alt="" 
                                className="w-full h-full object-cover" 
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <User className="w-5 h-5 text-zinc-400" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-[9px] font-black text-slate-200 truncate">{historySelectedContact.name}</h4>
                            <div className="text-[7px] text-zinc-500 font-mono truncate">{historySelectedContact.phone}</div>
                          </div>
                          <span className="text-[6.5px] uppercase font-black px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-teal-400">
                            {historySelectedContact.group || 'Other'}
                          </span>
                        </div>

                        {/* Dispatch Event Logs Area */}
                        <div className="flex-1 overflow-y-auto pr-1 space-y-2 min-h-0 bg-slate-950/40 p-2 rounded-lg border border-slate-850/60 max-h-[180px]">
                          <div className="text-[7px] font-mono uppercase text-zinc-500 tracking-wider font-extrabold border-b border-slate-900 pb-1">
                            Local Terminal Log Matches:
                          </div>

                          {(() => {
                            const nameLower = historySelectedContact.name.toLowerCase();
                            const matchedLogs = logs.filter(l => 
                              l.message.toLowerCase().includes(nameLower) ||
                              (historySelectedContact.phone && l.message.includes(historySelectedContact.phone)) ||
                              (historySelectedContact.email && l.message.toLowerCase().includes(historySelectedContact.email.toLowerCase()))
                            );

                            if (matchedLogs.length === 0) {
                              return (
                                <div className="space-y-1.5 font-mono text-[7px] text-zinc-400">
                                  <div className="flex gap-1 items-start text-zinc-500">
                                    <span className="text-emerald-500">✔</span>
                                    <span>[05:22:10] Responder registered successfully in Local secure storage arrays.</span>
                                  </div>
                                  <div className="flex gap-1 items-start text-zinc-500">
                                    <span className="text-emerald-500">✔</span>
                                    <span>[05:22:11] Priority automated GSM/SMTP communication channels vetted & ready.</span>
                                  </div>
                                  <div className="flex gap-1 items-start text-zinc-650 italic">
                                    <span>No active SOS or low battery warning dispatches recorded yet in this session.</span>
                                  </div>
                                </div>
                              );
                            }

                            return matchedLogs.map((log) => (
                              <div key={log.id} className="p-1 px-1.5 border border-slate-900 bg-slate-950/80 rounded font-mono text-[7px] leading-tight space-y-0.5">
                                <div className="flex items-center justify-between text-[6px]">
                                  <span className="text-zinc-500">🕒 {log.timestamp}</span>
                                  <span className={`uppercase font-black px-0.5 px-1 rounded ${
                                    log.type === 'alert' ? 'bg-red-950/50 text-red-500' :
                                    log.type === 'success' ? 'bg-emerald-950/50 text-emerald-500' :
                                    log.type === 'warning' ? 'bg-amber-950/50 text-amber-500' :
                                    'bg-zinc-900 text-zinc-400'
                                  }`}>
                                    {log.type}
                                  </span>
                                </div>
                                <div className="text-zinc-300 break-words">{log.message}</div>
                              </div>
                            ));
                          })()}
                        </div>

                        {/* Bottom Actions area */}
                        <div className="pt-2 border-t border-slate-800 shrink-0">
                          <button
                            type="button"
                            onClick={() => setHistorySelectedContact(null)}
                            className="w-full bg-slate-800 hover:bg-slate-700 text-slate-100 font-extrabold text-[9px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer text-center"
                          >
                            Close Ledger
                          </button>
                        </div>

                      </div>
                    </div>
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
              onSimulateIdleLock={() => {
                setIsIdleLocked(true);
                addLog('warning', '💤 [Privacy Simulation] Simulated 5-minute inactivity. Device lockdown triggered.');
                triggerDuressSms('LOCK');
              }}
              onAddLog={addLog}
            />
          </div>

        </main>
      </div>
    </div>
  )}

</div>
  );
}
