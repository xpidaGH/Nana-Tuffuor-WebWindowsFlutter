import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldAlert, BookOpen, Settings, Info, ChevronRight, CheckSquare, BellRing, PhoneCall,
  AlertTriangle, Navigation, Battery, Smartphone, SmartphoneNfc, Wifi, Bluetooth, Languages,
  HelpCircle, VolumeX, RefreshCw, XCircle, Users, Check, ExternalLink, ShieldCheck, Camera, HelpCircle as HelpIcon,
  Phone, PhoneOff, User, Music, Clock, Calendar, MicOff, Volume2, BarChart2, Activity, Plus, Trash2, Edit2, Search,
  MoreVertical, Zap, Download, Upload, Pin, PinOff, Mail, History, QrCode, FileJson, Copy, Printer, RotateCw, Eye, EyeOff, Maximize2,
  Tv, Play, Pause, Sun, Moon, Laptop, Youtube, Video, Palette
} from 'lucide-react';
import { useTheme } from './context/ThemeContext.tsx';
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
import { jsPDF } from 'jspdf';
import MapContainer from './components/MapContainer';
import EmergencySubPage from './components/EmergencySubPage';
import { SecurityShieldPanel } from './components/SecurityShieldPanel';
import RedAlertSubPage from './components/RedAlertSubPage';
import ReceiveEmergenciesSubPage from './components/ReceiveEmergenciesSubPage';
import SmsPurchaseModal from './components/SmsPurchaseModal';
import DeveloperConsole from './components/DeveloperConsole';
import UserGuideModal from './components/UserGuideModal';
import ThemeSettingsModal, { UIThemeId, applyUITheme, UI_THEME_STORAGE_KEY } from './components/ThemeSettingsModal';
import { YoutubeSimulator } from './components/YoutubeSimulator';
import kbtDesktopIcon from './assets/images/kbt_desktop_app_icon_1793930844134.jpg';
import kbtMobileLogo from './assets/images/kbt_mobile_brand_logo_1793930844336.jpg';
import kbtWebHeaderLogo from './assets/images/kbt_web_header_logo_1793930844710.jpg';
import {
  EMERGENCY_PALETTES,
  DEFAULT_CONTACTS,
  DEFAULT_SETTINGS,
  getInitialRecentAlerts,
  INITIAL_FOLDERS,
  SHIELD_SVG,
  DANGER_SVG
} from './data/constants';

export default function App() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  // Device Layout parameters
  const [deviceMode, setDeviceMode] = useState<DeviceMode>(DeviceMode.ANDROID);
  const [currentScreen, setCurrentScreen] = useState<ScreenType>(ScreenType.HOME);
  const [language, setLanguage] = useState<string>('en');
  const [isUserGuideOpen, setIsUserGuideOpen] = useState<boolean>(false);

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
    return DEFAULT_CONTACTS;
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
  
  // Real-time dynamic phone number and WhatsApp validation derived states
  const contactFormPhoneCleaned = contactFormPhone.replace(/[\s\-()]/g, '');
  const isContactFormPhoneValid = /^\+[1-9]\d{6,14}$/.test(contactFormPhoneCleaned);
  
  const contactFormWhatsAppCleaned = contactFormWhatsApp.replace(/[\s\-()]/g, '');
  const isContactFormWhatsAppValid = contactFormWhatsApp.trim() === '' || /^\+[1-9]\d{6,14}$/.test(contactFormWhatsAppCleaned);

  const [activeQuickActionCardId, setActiveQuickActionCardId] = useState<string | null>(null);
  const [deleteConfirmContact, setDeleteConfirmContact] = useState<Contact | null>(null);
  const [qrShareContact, setQrShareContact] = useState<Contact | null>(null);
  const [generatedQrDataUrl, setGeneratedQrDataUrl] = useState<string | null>(null);
  const [isGeneratingQr, setIsGeneratingQr] = useState(false);
  const [isPrintingAllSelected, setIsPrintingAllSelected] = useState(false);
  const [qrError, setQrError] = useState(false);
  const [qrPreviewMode, setQrPreviewMode] = useState<'standard' | 'covert'>('standard');
  const covertCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [qrOverlayLogo, setQrOverlayLogo] = useState<string | null>(null);
  const [showQrOverlay, setShowQrOverlay] = useState<boolean>(true);
  const [qrRotation, setQrRotation] = useState<number>(0);
  const [qrScale, setQrScale] = useState<number>(100);
  const [qrDisplaySize, setQrDisplaySize] = useState<number>(100);
  const [qrPrintBorder, setQrPrintBorder] = useState<boolean>(true);
  const [qrPrintBorderWidth, setQrPrintBorderWidth] = useState<'thin' | 'medium' | 'thick'>('thin');
  const [qrPrintBorderColor, setQrPrintBorderColor] = useState<string>('#cbd5e1');
  const [qrPrintDpi, setQrPrintDpi] = useState<'standard' | 'high' | 'ultra'>('standard');
  const [qrBorderPreset, setQrBorderPreset] = useState<'none' | 'minimalist' | 'rounded' | 'shadowed' | 'dotted' | 'double' | 'grooved' | 'thin' | 'solid' | 'dashed' | 'pulsing'>('minimalist');
  const [qrPulseIntensity, setQrPulseIntensity] = useState<number>(5);
  const [qrPulseSpeed, setQrPulseSpeed] = useState<number>(1.6);
  const [qrBorderWidthSlider, setQrBorderWidthSlider] = useState<number>(3);
  const [qrBorderColorCustom, setQrBorderColorCustom] = useState<string>('#14b8a6');
  const [qrPrintPadding, setQrPrintPadding] = useState<number>(8);
  const [qrInnerPadding, setQrInnerPadding] = useState<number>(4);
  const [qrPrintMargin, setQrPrintMargin] = useState<number>(4);
  const [qrPatternDensity, setQrPatternDensity] = useState<number>(2); // 1 = Low, 2 = Medium, 3 = High, 4 = Ultra
  const [qrPrintAllSelected, setQrPrintAllSelected] = useState<boolean>(false);
  const [qrHistory, setQrHistory] = useState<Record<string, Array<{ fg: string; bg: string; dataUrl: string; timestamp: number }>>>({});
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<{ fg: string; bg: string; dataUrl: string; timestamp: number } | null>(null);
  const [qrHistorySort, setQrHistorySort] = useState<'recent' | 'theme'>('recent');
  const [qrFgColor, setQrFgColor] = useState<string>('2dd4bf');
  const [qrBgColor, setQrBgColor] = useState<string>('020617');
  const [qrBgTransparent, setQrBgTransparent] = useState<boolean>(false);
  const [qrBgOpacity, setQrBgOpacity] = useState<number>(100);
  const [covertNoiseStrength, setCovertNoiseStrength] = useState<number>(50);
  const [currentEmergencyPaletteIndex, setCurrentEmergencyPaletteIndex] = useState<number>(-1);

  // --- START OF AI VIDEO WALKTHROUGHS STATE AND LOGIC ---
  const VIDEO_GUIDES = [
    {
      id: 'g8_O-8ZscO4',
      screen: ScreenType.HOME,
      title: 'Home Dashboard Walkthrough',
      description: 'Learn to use standard SOS triggers, haptic pulse feedback, and coarse/fine GPS coordinates.',
    },
    {
      id: 'HcyV_tCbeS4',
      screen: ScreenType.EMERGENCY_SUB,
      title: 'Emergency Dispatch Walkthrough',
      description: 'Overview of immediate contact pinging, custom safety scripts, and ambient fake incoming dials.',
    },
    {
      id: 'eZ7N7B-A4tM',
      screen: ScreenType.RED_ALERT_SUB,
      title: 'Red Alert & Stealth Capture',
      description: 'Setting up security timers, duress passcodes, and triggering automated background audio/picture capture.',
    },
    {
      id: 'lP-zI9qit70',
      screen: ScreenType.RECEIVE_EMERGENCIES,
      title: 'Incident Monitor & Responder GPS Maps',
      description: 'Tracking live outgoing SOS beacon coordinates and synchronizing with remote search/rescue teams.',
    },
    {
      id: '4m18jD5V308',
      screen: ScreenType.SETTINGS,
      title: 'Privacy Preferences & Covert Triggers',
      description: 'Configuring device layout models, status bar double-tap quick-launch, and haptic engine diagnostics.',
    },
  ];

  const ytPlayerRef = useRef<HTMLIFrameElement | null>(null);
  const [currentVideoId, setCurrentVideoId] = useState<string>('g8_O-8ZscO4');
  const [autoSyncVideoGuide, setAutoSyncVideoGuide] = useState<boolean>(true);
  const [videoIsPlaying, setVideoIsPlaying] = useState<boolean>(false);

  const playVideoGuide = () => {
    if (ytPlayerRef.current) {
      ytPlayerRef.current.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
        '*'
      );
      setVideoIsPlaying(true);
      const activeGuide = VIDEO_GUIDES.find(g => g.id === currentVideoId);
      addLog('success', `🎬 [AI Video Guide] Playing walkthrough: "${activeGuide?.title || 'Walkthrough'}"`);
    }
  };

  const pauseVideoGuide = () => {
    if (ytPlayerRef.current) {
      ytPlayerRef.current.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
        '*'
      );
      setVideoIsPlaying(false);
      addLog('info', `🎬 [AI Video Guide] Walkthrough paused.`);
    }
  };

  const toggleVideoGuide = () => {
    if (videoIsPlaying) {
      pauseVideoGuide();
    } else {
      playVideoGuide();
    }
  };

  // Synchronize guide video with screen navigation when auto-sync is enabled
  useEffect(() => {
    if (autoSyncVideoGuide) {
      const screenGuides: Record<string, string> = {
        [ScreenType.HOME]: 'g8_O-8ZscO4',
        [ScreenType.EMERGENCY_SUB]: 'HcyV_tCbeS4',
        [ScreenType.RED_ALERT_SUB]: 'eZ7N7B-A4tM',
        [ScreenType.RECEIVE_EMERGENCIES]: 'lP-zI9qit70',
        [ScreenType.SETTINGS]: '4m18jD5V308',
      };
      const matchedVideoId = screenGuides[currentScreen];
      if (matchedVideoId && matchedVideoId !== currentVideoId) {
        setCurrentVideoId(matchedVideoId);
        addLog('info', `🎬 [AI Guide Sync] Screen navigation to ${currentScreen}. Walkthrough updated.`);
      }
    }
  }, [currentScreen, autoSyncVideoGuide, currentVideoId]);

  // Sync internal UI play/pause status when the user interacts with the YouTube player directly
  useEffect(() => {
    const handleYTMessage = (e: MessageEvent) => {
      try {
        if (typeof e.data === 'string' && e.origin.includes('youtube.com')) {
          const data = JSON.parse(e.data);
          if (data.event === 'infoDelivery' && data.info) {
            if (data.info.playerState === 1) { // Playing state in YouTube API
              setVideoIsPlaying(true);
            } else if (data.info.playerState === 2) { // Paused state in YouTube API
              setVideoIsPlaying(false);
            }
          }
        }
      } catch (err) {
        // Safe fail for non-JSON postMessages
      }
    };
    window.addEventListener('message', handleYTMessage);
    return () => window.removeEventListener('message', handleYTMessage);
  }, []);
  // --- END OF AI VIDEO WALKTHROUGHS STATE AND LOGIC ---

  const [saveToThemeHistory, setSaveToThemeHistory] = useState<boolean>(() => {
    const saved = localStorage.getItem('saveToThemeHistory');
    return saved !== null ? saved === 'true' : true;
  });

  const [recentThemes, setRecentThemes] = useState<Array<{ fg: string; bg: string }>>(() => {
    const saved = localStorage.getItem('recentThemes');
    return saved ? JSON.parse(saved) : [
      { fg: '2dd4bf', bg: '020617' },
      { fg: 'f59e0b', bg: '020617' },
      { fg: 'f43f5e', bg: '1a0205' },
      { fg: 'a3e635', bg: '031705' },
      { fg: '3b82f6', bg: '020617' },
      { fg: 'd946ef', bg: '13021f' },
      { fg: '10b981', bg: '021a10' },
      { fg: '000000', bg: 'ffffff' }
    ];
  });

  useEffect(() => {
    localStorage.setItem('saveToThemeHistory', String(saveToThemeHistory));
  }, [saveToThemeHistory]);

  useEffect(() => {
    if (!saveToThemeHistory) return;
    const cleanFg = qrFgColor.toLowerCase().replace('#', '');
    const cleanBg = qrBgColor.toLowerCase().replace('#', '');
    
    const timer = setTimeout(() => {
      setRecentThemes((prev) => {
        if (prev.length > 0 && prev[0].fg.toLowerCase() === cleanFg && prev[0].bg.toLowerCase() === cleanBg) {
          return prev;
        }
        const filtered = prev.filter(t => !(t.fg.toLowerCase() === cleanFg && t.bg.toLowerCase() === cleanBg));
        const updated = [{ fg: cleanFg, bg: cleanBg }, ...filtered].slice(0, 12);
        localStorage.setItem('recentThemes', JSON.stringify(updated));
        return updated;
      });
    }, 600);

    return () => clearTimeout(timer);
  }, [qrFgColor, qrBgColor, saveToThemeHistory]);

  useEffect(() => {
    if (currentEmergencyPaletteIndex >= 0 && currentEmergencyPaletteIndex < EMERGENCY_PALETTES.length) {
      const currentPal = EMERGENCY_PALETTES[currentEmergencyPaletteIndex];
      if (qrFgColor.toLowerCase() !== currentPal.fg.toLowerCase() || qrBgColor.toLowerCase() !== currentPal.bg.toLowerCase()) {
        setCurrentEmergencyPaletteIndex(-1);
      }
    }
  }, [qrFgColor, qrBgColor, currentEmergencyPaletteIndex]);

  const [selectedGroupFilter, setSelectedGroupFilter] = useState<string>('All');
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>(['High', 'Medium', 'Low']);
  const [isPriorityDropdownOpen, setIsPriorityDropdownOpen] = useState(false);
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [isBulkAssignModalOpen, setIsBulkAssignModalOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [uiTheme, setUiTheme] = useState<UIThemeId>(() => {
    try {
      const saved = localStorage.getItem(UI_THEME_STORAGE_KEY) as UIThemeId | null;
      if (saved && ['editorial', 'technical', 'warm', 'elegant-dark', 'vibrant'].includes(saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'elegant-dark';
  });

  useEffect(() => {
    applyUITheme(uiTheme);
  }, [uiTheme]);

  const getPrintBorderStyles = (borderEnabled: boolean, borderWidth: 'thin' | 'medium' | 'thick', preset: 'none' | 'minimalist' | 'rounded' | 'shadowed' | 'dotted' | 'double' | 'grooved' | 'thin' | 'solid' | 'dashed' | 'pulsing' = 'minimalist') => {
    const marginStyle = `margin: ${qrPrintMargin}px;`;
    if (!borderEnabled) return marginStyle;
    
    let radius = '12px';
    let thickness = '1.5px';
    let shadow = '';
    let borderType = 'solid';

    if (preset === 'none') {
      return `border: none; padding: ${qrPrintPadding + qrInnerPadding}px; ${marginStyle} background: white; ${shadow}`;
    } else if (preset === 'rounded') {
      switch (borderWidth) {
        case 'medium':
          radius = '28px';
          thickness = '3.5px';
          break;
        case 'thick':
          radius = '36px';
          thickness = '6px';
          break;
        case 'thin':
        default:
          radius = '20px';
          thickness = '1.5px';
          break;
      }
    } else if (preset === 'shadowed') {
      switch (borderWidth) {
        case 'medium':
          radius = '12px';
          thickness = '3.5px';
          shadow = 'box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05);';
          break;
        case 'thick':
          radius = '16px';
          thickness = '6px';
          shadow = 'box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04);';
          break;
        case 'thin':
        default:
          radius = '8px';
          thickness = '1.5px';
          shadow = 'box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);';
          break;
      }
    } else if (preset === 'dotted') {
      borderType = 'dashed';
      switch (borderWidth) {
        case 'medium':
          radius = '12px';
          thickness = '3.5px';
          break;
        case 'thick':
          radius = '16px';
          thickness = '6px';
          break;
        case 'thin':
        default:
          radius = '8px';
          thickness = '1.5px';
          break;
      }
    } else if (preset === 'dashed') {
      borderType = 'dashed';
      switch (borderWidth) {
        case 'medium':
          radius = '12px';
          thickness = '3.5px';
          break;
        case 'thick':
          radius = '16px';
          thickness = '6px';
          break;
        case 'thin':
        default:
          radius = '8px';
          thickness = '1.5px';
          break;
      }
    } else if (preset === 'double') {
      borderType = 'double';
      switch (borderWidth) {
        case 'medium':
          radius = '12px';
          thickness = '5px';
          break;
        case 'thick':
          radius = '16px';
          thickness = '8px';
          break;
        case 'thin':
        default:
          radius = '8px';
          thickness = '3px';
          break;
      }
    } else if (preset === 'grooved') {
      borderType = 'groove';
      switch (borderWidth) {
        case 'medium':
          radius = '12px';
          thickness = '4.5px';
          break;
        case 'thick':
          radius = '16px';
          thickness = '7px';
          break;
        case 'thin':
        default:
          radius = '8px';
          thickness = '3px';
          break;
      }
    } else if (preset === 'thin') {
      radius = '6px';
      thickness = '1px';
    } else if (preset === 'solid') {
      borderType = 'solid';
      switch (borderWidth) {
        case 'medium':
          radius = '8px';
          thickness = '3.5px';
          break;
        case 'thick':
          radius = '12px';
          thickness = '6px';
          break;
        case 'thin':
        default:
          radius = '4px';
          thickness = '1.5px';
          break;
      }
    } else if (preset === 'pulsing') {
      borderType = 'solid';
      switch (borderWidth) {
        case 'medium':
          radius = '12px';
          thickness = '3.5px';
          shadow = 'box-shadow: 0 0 15px rgba(20,184,166,0.4);';
          break;
        case 'thick':
          radius = '16px';
          thickness = '6px';
          shadow = 'box-shadow: 0 0 25px rgba(20,184,166,0.6);';
          break;
        case 'thin':
        default:
          radius = '8px';
          thickness = '1.5px';
          shadow = 'box-shadow: 0 0 8px rgba(20,184,166,0.3);';
          break;
      }
    } else { // minimalist
      switch (borderWidth) {
        case 'medium':
          radius = '8px';
          thickness = '3.5px';
          break;
        case 'thick':
          radius = '12px';
          thickness = '6px';
          break;
        case 'thin':
        default:
          radius = '4px';
          thickness = '1.5px';
          break;
      }
    }

    const borderStyle = `${thickness} ${borderType} ${qrPrintBorderColor}`;
    return `border: ${borderStyle}; border-radius: ${radius}; padding: ${qrPrintPadding + qrInnerPadding}px; ${marginStyle} background: white; ${shadow}`;
  };

  const getPreviewBorderClasses = (borderEnabled: boolean, borderWidth: 'thin' | 'medium' | 'thick', preset: 'none' | 'minimalist' | 'rounded' | 'shadowed' | 'dotted' | 'double' | 'grooved' | 'thin' | 'solid' | 'dashed' | 'pulsing' = 'minimalist') => {
    if (!borderEnabled) return 'border border-slate-900';
    
    if (preset === 'none') {
      return 'bg-white rounded-sm';
    } else if (preset === 'rounded') {
      switch (borderWidth) {
        case 'medium':
          return 'border-[3.5px] border-slate-400 bg-white rounded-3xl';
        case 'thick':
          return 'border-[6px] border-slate-500 bg-white rounded-[2rem]';
        case 'thin':
        default:
          return 'border-2 border-slate-300 bg-white rounded-2xl';
      }
    } else if (preset === 'shadowed') {
      switch (borderWidth) {
        case 'medium':
          return 'border-[3.5px] border-slate-400 bg-white rounded-lg shadow-lg shadow-slate-400/60';
        case 'thick':
          return 'border-[6px] border-slate-500 bg-white rounded-xl shadow-xl shadow-slate-400/80';
        case 'thin':
        default:
          return 'border-2 border-slate-300 bg-white rounded-md shadow-md shadow-slate-400/50';
      }
    } else if (preset === 'dotted') {
      switch (borderWidth) {
        case 'medium':
          return 'border-[3.5px] border-dashed border-slate-400 bg-white rounded-lg';
        case 'thick':
          return 'border-[6px] border-dashed border-slate-500 bg-white rounded-xl';
        case 'thin':
        default:
          return 'border-2 border-dashed border-slate-300 bg-white rounded-md';
      }
    } else if (preset === 'dashed') {
      switch (borderWidth) {
        case 'medium':
          return 'border-[3.5px] border-dashed border-slate-400 bg-white rounded-lg';
        case 'thick':
          return 'border-[6px] border-dashed border-slate-500 bg-white rounded-xl';
        case 'thin':
        default:
          return 'border-2 border-dashed border-slate-300 bg-white rounded-md';
      }
    } else if (preset === 'double') {
      switch (borderWidth) {
        case 'medium':
          return 'border-[5px] border-double border-slate-400 bg-white rounded-lg';
        case 'thick':
          return 'border-[8px] border-double border-slate-500 bg-white rounded-xl';
        case 'thin':
        default:
          return 'border-[3px] border-double border-slate-300 bg-white rounded-md';
      }
    } else if (preset === 'grooved') {
      switch (borderWidth) {
        case 'medium':
          return 'border-[4.5px] [border-style:groove] border-slate-400 bg-white rounded-lg';
        case 'thick':
          return 'border-[7px] [border-style:groove] border-slate-500 bg-white rounded-xl';
        case 'thin':
        default:
          return 'border-[3px] [border-style:groove] border-slate-300 bg-white rounded-md';
      }
    } else if (preset === 'thin') {
      return 'border border-slate-300 bg-white rounded-md';
    } else if (preset === 'solid') {
      switch (borderWidth) {
        case 'medium':
          return 'border-[3.5px] border-solid border-slate-400 bg-white rounded-md';
        case 'thick':
          return 'border-[6px] border-solid border-slate-500 bg-white rounded-lg';
        case 'thin':
        default:
          return 'border-2 border-slate-300 bg-white rounded-sm';
      }
    } else if (preset === 'pulsing') {
      switch (borderWidth) {
        case 'medium':
          return 'border-[3.5px] border-slate-400 bg-white rounded-lg shadow-lg shadow-teal-400/60';
        case 'thick':
          return 'border-[6px] border-slate-500 bg-white rounded-xl shadow-xl shadow-teal-400/80';
        case 'thin':
        default:
          return 'border-2 border-slate-300 bg-white rounded-md shadow-md shadow-teal-400/50';
      }
    } else { // minimalist
      switch (borderWidth) {
        case 'medium':
          return 'border-[3.5px] border-slate-400 bg-white rounded-md';
        case 'thick':
          return 'border-[6px] border-slate-500 bg-white rounded-lg';
        case 'thin':
        default:
          return 'border-2 border-slate-300 bg-white rounded-sm';
      }
    }
  };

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

    const cleanedPhone = contactFormPhone.replace(/[\s\-()]/g, '');
    const phoneRegex = /^\+[1-9]\d{6,14}$/;
    if (!phoneRegex.test(cleanedPhone)) {
      alert('Invalid phone number format!\n\nStandard international format is required (e.g., +233244111222).\nMust start with a "+" followed by country code and digits (7 to 15 digits total, no symbols or spaces).');
      addLog('warning', `⚠️ Validation failed: Phone "${contactFormPhone}" is not in standard international format.`);
      return;
    }

    let validatedWhatsApp = contactFormWhatsApp.trim();
    if (validatedWhatsApp) {
      const cleanedWhatsApp = validatedWhatsApp.replace(/[\s\-()]/g, '');
      if (!phoneRegex.test(cleanedWhatsApp)) {
        alert('Invalid WhatsApp number format!\n\nMust be in standard international format starting with "+" (e.g., +233244111222).');
        addLog('warning', `⚠️ Validation failed: WhatsApp "${validatedWhatsApp}" is not in standard international format.`);
        return;
      }
      validatedWhatsApp = cleanedWhatsApp;
    } else {
      validatedWhatsApp = cleanedPhone;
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
        phone: cleanedPhone,
        email: contactFormEmail.trim(),
        whatsApp: validatedWhatsApp,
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
        phone: cleanedPhone,
        email: contactFormEmail.trim() || 'covert@rescueops.net',
        whatsApp: validatedWhatsApp,
        group: finalGroup,
        quickAction: contactFormQuickAction,
        profilePhoto: contactFormProfilePhoto,
        alertFrequency: contactFormAlertFrequency,
        lastContacted: contactFormLastContacted || undefined,
        tags: contactFormTags
      };
      setContacts(prev => [...prev, newContactItem]);
      addLog('success', `👤 Registered new emergency responder: "${contactFormName}" (${cleanedPhone}) under group "${finalGroup}" with quick action: ${getQuickActionLabel(contactFormQuickAction)}`);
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

  const makeQrTransparent = (base64Png: string, bgColorHex: string, bgOpacity: number = 0): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Png;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(base64Png);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;
        
        const hex = bgColorHex.replace('#', '').toLowerCase();
        const bgR = parseInt(hex.substring(0, 2), 16);
        const bgG = parseInt(hex.substring(2, 4), 16);
        const bgB = parseInt(hex.substring(4, 6), 16);
        
        const tolerance = 25;
        
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i+1];
          const b = data[i+2];
          const a = data[i+3];
          
          if (a > 0) {
            const diffR = Math.abs(r - bgR);
            const diffG = Math.abs(g - bgG);
            const diffB = Math.abs(b - bgB);
            
            if (diffR <= tolerance && diffG <= tolerance && diffB <= tolerance) {
              data[i+3] = Math.round((bgOpacity / 100) * 255);
            }
          }
        }
        ctx.putImageData(imgData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => {
        resolve(base64Png);
      };
    });
  };

  const handleShareQR = async (contact: Contact, fg: string = qrFgColor, bg: string = qrBgColor, makeTransparent: boolean = qrBgTransparent, opacity: number = qrBgOpacity) => {
    setIsGeneratingQr(true);
    setQrError(false);
    addLog('info', `📡 Encoding vCard details for "${contact.name}" into QR compilation stream...`);
    try {
      const vcardText = `BEGIN:VCARD\nVERSION:3.0\nFN:${contact.name}\nTEL:${contact.phone || ''}\nEMAIL:${contact.email || ''}\nEND:VCARD`;
      const eccMap = ['L', 'M', 'Q', 'H'];
      const ecc = eccMap[qrPatternDensity - 1] || 'M';
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&color=${fg}&bgcolor=${bg}&ecc=${ecc}&data=${encodeURIComponent(vcardText)}`;
      
      const response = await fetch(qrUrl);
      if (!response.ok) throw new Error('Unsuccessful status response from external QR authority');
      const blob = await response.blob();
      
      const reader = new FileReader();
      reader.onloadend = async () => {
        let base64data = reader.result as string;
        
        if (makeTransparent || opacity < 100) {
          try {
            const targetOpacity = makeTransparent ? 0 : opacity;
            base64data = await makeQrTransparent(base64data, bg, targetOpacity);
          } catch (err) {
            console.error("Failed to apply QR transparency filter: ", err);
          }
        }
        
        setGeneratedQrDataUrl(base64data);
        
        // Save to QR history for the current contact
        setQrHistory(prev => {
          const contactHistory = prev[contact.id] || [];
          const filtered = contactHistory.filter(item => !(item.fg === fg && item.bg === bg));
          const updated = [{ fg, bg, dataUrl: base64data, timestamp: Date.now() }, ...filtered].slice(0, 5);
          return {
            ...prev,
            [contact.id]: updated
          };
        });

        addLog('success', `✨ QR code data URL successfully resolved! Ready for live device scanning.`);
      };
      reader.readAsDataURL(blob);
    } catch (error) {
      console.error(error);
      setQrError(true);
      addLog('alert', `❌ Failed to generate live QR code. Please check your internet connection and click 'Retry'.`);
    } finally {
      setIsGeneratingQr(false);
    }
  };

  const handleSaveAsPDF = async (contact: Contact) => {
    try {
      addLog('info', `⏳ Packaging emergency contact card for "${contact.name}" into a high-quality PDF page...`);
      
      let qrDataUrl = generatedQrDataUrl;
      if (!qrDataUrl) {
        addLog('info', `📡 QR Code not cached, generating temporary high-contrast QR...`);
        const vcardText = `BEGIN:VCARD\nVERSION:3.0\nFN:${contact.name}\nTEL:${contact.phone || ''}\nEMAIL:${contact.email || ''}\nEND:VCARD`;
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&color=${qrFgColor}&bgcolor=${qrBgColor}&data=${encodeURIComponent(vcardText)}`;
        const response = await fetch(qrUrl);
        const blob = await response.blob();
        qrDataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      }

      // Initialize jsPDF
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4' // 210mm x 297mm
      });

      const cardWidth = 130;
      const cardHeight = 190;
      const startX = (210 - cardWidth) / 2;
      const startY = (297 - cardHeight) / 2;

      // Page background
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, 210, 297, 'F');

      // Card container background (Slate-950/Black look)
      doc.setFillColor(2, 6, 23); // slate-950
      doc.setDrawColor(245, 158, 11); // Amber-500
      doc.setLineWidth(0.8);
      
      // Draw rounded card container
      doc.roundedRect(startX, startY, cardWidth, cardHeight, 8, 8, 'FD');

      // Decorative top bar accent
      doc.setFillColor(245, 158, 11); // Amber-500
      doc.rect(startX + 10, startY + 12, cardWidth - 20, 2, 'F');

      // Badge: EMERGENCY RESPONDER INFO
      doc.setFillColor(30, 41, 59); // slate-800
      doc.roundedRect(startX + (cardWidth - 56) / 2, startY + 18, 56, 8, 2, 2, 'F');
      
      doc.setTextColor(245, 158, 11); // Amber-500
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('EMERGENCY RESPONDER INFO', startX + cardWidth / 2, startY + 23, { align: 'center' });

      // Title: Contact Name
      doc.setTextColor(255, 255, 255); // White
      doc.setFont('Helvetica', 'bold');
      
      let nameFontSize = 18;
      if (contact.name.length > 20) nameFontSize = 14;
      if (contact.name.length > 28) nameFontSize = 11;
      doc.setFontSize(nameFontSize);
      doc.text(contact.name.toUpperCase(), startX + cardWidth / 2, startY + 38, { align: 'center' });

      // Subtitle: Secure Device QR Link
      doc.setTextColor(148, 163, 184); // slate-400
      doc.setFont('Courier', 'bold');
      doc.setFontSize(8);
      doc.text('SECURE DISPATCH DATA PORT', startX + cardWidth / 2, startY + 45, { align: 'center' });

      // Details block: Phone / Email
      doc.setTextColor(226, 232, 240); // slate-200
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9.5);
      
      const phoneText = contact.phone ? `PHONE: ${contact.phone}` : 'PHONE: N/A';
      const emailText = contact.email ? `EMAIL: ${contact.email.toUpperCase()}` : 'EMAIL: N/A';
      
      doc.text(phoneText, startX + cardWidth / 2, startY + 56, { align: 'center' });
      doc.text(emailText, startX + cardWidth / 2, startY + 62, { align: 'center' });

      // Border or background for the QR Code inside the card
      const qrSize = 65;
      const qrX = startX + (cardWidth - qrSize) / 2;
      const qrY = startY + 75;

      doc.setFillColor(15, 23, 42); // slate-900 background for QR
      doc.setDrawColor(30, 41, 59); // slate-800
      doc.setLineWidth(0.5);
      doc.roundedRect(qrX - 5, qrY - 5, qrSize + 10, qrSize + 10, 4, 4, 'FD');

      // Draw QR Code Image
      doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

      // Accent Corners for the QR in PDF
      doc.setDrawColor(20, 184, 166); // Teal-500
      doc.setLineWidth(0.6);
      const padding = 3;
      const cL = 4; // corner length
      // top-left
      doc.line(qrX - padding, qrY - padding, qrX - padding + cL, qrY - padding);
      doc.line(qrX - padding, qrY - padding, qrX - padding, qrY - padding + cL);
      // top-right
      doc.line(qrX + qrSize + padding, qrY - padding, qrX + qrSize + padding - cL, qrY - padding);
      doc.line(qrX + qrSize + padding, qrY - padding, qrX + qrSize + padding, qrY - padding + cL);
      // bottom-left
      doc.line(qrX - padding, qrY + qrSize + padding, qrX - padding + cL, qrY + qrSize + padding);
      doc.line(qrX - padding, qrY + qrSize + padding, qrX - padding, qrY + qrSize + padding - cL);
      // bottom-right
      doc.line(qrX + qrSize + padding, qrY + qrSize + padding, qrX + qrSize + padding - cL, qrY + qrSize + padding);
      doc.line(qrX + qrSize + padding, qrY + qrSize + padding, qrX + qrSize + padding, qrY + qrSize + padding - cL);

      // Footer disclaimer / scanner instruction
      doc.setTextColor(148, 163, 184); // slate-400
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text('SCAN WITH SMARTPHONE CAMERA TO SAVE CONTACT', startX + cardWidth / 2, startY + 158, { align: 'center' });

      doc.setTextColor(100, 116, 139); // slate-500
      doc.setFont('Helvetica', 'oblique');
      doc.setFontSize(7);
      doc.text('This QR Card encodes safe vCard metadata compiled by Nana SOS.', startX + cardWidth / 2, startY + 165, { align: 'center' });
      doc.text('Keep this printed or digital PDF handy for emergency backup.', startX + cardWidth / 2, startY + 170, { align: 'center' });

      // Watermark
      doc.setTextColor(245, 158, 11); // Amber-500
      doc.setFont('Courier', 'bold');
      doc.setFontSize(7.5);
      doc.text('★ NANA SOS SECURE NETWORK ★', startX + cardWidth / 2, startY + 180, { align: 'center' });

      // Trigger download
      const filename = `${contact.name.replace(/\s+/g, '_')}_Emergency_Card.pdf`;
      doc.save(filename);
      addLog('success', `📄 Downloaded custom PDF Emergency Card: "${filename}"`);
    } catch (error) {
      console.error("PDF generation error: ", error);
      addLog('warning', "⚠️ Could not generate PDF. Please try again or print to PDF.");
    }
  };

  const handleDownloadMultipleQRsPDF = async (contactsToExport: Contact[], filename = 'Emergency_QR_Codes.pdf') => {
    if (contactsToExport.length === 0) {
      addLog('warning', "⚠️ No contacts selected to generate PDF.");
      return;
    }

    try {
      addLog('info', `⏳ Packaging ${contactsToExport.length} emergency contact card(s) into a multi-page PDF document...`);

      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4' // 210mm x 297mm
      });

      for (let i = 0; i < contactsToExport.length; i++) {
        const contact = contactsToExport[i];
        if (i > 0) {
          doc.addPage();
        }

        // Generate/Fetch QR Code Data URL for this contact
        let qrDataUrl = '';
        const vcardText = `BEGIN:VCARD\nVERSION:3.0\nFN:${contact.name}\nTEL:${contact.phone || ''}\nEMAIL:${contact.email || ''}\nEND:VCARD`;
        
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&color=${qrFgColor}&bgcolor=${qrBgColor}&data=${encodeURIComponent(vcardText)}`;
        
        try {
          const response = await fetch(qrUrl);
          const blob = await response.blob();
          qrDataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        } catch (fetchErr) {
          console.error("Failed to fetch QR code for " + contact.name, fetchErr);
          continue;
        }

        const cardWidth = 130;
        const cardHeight = 190;
        const startX = (210 - cardWidth) / 2;
        const startY = (297 - cardHeight) / 2;

        // Page background
        doc.setFillColor(15, 23, 42); // slate-900
        doc.rect(0, 0, 210, 297, 'F');

        // Card container background (Slate-950/Black look)
        doc.setFillColor(2, 6, 23); // slate-950
        doc.setDrawColor(245, 158, 11); // Amber-500
        doc.setLineWidth(0.8);
        
        // Draw rounded card container
        doc.roundedRect(startX, startY, cardWidth, cardHeight, 8, 8, 'FD');

        // Decorative top bar accent
        doc.setFillColor(245, 158, 11); // Amber-500
        doc.rect(startX + 10, startY + 12, cardWidth - 20, 2, 'F');

        // Badge: EMERGENCY RESPONDER INFO
        doc.setFillColor(30, 41, 59); // slate-800
        doc.roundedRect(startX + (cardWidth - 56) / 2, startY + 18, 56, 8, 2, 2, 'F');
        
        doc.setTextColor(245, 158, 11); // Amber-500
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8);
        doc.text('EMERGENCY RESPONDER INFO', startX + cardWidth / 2, startY + 23, { align: 'center' });

        // Title: Contact Name
        doc.setTextColor(255, 255, 255); // White
        doc.setFont('Helvetica', 'bold');
        
        let nameFontSize = 18;
        if (contact.name.length > 20) nameFontSize = 14;
        if (contact.name.length > 28) nameFontSize = 11;
        doc.setFontSize(nameFontSize);
        doc.text(contact.name.toUpperCase(), startX + cardWidth / 2, startY + 38, { align: 'center' });

        // Subtitle: Secure Device QR Link
        doc.setTextColor(148, 163, 184); // slate-400
        doc.setFont('Courier', 'bold');
        doc.setFontSize(8);
        doc.text('SECURE DISPATCH DATA PORT', startX + cardWidth / 2, startY + 45, { align: 'center' });

        // Details block: Phone / Email
        doc.setTextColor(226, 232, 240); // slate-200
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(9.5);
        
        const phoneText = contact.phone ? `PHONE: ${contact.phone}` : 'PHONE: N/A';
        const emailText = contact.email ? `EMAIL: ${contact.email.toUpperCase()}` : 'EMAIL: N/A';
        
        doc.text(phoneText, startX + cardWidth / 2, startY + 56, { align: 'center' });
        doc.text(emailText, startX + cardWidth / 2, startY + 62, { align: 'center' });

        // Border or background for the QR Code inside the card
        const qrSize = 65;
        const qrX = startX + (cardWidth - qrSize) / 2;
        const qrY = startY + 75;

        doc.setFillColor(15, 23, 42); // slate-900 background for QR
        doc.setDrawColor(30, 41, 59); // slate-800
        doc.setLineWidth(0.5);
        doc.roundedRect(qrX - 5, qrY - 5, qrSize + 10, qrSize + 10, 4, 4, 'FD');

        // Draw QR Code Image
        doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

        // Accent Corners for the QR in PDF
        doc.setDrawColor(20, 184, 166); // Teal-500
        doc.setLineWidth(0.6);
        const padding = 3;
        const cL = 4; // corner length
        // top-left
        doc.line(qrX - padding, qrY - padding, qrX - padding + cL, qrY - padding);
        doc.line(qrX - padding, qrY - padding, qrX - padding, qrY - padding + cL);
        // top-right
        doc.line(qrX + qrSize + padding, qrY - padding, qrX + qrSize + padding - cL, qrY - padding);
        doc.line(qrX + qrSize + padding, qrY - padding, qrX + qrSize + padding, qrY - padding + cL);
        // bottom-left
        doc.line(qrX - padding, qrY + qrSize + padding, qrX - padding + cL, qrY + qrSize + padding);
        doc.line(qrX - padding, qrY + qrSize + padding, qrX - padding, qrY + qrSize + padding - cL);
        // bottom-right
        doc.line(qrX + qrSize + padding, qrY + qrSize + padding, qrX + qrSize + padding - cL, qrY + qrSize + padding);
        doc.line(qrX + qrSize + padding, qrY + qrSize + padding, qrX + qrSize + padding, qrY + qrSize + padding - cL);

        // Footer disclaimer / scanner instruction
        doc.setTextColor(148, 163, 184); // slate-400
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.text('SCAN WITH SMARTPHONE CAMERA TO SAVE CONTACT', startX + cardWidth / 2, startY + 158, { align: 'center' });

        doc.setTextColor(100, 116, 139); // slate-500
        doc.setFont('Helvetica', 'oblique');
        doc.setFontSize(7);
        doc.text('This QR Card encodes safe vCard metadata compiled by Nana SOS.', startX + cardWidth / 2, startY + 165, { align: 'center' });
        doc.text('Keep this printed or digital PDF handy for emergency backup.', startX + cardWidth / 2, startY + 170, { align: 'center' });

        // Watermark
        doc.setTextColor(245, 158, 11); // Amber-500
        doc.setFont('Courier', 'bold');
        doc.setFontSize(7.5);
        doc.text('★ NANA SOS SECURE NETWORK ★', startX + cardWidth / 2, startY + 180, { align: 'center' });
      }

      // Trigger download
      doc.save(filename);
      addLog('success', `📄 Downloaded ${contactsToExport.length}-page PDF document: "${filename}"`);
    } catch (error) {
      console.error("Bulk PDF generation error: ", error);
      addLog('warning', "⚠️ Could not generate multi-page PDF. Please try again.");
    }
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
  const [settings, setSettings] = useState<GeneralSettings>(DEFAULT_SETTINGS);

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
  const [folders, setFolders] = useState<FileItem[]>(INITIAL_FOLDERS);

  const [sosSenders, setSosSenders] = useState<Array<{ phone: string; name: string; deviceId: string; lastMessage: string; gps: { lat: number; lng: number } }>>([]);

  // Live Location Sharing globally available states
  const [liveShareUrl, setLiveShareUrl] = useState<string | null>(null);
  const [shareTimeLeft, setShareTimeLeft] = useState<number>(0);
  const [hasAutoSharedOnLowBattery, setHasAutoSharedOnLowBattery] = useState(false);
  const [hasNotifiedShutdown, setHasNotifiedShutdown] = useState(false);
  const [isVibrating, setIsVibrating] = useState(false);
  const [smsCredits, setSmsCredits] = useState<number>(() => {
    const saved = localStorage.getItem('nanasos_sms_credits');
    return saved ? parseInt(saved, 10) : 15;
  });
  const [isSmsPurchaseModalOpen, setIsSmsPurchaseModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('nanasos_sms_credits', String(smsCredits));
  }, [smsCredits]);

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

  useEffect(() => {
    if (!qrShareContact) {
      setGeneratedQrDataUrl(null);
      setQrError(false);
      setQrOverlayLogo(null);
      setShowQrOverlay(true);
      setQrRotation(0);
      setQrScale(100);
      setQrHistorySort('recent');
      setSelectedHistoryItem(null);
      setQrBgTransparent(false);
    }
  }, [qrShareContact]);

  useEffect(() => {
    if (qrShareContact && generatedQrDataUrl) {
      const timer = setTimeout(() => {
        handleShareQR(qrShareContact, qrFgColor, qrBgColor, qrBgTransparent, qrBgOpacity);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [qrFgColor, qrBgColor, qrBgTransparent, qrBgOpacity, qrPatternDensity]);

  useEffect(() => {
    if (qrPreviewMode === 'covert' && qrShareContact && covertCanvasRef.current) {
      const canvas = covertCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;
      
      // Clear with background color or transparent
      if (qrBgTransparent) {
        ctx.clearRect(0, 0, width, height);
      } else {
        ctx.fillStyle = `#${qrBgColor}`;
        ctx.fillRect(0, 0, width, height);
      }

      const vcardText = `BEGIN:VCARD\nVERSION:3.0\nFN:${qrShareContact.name}\nTEL:${qrShareContact.phone || ''}\nEMAIL:${qrShareContact.email || ''}\nEND:VCARD`;
      
      // We will parse the text into a simple hash/seed to make the visual pattern deterministic for this contact
      let seed = 0;
      for (let i = 0; i < vcardText.length; i++) {
        seed = (seed + vcardText.charCodeAt(i) * (i + 1)) % 100000;
      }

      // Simple seeded random helper
      const seededRandom = () => {
        const x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
      };

      // Draw structured matrix / visual noise pattern
      const size = qrPatternDensity === 1 ? 5 : qrPatternDensity === 2 ? 4 : qrPatternDensity === 3 ? 3 : 2; // size of each block, smaller size = higher density
      // Calculate dynamic thresholds based on noise strength (0 to 100)
      const saltPepperThreshold = 1.0 - (covertNoiseStrength / 100) * 0.36;
      const atmosphereThreshold = 1.0 - (covertNoiseStrength / 100) * 0.60;

      for (let x = 0; x < width; x += size) {
        for (let y = 0; y < height; y += size) {
          const rand = seededRandom();
          
          // Steganography visual layers
          const charIndex = Math.floor((x + y * width) / (size * 15)) % vcardText.length;
          const charCode = vcardText.charCodeAt(charIndex);
          const isSignal = (charCode ^ (x * y)) % 13 === 0;

          if (isSignal && rand > 0.3) {
            // High contrast FG signal
            ctx.fillStyle = `#${qrFgColor}`;
          } else if (rand > saltPepperThreshold) {
            // Standard salt and pepper noise
            ctx.fillStyle = `#${qrFgColor}85`; // semi-transparent FG
          } else if (rand > atmosphereThreshold) {
            // Subtle variant of the BG color to keep it atmospheric
            ctx.fillStyle = `#${qrFgColor}18`;
          } else {
            // Default BG
            continue;
          }
          ctx.fillRect(x, y, size, size);
        }
      }

      // Draw horizontal static noise scanning lines
      ctx.strokeStyle = `#${qrFgColor}50`;
      ctx.lineWidth = 1;
      for (let lineY = 10; lineY < height; lineY += 40) {
        ctx.beginPath();
        ctx.moveTo(10, lineY);
        ctx.lineTo(width - 10, lineY);
        ctx.stroke();
      }

      // Horizontal central laser scanline
      const scanY = 15 + Math.floor(seededRandom() * (height - 30));
      ctx.strokeStyle = `#${qrFgColor}`;
      ctx.beginPath();
      ctx.moveTo(15, scanY);
      ctx.lineTo(width - 15, scanY);
      ctx.stroke();

      // Custom encryption labels/corners in the corner index
      ctx.fillStyle = `#${qrFgColor}`;
      ctx.font = '6px monospace';
      ctx.fillText('COVERT SECURITY STASHED', 8, 12);
      ctx.fillText(`TOKEN_SIG: 0x${Math.abs(seed).toString(16).toUpperCase().substring(0, 8)}`, 8, height - 8);
    }
  }, [qrPreviewMode, qrShareContact, qrFgColor, qrBgColor, generatedQrDataUrl, covertNoiseStrength, qrPatternDensity]);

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
    return getInitialRecentAlerts();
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
    }

    contacts.forEach(contact => {
      if (isE2eeEnabled) {
        addLog('success', `📡 [Auto-Send Duress SMS - E2EE SECURED] Sent encrypted dispatch to ${contact.name} (${contact.phone}): "${finalPayload}"`);
      } else {
        addLog('success', `📡 [Auto-Send Duress SMS] Sent emergency dispatch to ${contact.name} (${contact.phone}): "${customMessage}"`);
      }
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
    <div
      className="min-h-screen flex flex-col overflow-x-hidden antialiased transition-colors duration-200"
      style={{
        backgroundColor: 'var(--bg-app)',
        color: 'var(--text-main)',
        fontFamily: 'var(--font-sans)',
      }}
    >
      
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
          <header
            className="h-16 flex items-center justify-between px-6 shadow-lg border-b shrink-0 select-none transition-colors"
            style={{
              backgroundColor: 'var(--theme-accent)',
              borderColor: 'var(--theme-card-border)',
              color: 'var(--theme-accent-text)',
            }}
          >
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 bg-gradient-to-br from-zinc-900 to-black p-1.5 mask-squircle flex items-center justify-center border border-yellow-400/30 shadow-md shrink-0">
                <img
                  src={kbtWebHeaderLogo}
                  alt="KBT Web Header Brand Logo"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain filter drop-shadow-[0_0_6px_rgba(163,230,53,0.5)]"
                />
              </div>
              <h1
                className="text-2xl font-black tracking-tighter uppercase whitespace-nowrap"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Nana_SOS
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex flex-col items-end mr-2 border-r border-current/25 pr-4 font-mono">
                <span className="text-[10px] uppercase opacity-80 font-black">Device ID</span>
                <span className="font-mono text-sm font-bold">{deviceId}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsThemeModalOpen(true)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-black/20 hover:bg-black/30 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Customize UI Theme"
              >
                <Palette className="w-4 h-4 shrink-0" />
                <span>Theme Settings</span>
              </button>
              <button
                onClick={() => {
                  addLog('info', 'Opened support info.');
                  alert(`NANA SOS CONSOLE PANEL\n\nActive Model: ${deviceMode}\nSIM Number: ${simNumber}\nBattery: ${batteryPower}%\nEmail: ${settings.userEmail}`);
                }}
                className="hover:bg-black/20 p-2 rounded-full transition-colors cursor-pointer"
                title="System Info"
              >
                <Info className="w-6 h-6" />
              </button>
              <button
                onClick={() => {
                  setCurrentScreen(ScreenType.SETTINGS);
                  addLog('info', 'Fired setup protocol screen via global action bar.');
                }}
                className="hover:bg-black/20 p-2 rounded-full transition-colors cursor-pointer"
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

              {/* 🎬 AI Video Guide Assistant Section */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-3 shadow-inner">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-amber-500 font-display">
                    <Tv className="w-4 h-4 text-amber-500 animate-[pulse_2s_infinite]" />
                    <span className="text-[10px] font-black uppercase tracking-wider">AI Video Guide</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[7.5px] font-mono text-slate-500 uppercase font-black">Sync</span>
                    <button
                      onClick={() => {
                        setAutoSyncVideoGuide(!autoSyncVideoGuide);
                        addLog('info', `🎬 [AI Guide] Screen auto-synchronization ${!autoSyncVideoGuide ? 'ENABLED' : 'DISABLED'}`);
                      }}
                      className={`w-7 h-3.5 rounded-full relative flex items-center px-0.5 transition-all cursor-pointer ${autoSyncVideoGuide ? 'bg-amber-600' : 'bg-slate-850'}`}
                      title="Toggle screen auto-sync"
                    >
                      <div className={`w-2.5 h-2.5 bg-white rounded-full shadow transition-all ${autoSyncVideoGuide ? 'translate-x-3.5' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>

                {/* YouTube Video Player IFrame Wrapper with embedded controller setup */}
                <div className="relative aspect-video w-full bg-slate-950 rounded-lg overflow-hidden border border-slate-850 group/player shadow-md">
                  <iframe
                    ref={ytPlayerRef}
                    src={`https://www.youtube.com/embed/${currentVideoId}?enablejsapi=1&origin=${window.location.origin}`}
                    className="w-full h-full absolute inset-0 border-0"
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                    title="Nana SOS AI Video Walkthrough"
                  />
                </div>

                {/* Video metadata & Controls */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[9.5px] font-black text-slate-200 truncate leading-tight font-mono block max-w-[130px]" title={VIDEO_GUIDES.find(g => g.id === currentVideoId)?.title}>
                      {VIDEO_GUIDES.find(g => g.id === currentVideoId)?.title || 'App Video Walkthrough'}
                    </span>
                    <button
                      onClick={toggleVideoGuide}
                      className={`text-[8.5px] font-black uppercase tracking-wider px-2 py-0.5 rounded flex items-center gap-1 border transition-all cursor-pointer active:scale-95 ${
                        videoIsPlaying 
                          ? 'bg-amber-500 text-slate-950 border-amber-600 animate-pulse' 
                          : 'bg-slate-900 hover:bg-slate-850 text-slate-300 border-slate-800'
                      }`}
                    >
                      {videoIsPlaying ? (
                        <>
                          <Pause className="w-2.5 h-2.5 fill-current" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-2.5 h-2.5 fill-current" />
                          <span>Play</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-[8.5px] text-slate-400 font-medium leading-normal bg-slate-900/40 p-1.5 rounded border border-slate-900">
                    {VIDEO_GUIDES.find(g => g.id === currentVideoId)?.description}
                  </p>

                  {/* Manual Select Guide dropdown */}
                  <div className="pt-1 border-t border-slate-900">
                    <label className="text-[7.5px] font-mono font-black text-slate-500 uppercase block mb-1">Manual Guide Selector</label>
                    <select
                      value={currentVideoId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setCurrentVideoId(nextId);
                        // Switch matching screen to synchronize application view!
                        const matchedGuide = VIDEO_GUIDES.find(g => g.id === nextId);
                        if (matchedGuide) {
                          setCurrentScreen(matchedGuide.screen);
                          addLog('info', `🎬 [AI Guide Selector] Manual selection: Load video & navigate to ${matchedGuide.screen}`);
                        }
                      }}
                      className="w-full bg-slate-900 border border-slate-800 text-slate-300 font-mono text-[8px] rounded px-1.5 py-1 outline-none focus:border-amber-500/50 cursor-pointer"
                    >
                      {VIDEO_GUIDES.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.title}
                        </option>
                      ))}
                    </select>
                  </div>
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
                  
                  {/* Desktop Window Title Bar (Windows / macOS) */}
                  {deviceMode === DeviceMode.WINDOWS && (
                    <div className="h-7 bg-slate-950 border-b border-slate-800 px-3 flex items-center justify-between z-50 select-none">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-gradient-to-br from-zinc-900 to-black p-0.5 mask-squircle flex items-center justify-center border border-yellow-400/30">
                          <img
                            src={kbtDesktopIcon}
                            alt="KBT Desktop App Icon"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 tracking-wide">
                          Nana SOS — Desktop Console
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" />
                      </div>
                    </div>
                  )}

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
                
                {/* Mobile App Bar & Language Selector Header Block on Device Screen */}
                <div className="bg-slate-950 px-4 py-1.5 flex items-center justify-between border-b border-slate-850">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-gradient-to-br from-zinc-900 to-black p-0.5 mask-squircle flex items-center justify-center border border-yellow-400/30 shrink-0">
                      <img
                        src={kbtMobileLogo}
                        alt="KBT Mobile App Brand Logo"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain filter drop-shadow-[0_0_4px_rgba(163,230,53,0.5)]"
                      />
                    </div>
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
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-slate-900 border border-slate-850 px-1.5 py-0.5 rounded">Nana SOS</span>
                </div>

                {/* AI Generated Walkthrough Header Link/Controller inside the device interface */}
                <div className="bg-slate-900 border-b border-slate-850 px-4 py-2 flex items-center justify-between shrink-0 select-none">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="relative flex h-2 w-2">
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${videoIsPlaying ? 'bg-red-500' : 'bg-amber-500'}`}></span>
                      <span className={`relative inline-flex rounded-full h-2 w-2 ${videoIsPlaying ? 'bg-red-500' : 'bg-amber-500'}`}></span>
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[7px] font-mono text-slate-500 uppercase leading-none tracking-widest font-black">AI GUIDE</span>
                      <span className="text-[9.5px] font-black text-amber-500 truncate leading-tight font-mono">
                        {VIDEO_GUIDES.find(g => g.id === currentVideoId)?.title || 'Guide Walkthrough'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={toggleVideoGuide}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded border text-[8px] font-black uppercase tracking-wider transition-all cursor-pointer select-none active:scale-95 ${
                      videoIsPlaying
                        ? 'bg-amber-500 text-slate-950 border-amber-600 animate-pulse'
                        : 'bg-slate-950 hover:bg-slate-850 border-slate-800 text-amber-500'
                    }`}
                  >
                    {videoIsPlaying ? (
                      <>
                        <Pause className="w-2.5 h-2.5 fill-current" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-2.5 h-2.5 fill-current" />
                        <span>Play Video</span>
                      </>
                    )}
                  </button>
                </div>

                {/* EMULATOR SCREEN INNER CONTENT */}
                <div className="flex-1 overflow-y-auto min-h-0">
                  
                  {currentScreen === ScreenType.HOME && (
                    <div className="flex flex-col h-full bg-theme-panel text-theme-text p-4 relative">
                      
                      {/* Topic Header bar */}
                      <div className="flex justify-between items-center bg-theme-card px-4 py-3 rounded-xl border border-theme-border shadow-md mb-4 shrink-0">
                        <h1 className="text-xs font-black uppercase text-amber-500 tracking-widest">{t('homeTopic')}</h1>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setIsUserGuideOpen(true);
                              addLog('info', 'Opened home guide: Multi-lingual Interactive visual guide.');
                            }}
                            className="bg-theme-panel p-1 rounded-md text-theme-muted hover:text-theme-text border border-theme-border"
                            title="Documentation Guide"
                          >
                            <HelpIcon className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setCurrentScreen(ScreenType.YOUTUBE_GUIDE);
                              addLog('info', 'Opened Interactive YouTube Video Guide Production & Simulator Studio.');
                            }}
                            className="bg-theme-panel p-1 rounded-md text-red-500 hover:text-red-400 border border-theme-border flex items-center justify-center gap-1.5"
                            title="Interactive Video Guide & YouTube Simulator Studio"
                          >
                            <Youtube className="w-3.5 h-3.5 text-red-500" />
                          </button>
                          <button
                            onClick={() => setCurrentScreen(ScreenType.SETTINGS)}
                            className="bg-theme-panel p-1 rounded-md text-theme-muted hover:text-theme-text border border-theme-border"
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
                          : 'bg-theme-card/60 border-theme-border'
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

                      {/* Failsafe Non-Expiring SMS Credits Widget Banner */}
                      <div className={`p-3 mx-1 mt-1 rounded-xl border text-left space-y-2.5 transition-all relative ${
                        smsCredits <= 3 
                          ? 'bg-rose-950/20 border-rose-500/35 animate-pulse' 
                          : 'bg-slate-950/80 border-slate-800'
                      }`}>
                        <div className="flex justify-between items-start">
                          <div className="space-y-0.5">
                            <span className="text-[7px] font-mono font-bold tracking-widest text-teal-400 uppercase">OFFLINE TELEMETRY INSURANCE</span>
                            <h4 className="text-xs font-black text-white flex items-center gap-1.5 mt-0.5">
                              💬 SMS Dispatch Balance
                            </h4>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-black ${
                            smsCredits <= 3 
                              ? 'bg-rose-900 text-white border border-rose-600' 
                              : 'bg-teal-950 text-teal-400 border border-teal-800'
                          }`}>
                            {smsCredits} Credits
                          </span>
                        </div>

                        <p className="text-[8.5px] text-zinc-300 leading-normal">
                          WhatsApp and Email dispatches <strong>require internet data</strong>. In rural areas or when your cell bundle is depleted, they will fail. Non-expiring carrier SMS credits guarantee emergency broadcast transmission under any credit balance!
                        </p>

                        {smsCredits <= 3 && (
                          <div className="bg-red-950/50 border border-red-900/40 px-2 py-1.5 rounded flex items-center gap-1.5 text-[8.5px] text-red-300 font-medium">
                            <span className="animate-ping w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                            <span>Critical SMS Balance: Alerts may fail if bundle is empty. Recharge immediately!</span>
                          </div>
                        )}

                        <button
                          onClick={() => {
                            setIsSmsPurchaseModalOpen(true);
                            addLog('info', 'Opened Failsafe SMS Credits Top-Up Portal.');
                          }}
                          className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-extrabold text-[9px] py-2 rounded-lg transition-all uppercase tracking-wider shadow flex items-center justify-center gap-1 cursor-pointer"
                        >
                          ⚡ Purchase Non-Expiring SMS Credits
                        </button>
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
                                  onClick={() => handleDownloadMultipleQRsPDF(contacts, 'All_Emergency_QR_Cards.pdf')}
                                  className="bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800 font-extrabold text-[8.5px] py-1 px-2 rounded-lg flex items-center gap-1 uppercase select-none transition-colors active:scale-95 cursor-pointer"
                                  title="Download all registered emergency contacts' QR codes as a single multi-page PDF document."
                                >
                                  <Download className="w-3 h-3 text-emerald-500" />
                                  <span>Download All QRs</span>
                                </button>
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

                          {/* Download Selected as PDF Button below the contact grid */}
                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                if (selectedContactIds.length === 0) {
                                  addLog('warning', '⚠️ Select one or more contacts in the grid above to download their QR codes as a PDF.');
                                  return;
                                }
                                const selectedContacts = contacts.filter(c => selectedContactIds.includes(c.id));
                                handleDownloadMultipleQRsPDF(selectedContacts, 'Selected_Emergency_QR_Cards.pdf');
                              }}
                              className={`w-full py-2 px-3 rounded-lg border font-extrabold text-[9.5px] uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer select-none ${
                                selectedContactIds.length > 0
                                  ? 'bg-teal-900/90 hover:bg-teal-800 border-teal-500/60 text-teal-100 shadow-md active:scale-[0.99]'
                                  : 'bg-slate-900/80 hover:bg-slate-800 border-slate-800 text-slate-400'
                              }`}
                              title={
                                selectedContactIds.length > 0
                                  ? `Download ${selectedContactIds.length} selected contact QR code(s) as a single multi-page PDF`
                                  : 'Select contacts in the grid above to export their QR codes as a multi-page PDF'
                              }
                            >
                              <Download className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                              <span>
                                Download Selected as PDF
                                {selectedContactIds.length > 0 ? ` (${selectedContactIds.length})` : ''}
                              </span>
                            </button>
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

                                {/* Bulk QR PDF Download Action */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const selectedContacts = contacts.filter(c => selectedContactIds.includes(c.id));
                                    handleDownloadMultipleQRsPDF(selectedContacts, `Selected_Emergency_QR_Cards.pdf`);
                                    setSelectedContactIds([]);
                                  }}
                                  className="flex-1 min-w-[55px] bg-teal-950/85 hover:bg-teal-900 border border-teal-900/60 text-teal-200 hover:text-white font-extrabold text-[7.5px] py-1 px-1.5 rounded flex items-center justify-center gap-1 transition-colors cursor-pointer select-none"
                                  title="Download selected contacts' QR codes as a single multi-page PDF document."
                                >
                                  <QrCode className="w-2.5 h-2.5 text-teal-400 shrink-0" />
                                  <span>Download QRs</span>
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
                    <div className="flex flex-col h-full bg-theme-panel text-theme-text p-4 relative">
                      
                      {/* Back row */}
                      <div className="flex justify-between items-center bg-theme-card px-4 py-3 rounded-xl border border-theme-border shadow mb-4">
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

                        {/* 🌓 Interactive Theme Switcher Block */}
                        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-2.5">
                          <div className="flex flex-col">
                            <span className="text-[10px] uppercase font-black text-slate-300 flex items-center gap-1.5">
                              {resolvedTheme === 'dark' ? <Moon className="w-3.5 h-3.5 text-indigo-400" /> : <Sun className="w-3.5 h-3.5 text-amber-500 animate-spin" style={{ animationDuration: '6s' }} />}
                              Application Theme Settings
                            </span>
                            <span className="text-[8px] text-slate-500 leading-tight mt-0.5">
                              Choose between Dark, Light, or follow your System preferences. Saved to database.
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setTheme('light');
                                addLog('info', 'Theme configured: Force LIGHT Mode');
                              }}
                              className={`text-[9px] font-bold uppercase py-2 px-1 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all text-center cursor-pointer select-none ${
                                theme === 'light'
                                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow font-black'
                                  : 'bg-slate-900 text-zinc-400 border-slate-800 hover:text-white hover:border-zinc-700'
                              }`}
                            >
                              <Sun className="w-3.5 h-3.5" />
                              <span>Light</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setTheme('dark');
                                addLog('info', 'Theme configured: Force DARK Mode');
                              }}
                              className={`text-[9px] font-bold uppercase py-2 px-1 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all text-center cursor-pointer select-none ${
                                theme === 'dark'
                                  ? 'bg-indigo-600 text-white border-indigo-500 shadow font-black'
                                  : 'bg-slate-900 text-zinc-400 border-slate-800 hover:text-white hover:border-zinc-700'
                              }`}
                            >
                              <Moon className="w-3.5 h-3.5" />
                              <span>Dark</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setTheme('system');
                                addLog('info', `Theme configured: Sync with SYSTEM preferences (${resolvedTheme.toUpperCase()})`);
                              }}
                              className={`text-[9px] font-bold uppercase py-2 px-1 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all text-center cursor-pointer select-none ${
                                theme === 'system'
                                  ? 'bg-emerald-600 text-white border-emerald-500 shadow font-black'
                                  : 'bg-slate-900 text-zinc-400 border-slate-800 hover:text-white hover:border-zinc-700'
                              }`}
                            >
                              <Laptop className="w-3.5 h-3.5" />
                              <span>System</span>
                            </button>
                          </div>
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

                        {/* 🛡️ Cybersecurity & Integrity Shield Panel */}
                        <div className="border-t border-slate-800 pt-4 mt-2">
                          <SecurityShieldPanel 
                            addLog={addLog}
                            settings={settings}
                            setSettings={setSettings}
                            gps={gps}
                          />
                        </div>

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
                      smsCredits={smsCredits}
                      setSmsCredits={setSmsCredits}
                      onOpenSmsPurchase={() => setIsSmsPurchaseModalOpen(true)}
                      onChangeEmergency={(newType) => {
                        setSelectedEmergency(newType);
                        addLog('info', `Switched active emergency route console to: "${newType}"`);
                      }}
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
                      isUserInDistress={!!selectedEmergency || settings.panicMode}
                    />
                  )}

                  {currentScreen === ScreenType.YOUTUBE_GUIDE && (
                    <YoutubeSimulator
                      onClose={() => setCurrentScreen(ScreenType.HOME)}
                      lang={language}
                      addLog={addLog}
                    />
                  )}

                  {isSmsPurchaseModalOpen && (
                    <SmsPurchaseModal
                      smsCredits={smsCredits}
                      setSmsCredits={setSmsCredits}
                      onClose={() => setIsSmsPurchaseModalOpen(false)}
                      addLog={addLog}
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
                              className={`w-full bg-slate-950 border rounded-lg p-2 text-white font-mono text-[10px] focus:outline-none transition-all ${
                                contactFormPhone.length === 0
                                  ? 'border-slate-800 focus:border-teal-500'
                                  : isContactFormPhoneValid
                                  ? 'border-emerald-600 focus:border-emerald-500 text-emerald-100'
                                  : 'border-rose-600 focus:border-rose-500 text-rose-100'
                              }`}
                            />
                            {contactFormPhone.length === 0 ? (
                              <p className="text-[6px] text-zinc-400 font-mono mt-0.5">Required Format: +[CountryCode][Digits] (e.g., +14155552671)</p>
                            ) : isContactFormPhoneValid ? (
                              <p className="text-[6px] text-emerald-400 font-mono mt-0.5 flex items-center gap-1"><span>✓</span> Valid international format.</p>
                            ) : (
                              <p className="text-[6px] text-rose-400 font-mono mt-0.5 flex items-center gap-1"><span>✗</span> Invalid format. Must start with "+" and have 7-15 digits.</p>
                            )}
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
                              className={`w-full bg-slate-950 border rounded-lg p-2 text-white font-mono text-[10px] focus:outline-none transition-all ${
                                contactFormWhatsApp.trim().length === 0
                                  ? 'border-slate-800 focus:border-teal-500'
                                  : isContactFormWhatsAppValid
                                  ? 'border-emerald-600 focus:border-emerald-500 text-emerald-100'
                                  : 'border-rose-600 focus:border-rose-500 text-rose-100'
                              }`}
                            />
                            {contactFormWhatsApp.trim().length === 0 ? (
                              <p className="text-[6px] text-zinc-500 font-mono mt-0.5">Optional Format: Same international style with leading "+" if specified.</p>
                            ) : isContactFormWhatsAppValid ? (
                              <p className="text-[6px] text-emerald-400 font-mono mt-0.5 flex items-center gap-1"><span>✓</span> Valid international format.</p>
                            ) : (
                              <p className="text-[6px] text-rose-400 font-mono mt-0.5 flex items-center gap-1"><span>✗</span> Invalid format. Must start with "+" and have 7-15 digits total.</p>
                            )}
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
                    <div
                      id="contact-qr-share-modal"
                      className="absolute inset-0 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 z-55 animate-[fadeIn_0.12s_ease-out]"
                      style={{ '--qr-border-width': `${qrBorderWidthSlider}px`, '--qr-border-color': qrBorderColorCustom } as React.CSSProperties}
                    >
                      <div className="bg-slate-900 border border-amber-500/30 p-5 rounded-2xl w-full max-w-[280px] shadow-2xl relative space-y-4 text-left max-h-[95vh] overflow-y-auto scrollbar-none">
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

                          {/* QR Theme/Color Customizer */}
                          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60 space-y-3">
                            {/* Saved Palettes (Emergency-Appropriate) */}
                            <div className="bg-slate-950 p-2 rounded-xl border border-amber-500/20 space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1">
                                  <ShieldCheck className="w-3 h-3 text-amber-500 shrink-0" />
                                  <span className="text-[7.5px] font-mono text-amber-400 uppercase tracking-wider font-extrabold">Saved Palettes (Emergency-Appropriate)</span>
                                </div>
                                <span className="text-[5px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1 py-0.5 rounded font-mono font-black uppercase">High-Contrast</span>
                              </div>

                              {/* Interactive Cycling and Info Card */}
                              <div className="bg-slate-900/60 p-1.5 rounded-lg border border-slate-800/60 flex items-center justify-between gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextIdx = currentEmergencyPaletteIndex <= 0 ? EMERGENCY_PALETTES.length - 1 : currentEmergencyPaletteIndex - 1;
                                    const pal = EMERGENCY_PALETTES[nextIdx];
                                    setQrFgColor(pal.fg);
                                    setQrBgColor(pal.bg);
                                    setQrBgTransparent(false);
                                    setCurrentEmergencyPaletteIndex(nextIdx);
                                    addLog('success', `🚨 Applied emergency palette: ${pal.label}`);
                                  }}
                                  className="w-4.5 h-6 bg-slate-950 hover:bg-slate-850 rounded border border-slate-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer select-none font-bold text-[7px]"
                                  title="Previous Emergency Palette"
                                >
                                  &larr;
                                </button>

                                <div className="flex-1 text-center min-w-0">
                                  <div className="text-[7px] font-mono text-zinc-300 font-bold leading-tight truncate">
                                    {currentEmergencyPaletteIndex >= 0 ? EMERGENCY_PALETTES[currentEmergencyPaletteIndex].label : "Select or cycle emergency palette"}
                                  </div>
                                  <div className="text-[5px] font-mono text-zinc-500 leading-normal line-clamp-1">
                                    {currentEmergencyPaletteIndex >= 0 ? EMERGENCY_PALETTES[currentEmergencyPaletteIndex].desc : "Curated for high visibility & emergency scenarios"}
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextIdx = currentEmergencyPaletteIndex >= EMERGENCY_PALETTES.length - 1 ? 0 : currentEmergencyPaletteIndex + 1;
                                    const pal = EMERGENCY_PALETTES[nextIdx];
                                    setQrFgColor(pal.fg);
                                    setQrBgColor(pal.bg);
                                    setQrBgTransparent(false);
                                    setCurrentEmergencyPaletteIndex(nextIdx);
                                    addLog('success', `🚨 Applied emergency palette: ${pal.label}`);
                                  }}
                                  className="w-4.5 h-6 bg-slate-950 hover:bg-slate-850 rounded border border-slate-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer select-none font-bold text-[7px]"
                                  title="Next Emergency Palette"
                                >
                                  &rarr;
                                </button>
                              </div>

                              {/* Grid of Curated Emergency Palettes */}
                              <div className="grid grid-cols-4 gap-1">
                                {EMERGENCY_PALETTES.map((pal, idx) => {
                                  const active = qrFgColor.toLowerCase() === pal.fg.toLowerCase() && qrBgColor.toLowerCase() === pal.bg.toLowerCase();
                                  return (
                                    <button
                                      key={pal.name}
                                      type="button"
                                      onClick={() => {
                                        setQrFgColor(pal.fg);
                                        setQrBgColor(pal.bg);
                                        setQrBgTransparent(false);
                                        setCurrentEmergencyPaletteIndex(idx);
                                        addLog('success', `🚨 Applied emergency high-contrast palette: ${pal.label}`);
                                      }}
                                      className={`h-7 rounded-lg border text-[5px] font-mono font-black transition-all flex flex-col justify-center items-center relative overflow-hidden select-none cursor-pointer p-0.5 ${
                                        active 
                                          ? 'border-amber-500 scale-102 shadow-[0_0_8px_rgba(245,158,11,0.35)] text-white font-bold' 
                                          : 'border-slate-850 hover:border-slate-800 text-zinc-450 hover:text-zinc-200'
                                      }`}
                                      style={{ background: `#${pal.bg}` }}
                                      title={pal.desc}
                                    >
                                      <span style={{ color: `#${pal.fg}` }} className="text-[7.5px] leading-none font-black">■</span>
                                      <span className="scale-[0.8] mb-0.5 truncate max-w-full px-0.5" style={{ color: active ? '#ffffff' : `#${pal.fg}` }}>{pal.name}</span>
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Alert Banner explaining that custom picker is overridden */}
                              {currentEmergencyPaletteIndex >= 0 && qrFgColor.toLowerCase() === EMERGENCY_PALETTES[currentEmergencyPaletteIndex].fg.toLowerCase() && qrBgColor.toLowerCase() === EMERGENCY_PALETTES[currentEmergencyPaletteIndex].bg.toLowerCase() && (
                                <div className="text-[5.5px] font-mono text-amber-500 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded flex items-center justify-between animate-[fadeIn_0.1s_ease-out]">
                                  <span>⚡ Emergency palette active. Pickers overridden.</span>
                                  <button
                                    type="button"
                                    onClick={() => setCurrentEmergencyPaletteIndex(-1)}
                                    className="text-zinc-400 hover:text-white uppercase font-black text-[5px] cursor-pointer"
                                    title="Unlock Pickers"
                                  >
                                    Unlock
                                  </button>
                                </div>
                              )}
                            </div>

                            <div className="flex items-center justify-between pt-1 border-t border-slate-900/60">
                              <span className="text-[7.5px] font-mono text-zinc-400 uppercase tracking-wider font-extrabold">Color Palette Presets</span>
                              <span className="text-[6px] text-teal-400 font-mono">Custom Preset Panel</span>
                            </div>
                            
                            {/* Preset Theme Grid */}
                            <div className="grid grid-cols-4 gap-1">
                              {[
                                { name: 'Teal', fg: '2dd4bf', bg: '020617', label: 'Cyber Teal' },
                                { name: 'Amber', fg: 'f59e0b', bg: '020617', label: 'Amber Alert' },
                                { name: 'Crimson', fg: 'f43f5e', bg: '1a0205', label: 'Crimson SOS' },
                                { name: 'Volt', fg: 'a3e635', bg: '031705', label: 'Volt Green' },
                                { name: 'Cobalt', fg: '3b82f6', bg: '020617', label: 'Cold Cobalt' },
                                { name: 'Neon', fg: 'd946ef', bg: '13021f', label: 'Neon Purple' },
                                { name: 'Forest', fg: '10b981', bg: '021a10', label: 'Forest Glow' },
                                { name: 'Classic', fg: '000000', bg: 'ffffff', label: 'Classic Mono' },
                              ].map((theme) => {
                                const active = qrFgColor.toLowerCase() === theme.fg.toLowerCase() && qrBgColor.toLowerCase() === theme.bg.toLowerCase();
                                return (
                                  <button
                                    key={theme.name}
                                    type="button"
                                    onClick={() => {
                                      setQrFgColor(theme.fg);
                                      setQrBgColor(theme.bg);
                                      addLog('info', `🎨 Switched to theme preset: ${theme.label}`);
                                    }}
                                    className={`h-7 rounded-lg border text-[5.5px] font-mono font-black transition-all flex flex-col justify-center items-center relative overflow-hidden select-none cursor-pointer p-0.5 ${
                                      active 
                                        ? 'border-amber-500 scale-102 shadow-[0_0_8px_rgba(245,158,11,0.35)] text-white' 
                                        : 'border-slate-800 hover:border-slate-750 text-zinc-450 hover:text-zinc-200'
                                    }`}
                                    style={{ background: `#${theme.bg}` }}
                                    title={theme.label}
                                  >
                                    <span style={{ color: `#${theme.fg}` }} className="text-[7.5px] leading-tight font-black">■</span>
                                    <span className="scale-[0.8] mb-0.5" style={{ color: active ? '#ffffff' : `#${theme.fg}` }}>{theme.name}</span>
                                  </button>
                                );
                              })}
                            </div>

                            {/* Custom Color Pickers */}
                            <div className="flex items-center gap-2 pt-1.5 border-t border-slate-900">
                              <div className="flex items-center gap-1 flex-1 bg-slate-900/60 p-1 rounded-md border border-slate-800/40">
                                <input
                                  type="color"
                                  value={`#${qrFgColor}`}
                                  onChange={(e) => {
                                    const val = e.target.value.replace('#', '');
                                    setQrFgColor(val);
                                  }}
                                  className="w-4 h-3.5 bg-transparent border-0 rounded cursor-pointer shrink-0"
                                  id="qr-fg-picker"
                                  title="QR Foreground Color"
                                />
                                <label htmlFor="qr-fg-picker" className="text-[6.5px] font-mono text-zinc-400 select-none cursor-pointer">
                                  FG: <span className="text-zinc-200 font-bold uppercase">#{qrFgColor}</span>
                                </label>
                              </div>

                              <div className={`flex items-center gap-1 flex-1 p-1 rounded-md border transition-all ${
                                qrBgTransparent 
                                  ? 'bg-slate-900/20 border-slate-900/30 opacity-40 cursor-not-allowed' 
                                  : 'bg-slate-900/60 p-1 border border-slate-800/40'
                              }`}>
                                <input
                                  type="color"
                                  value={`#${qrBgColor}`}
                                  disabled={qrBgTransparent}
                                  onChange={(e) => {
                                    const val = e.target.value.replace('#', '');
                                    setQrBgColor(val);
                                  }}
                                  className={`w-4 h-3.5 bg-transparent border-0 rounded shrink-0 ${qrBgTransparent ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                                  id="qr-bg-picker"
                                  title="QR Background Color"
                                />
                                <label htmlFor="qr-bg-picker" className={`text-[6.5px] font-mono select-none ${qrBgTransparent ? 'text-zinc-600 cursor-not-allowed' : 'text-zinc-440 cursor-pointer'}`}>
                                  BG: <span className={qrBgTransparent ? 'text-zinc-550' : 'text-zinc-200 font-bold uppercase'}>{qrBgTransparent ? 'TRANS' : `#${qrBgColor}`}</span>
                                </label>
                              </div>
                            </div>

                            {/* Reset Colors Option */}
                            <div className="pt-1">
                              <button
                                type="button"
                                id="qr-reset-colors-button"
                                onClick={() => {
                                  setQrFgColor('2dd4bf');
                                  setQrBgColor('020617');
                                  setQrBgTransparent(false);
                                  setQrBgOpacity(100);
                                  addLog('info', '🎨 QR colors reset to default (Cyber Teal & Slate Black).');
                                }}
                                className="w-full h-5.5 rounded-lg border border-slate-800 bg-slate-900/40 hover:bg-slate-850 text-zinc-400 hover:text-white font-mono text-[6.5px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 active:scale-98"
                              >
                                <RefreshCw className="w-2 h-2 text-teal-400 animate-[spin_0.5s_ease-out_1]" />
                                <span>Reset Colors</span>
                              </button>
                            </div>

                            {/* Transparent Background Toggle */}
                            <div className="flex items-center justify-between pt-2 mt-1.5 border-t border-slate-900/60">
                              <div className="flex flex-col">
                                <span className="text-[7.5px] font-mono text-zinc-400 select-none uppercase font-extrabold">Transparent BG</span>
                                <span className="text-[5px] text-zinc-500 font-mono">For placement on documents</span>
                              </div>
                              <button
                                type="button"
                                id="qr-bg-transparent-toggle"
                                onClick={() => {
                                  const nextVal = !qrBgTransparent;
                                  setQrBgTransparent(nextVal);
                                  setQrBgOpacity(nextVal ? 0 : 100);
                                  addLog('info', nextVal ? '🏁 Transparent background enabled' : '🏁 Solid background color enabled');
                                }}
                                className={`w-8 h-4.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer flex items-center ${
                                  qrBgTransparent ? 'bg-teal-500 justify-end' : 'bg-slate-950 border border-slate-850 justify-start'
                                }`}
                                title="Toggle Transparent Background"
                              >
                                <div className="w-3.5 h-3.5 rounded-full bg-white shadow-md transform" />
                              </button>
                            </div>

                            {/* Save to History Toggle */}
                            <div className="flex items-center justify-between pt-2 mt-1.5 border-t border-slate-900/60">
                              <div className="flex flex-col">
                                <span className="text-[7.5px] font-mono text-zinc-400 select-none uppercase font-extrabold">Save to History</span>
                                <span className="text-[5px] text-zinc-500 font-mono">Log custom combinations for quick retrieval</span>
                              </div>
                              <button
                                type="button"
                                id="qr-save-history-toggle"
                                onClick={() => {
                                  const nextVal = !saveToThemeHistory;
                                  setSaveToThemeHistory(nextVal);
                                  addLog('info', nextVal ? '💾 Theme history logging enabled' : '💾 Theme history logging disabled');
                                }}
                                className={`w-8 h-4.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer flex items-center ${
                                  saveToThemeHistory ? 'bg-amber-500 justify-end' : 'bg-slate-950 border border-slate-850 justify-start'
                                }`}
                                title="Toggle Save to History"
                              >
                                <div className="w-3.5 h-3.5 rounded-full bg-white shadow-md transform" />
                              </button>
                            </div>

                            {/* Recent Themes Section */}
                            {recentThemes.length > 0 && (
                              <div className="space-y-1 pt-2 mt-1.5 border-t border-slate-900/60 animate-[fadeIn_0.15s_ease-out]">
                                <div className="flex items-center justify-between">
                                  <span className="text-[6.5px] font-mono text-zinc-500 uppercase tracking-wider font-extrabold">Recent Themes</span>
                                  {recentThemes.length > 3 && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setRecentThemes([]);
                                        localStorage.removeItem('recentThemes');
                                        addLog('info', '🧹 Recent themes cleared');
                                      }}
                                      className="text-[5px] text-rose-400 hover:text-rose-300 font-mono uppercase cursor-pointer"
                                    >
                                      Clear All
                                    </button>
                                  )}
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {recentThemes.map((theme, idx) => {
                                    const active = qrFgColor.toLowerCase() === theme.fg.toLowerCase() && qrBgColor.toLowerCase() === theme.bg.toLowerCase();
                                    return (
                                      <button
                                        key={`${theme.fg}-${theme.bg}-${idx}`}
                                        type="button"
                                        onClick={() => {
                                          setQrFgColor(theme.fg);
                                          setQrBgColor(theme.bg);
                                          setQrBgTransparent(false);
                                          addLog('info', `🎨 Selected recent combination: FG #${theme.fg.toUpperCase()} / BG #${theme.bg.toUpperCase()}`);
                                        }}
                                        className={`h-5 px-1.5 rounded-md border text-[5.5px] font-mono font-bold transition-all flex items-center gap-1 select-none cursor-pointer active:scale-95 ${
                                          active
                                            ? 'border-amber-500 bg-amber-500/10 text-white font-extrabold'
                                            : 'border-slate-850 hover:border-slate-800 text-zinc-450 hover:text-zinc-200'
                                        }`}
                                        style={{ background: `#${theme.bg}` }}
                                        title={`FG: #${theme.fg} / BG: #${theme.bg}`}
                                      >
                                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: `#${theme.fg}` }} />
                                        <span style={{ color: `#${theme.fg}` }}>#{theme.fg}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Logo Overlay Customizer */}
                          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[7.5px] font-mono text-zinc-400 uppercase tracking-wider font-extrabold flex items-center gap-1">
                                <span>Logo Overlay</span>
                              </span>
                              <span className="text-[6px] text-amber-500 font-mono">Custom Branding</span>
                            </div>

                            <div className="flex flex-col gap-1.5 pb-0.5">
                              {/* Selection control */}
                              <div className="flex items-center gap-1.5">
                                <label className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-755 font-mono text-[7px] font-bold text-zinc-300 hover:text-white transition-all cursor-pointer flex items-center justify-center gap-1">
                                  <Upload className="w-3 h-3 shrink-0 text-amber-500" />
                                  <span>{qrOverlayLogo ? 'Change Emblem' : 'Upload Logo'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onload = (event) => {
                                          if (event.target?.result) {
                                            setQrOverlayLogo(event.target.result as string);
                                            addLog('success', `🧩 Customized QR overlay emblem loaded: ${file.name}`);
                                          }
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                    className="hidden"
                                    id="qr-overlay-file-picker"
                                  />
                                </label>

                                {qrOverlayLogo && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setQrOverlayLogo(null);
                                      addLog('info', '🧩 Custom QR logo overlay removed.');
                                    }}
                                    className="p-1 px-1.5 bg-red-950/30 hover:bg-red-900/55 border border-red-900/40 hover:border-red-500/50 rounded-lg text-red-500 hover:text-red-400 font-mono text-[7px] font-black cursor-pointer transition-all shrink-0 flex items-center justify-center gap-0.5"
                                    title="Remove Logo Overlay"
                                  >
                                    <Trash2 className="w-3 h-3 shrink-0" />
                                  </button>
                                )}
                              </div>

                              {/* Smart quick selections (Presets) for emblem overlay */}
                              <div className="flex items-center gap-1.5 pt-1.5 border-t border-slate-900 select-none">
                                <span className="text-[5.5px] font-mono text-zinc-500 select-none uppercase shrink-0">Presets:</span>
                                <div className="flex flex-wrap items-center gap-1">
                                  {/* Contact Photo Preset */}
                                  {qrShareContact?.profilePhoto && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setQrOverlayLogo(qrShareContact.profilePhoto || null);
                                        addLog('info', `🧩 Set QR logo to ${qrShareContact.name}'s contact avatar`);
                                      }}
                                      className={`px-1.5 py-0.5 rounded border text-[5.5px] font-mono transition-all flex items-center gap-0.5 cursor-pointer ${
                                        qrOverlayLogo === qrShareContact.profilePhoto
                                          ? 'border-amber-500 bg-amber-500/10 text-amber-500'
                                          : 'border-slate-800 bg-slate-900 text-zinc-400 hover:text-zinc-200'
                                      }`}
                                    >
                                      <User className="w-2.5 h-2.5" />
                                      <span>Avatar</span>
                                    </button>
                                  )}

                                  {/* Safety Shield Preset */}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setQrOverlayLogo(SHIELD_SVG);
                                      addLog('info', '🧩 Set QR logo to Security Shield badge');
                                    }}
                                    className={`px-1.5 py-0.5 rounded border text-[5.5px] font-mono transition-all flex items-center gap-0.5 cursor-pointer ${
                                      qrOverlayLogo?.includes('stroke=%232dd4bf')
                                        ? 'border-amber-500 bg-amber-500/10 text-amber-500'
                                        : 'border-slate-800 bg-slate-900 text-zinc-400 hover:text-zinc-200'
                                    }`}
                                  >
                                    <ShieldCheck className="w-2.5 h-2.5 text-teal-400" />
                                    <span>Shield</span>
                                  </button>

                                  {/* SOS Danger Preset */}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setQrOverlayLogo(DANGER_SVG);
                                      addLog('info', '🧩 Set QR logo to SOS Alert indicator');
                                    }}
                                    className={`px-1.5 py-0.5 rounded border text-[5.5px] font-mono transition-all flex items-center gap-0.5 cursor-pointer ${
                                      qrOverlayLogo?.includes('stroke=%23f43f5e')
                                        ? 'border-amber-500 bg-amber-500/10 text-amber-500'
                                        : 'border-slate-800 bg-slate-900 text-zinc-400 hover:text-zinc-200'
                                    }`}
                                  >
                                    <AlertTriangle className="w-2.5 h-2.5 text-rose-500" />
                                    <span>SOS</span>
                                  </button>
                                </div>
                              </div>

                              {/* Toggle switch for custom emblem overlay visibility */}
                              {qrOverlayLogo && (
                                <div className="flex items-center justify-between pt-2 border-t border-slate-900 select-none">
                                  <label className="text-[6.5px] font-mono text-zinc-400 cursor-pointer select-none flex items-center gap-1.5 animate-[fadeIn_0.15s_ease-out]" htmlFor="toggle-logo-view">
                                    <span className={`w-1.5 h-1.5 rounded-full ${showQrOverlay ? 'bg-teal-400 animate-pulse' : 'bg-zinc-600'}`}></span>
                                    <span>Overlay Preview Active</span>
                                  </label>
                                  <div className="flex items-center gap-1.5">
                                    <span className={`text-[5px] font-mono font-black uppercase transition-colors tracking-wide ${showQrOverlay ? 'text-teal-400' : 'text-zinc-500'}`}>
                                      {showQrOverlay ? 'showing' : 'hidden'}
                                    </span>
                                    <button
                                      id="toggle-logo-view"
                                      type="button"
                                      role="switch"
                                      aria-checked={showQrOverlay}
                                      onClick={() => {
                                        setShowQrOverlay(prev => !prev);
                                        addLog('info', `🧩 QR code logo overlay is now ${!showQrOverlay ? 'visible' : 'hidden'} to verify scanner readability.`);
                                      }}
                                      className={`w-7 h-4 rounded-full p-0.5 transition-colors duration-200 cursor-pointer border ${
                                        showQrOverlay ? 'bg-teal-500/30 border-teal-500/40' : 'bg-slate-900 border-slate-800'
                                      }`}
                                    >
                                      <div className={`w-2.5 h-2.5 rounded-full bg-white shadow-md transform transition-transform duration-200 ${showQrOverlay ? 'translate-x-3 bg-teal-400' : 'translate-x-0'}`} />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* QR Theme History Carousel */}
                          {qrShareContact && qrHistory[qrShareContact.id] && qrHistory[qrShareContact.id].length > 0 && (() => {
                            const getThemeCategory = (fgOriginal: string, bgOriginal: string): string => {
                              const fg = fgOriginal.toLowerCase();
                              const bg = bgOriginal.toLowerCase();
                              
                              if (bg === 'ffffff' || fg === '000000' || bg === 'f8fafc' || bg === 'cbd5e1') {
                                return 'Classic Light';
                              }
                              
                              if (fg === '2dd4bf' && bg === '020617') return 'Cyber Teal';
                              if (fg === 'f59e0b' && bg === '020617') return 'Amber Glow';
                              if (fg === 'f43f5e' && bg === '1a0205') return 'Crimson Dark';
                              if (fg === 'a3e635' && bg === '031705') return 'Volt Neon';
                              if (fg === '3b82f6' && bg === '020617') return 'Cobalt Dark';
                              if (fg === 'd946ef' && bg === '13021f') return 'Neon Orchid';
                              if (fg === '10b981' && bg === '021a10') return 'Forest Moss';
                              
                              const isDarkBg = bg !== 'ffffff' && bg.substring(0, 1) !== 'f';
                              return isDarkBg ? 'Custom Dark' : 'Custom Light';
                            };

                            const sortedHistory = [...qrHistory[qrShareContact.id]].sort((a, b) => {
                              if (qrHistorySort === 'recent') {
                                return (b.timestamp || 0) - (a.timestamp || 0);
                              } else {
                                const catA = getThemeCategory(a.fg, a.bg);
                                const catB = getThemeCategory(b.fg, b.bg);
                                return catA.localeCompare(catB);
                              }
                            });

                            return (
                              <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-[7.5px] font-mono text-zinc-400 uppercase tracking-wider font-extrabold flex items-center gap-1 select-none">
                                    <History className="w-2.5 h-2.5 text-zinc-400 shrink-0" />
                                    <span>Theme History</span>
                                  </span>
                                  
                                  {/* Custom dropdown for ordering / sorting history */}
                                  <div className="flex items-center gap-1 bg-slate-900 border border-slate-850 px-1 py-0.5 rounded-md">
                                    <span className="text-[5px] font-mono text-zinc-500 select-none uppercase tracking-wider font-bold">Sort:</span>
                                    <select
                                      value={qrHistorySort}
                                      onChange={(e) => {
                                        const val = e.target.value as 'recent' | 'theme';
                                        setQrHistorySort(val);
                                        addLog('info', `🗂️ Sorted theme history by: ${val === 'recent' ? 'Recent' : 'Theme Type'}`);
                                      }}
                                      className="bg-transparent text-zinc-300 text-[6px] font-mono outline-none cursor-pointer pr-1"
                                    >
                                      <option value="recent">Recent</option>
                                      <option value="theme">Theme Type</option>
                                    </select>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none py-0.5">
                                  {sortedHistory.map((item, idx) => {
                                    const isActive = qrFgColor.toLowerCase() === item.fg.toLowerCase() && qrBgColor.toLowerCase() === item.bg.toLowerCase();
                                    const isExpanded = selectedHistoryItem && selectedHistoryItem.fg.toLowerCase() === item.fg.toLowerCase() && selectedHistoryItem.bg.toLowerCase() === item.bg.toLowerCase();
                                    const themeType = getThemeCategory(item.fg, item.bg);
                                    return (
                                      <button
                                        key={`${item.fg}_${item.bg}_${idx}`}
                                        type="button"
                                        onClick={() => {
                                          setQrFgColor(item.fg);
                                          setQrBgColor(item.bg);
                                          setGeneratedQrDataUrl(item.dataUrl);
                                          setSelectedHistoryItem(item); // Expand metadata on click
                                          addLog('info', `🎨 Restored custom theme: #${item.fg} on #${item.bg} (${themeType})`);
                                        }}
                                        className={`p-1.5 rounded-lg border shrink-0 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                                          isExpanded
                                            ? 'border-teal-500 bg-slate-900 shadow-[0_0_8px_rgba(20,184,166,0.25)] text-white scale-102 font-bold'
                                            : isActive 
                                              ? 'border-amber-500 bg-slate-900 shadow-[0_0_8px_rgba(245,158,11,0.25)] text-white scale-102 font-bold' 
                                              : 'border-slate-850 hover:border-slate-750 text-zinc-450 hover:text-zinc-200'
                                        }`}
                                        title={`Restore Theme: FG #${item.fg} / BG #${item.bg} (${themeType})`}
                                      >
                                        {/* Color preview circle */}
                                        <div className="w-5 h-5 rounded-full border border-slate-800/60 flex items-center justify-center relative overflow-hidden shrink-0" style={{ backgroundColor: `#${item.bg}` }}>
                                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: `#${item.fg}` }} />
                                        </div>
                                        <div className="flex flex-col items-center">
                                          <span className="text-[5.5px] font-mono leading-none">#{item.fg}</span>
                                          <span className="text-[4px] font-mono leading-none text-zinc-500 mt-0.5 scale-[0.9]">{themeType}</span>
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>

                                {/* Metadata details expansion panel */}
                                {selectedHistoryItem && (
                                  <div className="mt-2 bg-slate-900 border border-slate-800/80 p-2.5 rounded-lg text-left space-y-1.5 animate-[fadeIn_0.15s_ease-out]">
                                    <div className="flex items-center justify-between border-b border-slate-800/40 pb-1.5">
                                      <span className="text-[7px] font-mono text-teal-400 font-extrabold uppercase tracking-wider flex items-center gap-1">
                                        <Info className="w-2.5 h-2.5 shrink-0" />
                                        <span>Theme Metadata Details</span>
                                      </span>
                                      <button 
                                        type="button" 
                                        onClick={() => setSelectedHistoryItem(null)} 
                                        className="text-[5.5px] font-mono text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                                      >
                                        [Close]
                                      </button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-[5.5px] font-mono text-zinc-450">
                                      <div className="space-y-1">
                                        <div>
                                          <span className="text-zinc-500 uppercase font-black tracking-wider block text-[4.5px]">Generated Date</span>
                                          <span className="text-zinc-300 block font-bold text-[6px]">
                                            {(() => {
                                              try {
                                                return new Date(selectedHistoryItem.timestamp || Date.now()).toLocaleDateString(undefined, {
                                                  year: 'numeric',
                                                  month: 'short',
                                                  day: 'numeric'
                                                });
                                              } catch (e) {
                                                return 'Unknown Date';
                                              }
                                            })()}
                                          </span>
                                        </div>
                                        <div>
                                          <span className="text-zinc-500 uppercase font-black tracking-wider block text-[4.5px]">Generated Time</span>
                                          <span className="text-zinc-300 block font-bold text-[6px]">
                                            {(() => {
                                              try {
                                                return new Date(selectedHistoryItem.timestamp || Date.now()).toLocaleTimeString(undefined, {
                                                  hour: '2-digit',
                                                  minute: '2-digit',
                                                  second: '2-digit'
                                                });
                                              } catch (e) {
                                                return 'Unknown Time';
                                              }
                                            })()}
                                          </span>
                                        </div>
                                      </div>
                                      <div className="space-y-1">
                                        <div>
                                          <span className="text-zinc-500 uppercase font-black tracking-wider block text-[4.5px]">Theme Category</span>
                                          <span className="text-amber-450 block font-bold text-[6px]">
                                            {getThemeCategory(selectedHistoryItem.fg, selectedHistoryItem.bg)}
                                          </span>
                                        </div>
                                        <div>
                                          <span className="text-zinc-500 uppercase font-black tracking-wider block text-[4.5px]">Colors Hex Array</span>
                                          <span className="text-teal-400 block font-black select-all text-[6px]">
                                            FG: #{selectedHistoryItem.fg.toUpperCase()} / BG: #{selectedHistoryItem.bg.toUpperCase()}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })()}

                          {/* Preview Mode Selector */}
                          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex flex-col">
                                <span className="text-[7.5px] font-mono text-zinc-400 uppercase tracking-wider font-extrabold">Preview Mode</span>
                                <span className="text-[5px] text-zinc-500 font-mono">Steganographic cover toggle</span>
                              </div>
                              <div className="flex items-center bg-slate-900/80 rounded-lg p-0.5 border border-slate-800">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setQrPreviewMode('standard');
                                    addLog('info', '👁️ Switched QR scan preview to Standard Mode');
                                  }}
                                  className={`px-2 py-0.5 rounded-md text-[6px] font-mono font-black transition-all cursor-pointer ${
                                    qrPreviewMode === 'standard'
                                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20 shadow-[0_0_8px_rgba(245,158,11,0.15)]'
                                      : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
                                  }`}
                                >
                                  Standard
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setQrPreviewMode('covert');
                                    addLog('warning', '🕵️ Covert visual-noise steganography active.');
                                  }}
                                  className={`px-2 py-0.5 rounded-md text-[6px] font-mono font-black transition-all cursor-pointer ${
                                    qrPreviewMode === 'covert'
                                      ? 'bg-purple-500/15 text-purple-400 border border-purple-500/20 shadow-[0_0_8px_rgba(168,85,247,0.15)]'
                                      : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
                                  }`}
                                >
                                  Covert Noise
                                </button>
                              </div>
                            </div>

                            {qrPreviewMode === 'covert' && (
                              <div className="pt-2 border-t border-slate-900/40 space-y-1.5 animate-[fadeIn_0.15s_ease-out]" id="covert-noise-strength-container">
                                <div className="flex items-center justify-between text-[6.5px] font-mono">
                                  <span className="text-zinc-450 uppercase font-black">Noise Strength:</span>
                                  <span className="text-purple-400 font-black" id="covert-noise-strength-val">{covertNoiseStrength}%</span>
                                </div>
                                <input
                                  type="range"
                                  id="covert-noise-strength-slider"
                                  min="0"
                                  max="100"
                                  step="5"
                                  value={covertNoiseStrength}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    setCovertNoiseStrength(val);
                                    addLog('info', `🕵️ Covert noise strength adjusted to: ${val}%`);
                                  }}
                                  className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-purple-500"
                                />
                                <span className="text-[4.5px] text-zinc-550 block font-mono">Adjusts the density of random steganographic visual noise</span>
                              </div>
                            )}
                          </div>

                          {/* Rotation Control */}
                          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60 space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex flex-col">
                                <span className="text-[7.5px] font-mono text-zinc-400 uppercase tracking-wider font-extrabold flex items-center gap-1">
                                  <RotateCw className="w-2.5 h-2.5 text-zinc-400 shrink-0" />
                                  <span>Orientation Rotation</span>
                                </span>
                                <span className="text-[5px] text-zinc-500 font-mono">Rotate code by 90° steps</span>
                              </div>
                              <span className="text-[6.5px] text-amber-500 font-mono font-bold select-none">{qrRotation}°</span>
                            </div>
                            <div className="grid grid-cols-4 gap-1">
                              {[0, 90, 180, 270].map((deg) => (
                                <button
                                  key={deg}
                                  type="button"
                                  onClick={() => {
                                    setQrRotation(deg);
                                    addLog('info', `🔄 Rotated QR preview by ${deg} degrees`);
                                  }}
                                  className={`h-6 rounded-lg border text-[6px] font-mono font-black transition-all cursor-pointer flex items-center justify-center ${
                                    qrRotation === deg
                                      ? 'border-amber-500 bg-amber-500/15 text-amber-450 font-bold'
                                      : 'border-slate-850 bg-slate-900/60 text-zinc-400 hover:text-zinc-200'
                                  }`}
                                >
                                  {deg}°
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* QR Code Display Size Control */}
                          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60 space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex flex-col">
                                <span className="text-[7.5px] font-mono text-zinc-400 uppercase tracking-wider font-extrabold flex items-center gap-1">
                                  <Maximize2 className="w-2.5 h-2.5 text-zinc-400 shrink-0" />
                                  <span>QR Code Display Size</span>
                                </span>
                                <span className="text-[5px] text-zinc-500 font-mono">Scale preview in modal (50% to 200%)</span>
                              </div>
                              <span className="text-[6.5px] text-amber-500 font-mono font-bold select-none" id="qr-display-size-val">{qrDisplaySize}%</span>
                            </div>

                            <div className="space-y-2">
                              {/* Range Slider Control */}
                              <div className="flex items-center gap-2">
                                <span className="text-[5.5px] font-mono text-zinc-500 select-none">50%</span>
                                <input
                                  type="range"
                                  id="qr-display-size-slider"
                                  min="50"
                                  max="200"
                                  step="5"
                                  value={qrDisplaySize}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    setQrDisplaySize(val);
                                  }}
                                  className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-amber-500 border border-slate-800"
                                />
                                <span className="text-[5.5px] font-mono text-zinc-500 select-none">200%</span>
                              </div>

                              {/* Quick Preset Buttons */}
                              <div className="grid grid-cols-4 gap-1">
                                {[50, 100, 150, 200].map((preset) => (
                                  <button
                                    key={preset}
                                    type="button"
                                    onClick={() => {
                                      setQrDisplaySize(preset);
                                      addLog('info', `📏 Set QR display size to ${preset}%`);
                                    }}
                                    className={`h-5 rounded-lg border text-[5.5px] font-mono font-black transition-all cursor-pointer flex items-center justify-center ${
                                      qrDisplaySize === preset
                                        ? 'border-amber-500 bg-amber-500/15 text-amber-450 font-bold'
                                        : 'border-slate-850 bg-slate-900/60 text-zinc-400 hover:text-zinc-200'
                                    }`}
                                  >
                                    {preset}%
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Print & Export Scale Control */}
                          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60 space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex flex-col">
                                <span className="text-[7.5px] font-mono text-zinc-400 uppercase tracking-wider font-extrabold flex items-center gap-1">
                                  <Printer className="w-2.5 h-2.5 text-zinc-400 shrink-0" />
                                  <span>Print & Export Scale</span>
                                </span>
                                <span className="text-[5px] text-zinc-500 font-mono">Set size from 100% to 300%</span>
                              </div>
                              <span className="text-[6.5px] text-amber-500 font-mono font-bold select-none">{qrScale}%</span>
                            </div>

                            <div className="space-y-2">
                              {/* Range Slider Control */}
                              <div className="flex items-center gap-2">
                                <span className="text-[5.5px] font-mono text-zinc-500 select-none">100%</span>
                                <input
                                  type="range"
                                  min="100"
                                  max="300"
                                  step="10"
                                  value={qrScale}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    setQrScale(val);
                                  }}
                                  className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-amber-500 border border-slate-800"
                                />
                                <span className="text-[5.5px] font-mono text-zinc-500 select-none">300%</span>
                              </div>

                              {/* Quick Preset Buttons */}
                              <div className="grid grid-cols-4 gap-1">
                                {[100, 150, 200, 300].map((preset) => (
                                  <button
                                    key={preset}
                                    type="button"
                                    onClick={() => {
                                      setQrScale(preset);
                                      addLog('info', `📏 Set export QR scale to ${preset}%`);
                                    }}
                                    className={`h-5 rounded-lg border text-[5.5px] font-mono font-black transition-all cursor-pointer flex items-center justify-center ${
                                      qrScale === preset
                                        ? 'border-amber-500 bg-amber-500/15 text-amber-450 font-bold'
                                        : 'border-slate-850 bg-slate-900/60 text-zinc-400 hover:text-zinc-200'
                                    }`}
                                  >
                                    {preset}%
                                  </button>
                                ))}
                              </div>

                              {/* Print DPI Dropdown */}
                              <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-slate-900/40" id="qr-print-dpi-container">
                                <span className="text-[6.5px] font-mono text-zinc-500">Print DPI:</span>
                                <select
                                  id="qr-print-dpi-select"
                                  value={qrPrintDpi}
                                  onChange={(e) => {
                                    const val = e.target.value as 'standard' | 'high' | 'ultra';
                                    setQrPrintDpi(val);
                                    addLog('success', `📐 Print DPI set to: ${val === 'standard' ? 'Standard' : val === 'high' ? 'High (300DPI)' : 'Ultra (600DPI)'}`);
                                  }}
                                  className="bg-slate-950 border border-slate-850 text-amber-500 font-mono text-[7px] rounded px-1.5 py-0.5 outline-none focus:border-amber-500/50 cursor-pointer print-dpi-dropdown"
                                >
                                  <option value="standard">Standard</option>
                                  <option value="high">High (300DPI)</option>
                                  <option value="ultra">Ultra (600DPI)</option>
                                </select>
                              </div>

                              {/* Border Style Presets */}
                              <div className="flex flex-col pt-2 border-t border-slate-900/60 mt-1 gap-1.5" id="qr-border-style-presets-section">
                                <div className="flex items-center justify-between">
                                  <div className="flex flex-col">
                                    <span className="text-[7.5px] font-mono text-zinc-400 uppercase tracking-wider font-extrabold flex items-center gap-1">
                                      <span>Border Style Presets</span>
                                    </span>
                                    <span className="text-[5px] text-zinc-500 font-mono">Select Border Option to update live preview with custom CSS classes</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <span className="text-[5.5px] font-mono text-zinc-500 select-none">Enabled</span>
                                    <input
                                      type="checkbox"
                                      id="qr-print-border-checkbox"
                                      checked={qrPrintBorder}
                                      onChange={(e) => {
                                        setQrPrintBorder(e.target.checked);
                                        addLog('info', `🖼️ QR print border is now ${e.target.checked ? 'ENABLED' : 'DISABLED'}.`);
                                      }}
                                      className="w-3.5 h-3.5 bg-slate-900 border-slate-850 text-amber-500 accent-amber-500 cursor-pointer rounded flex-shrink-0"
                                    />
                                  </div>
                                </div>

                                <div className="flex items-center justify-between" id="qr-border-style-dropdown-container">
                                  <span className="text-[6.5px] font-mono text-zinc-500">Border Style:</span>
                                  <select
                                    id="qr-border-style-select"
                                    value={qrBorderPreset}
                                    onChange={(e) => {
                                      const val = e.target.value as 'none' | 'minimalist' | 'rounded' | 'shadowed' | 'dotted' | 'double' | 'grooved' | 'thin' | 'solid' | 'dashed' | 'pulsing';
                                      setQrBorderPreset(val);
                                      // Ensure border is enabled so the user instantly sees the live preview update!
                                      if (!qrPrintBorder) {
                                        setQrPrintBorder(true);
                                      }
                                      addLog('success', `🎨 Border style preset set to: ${val.charAt(0).toUpperCase() + val.slice(1)}`);
                                    }}
                                    className="bg-slate-950 border border-slate-850 text-amber-500 font-mono text-[7px] rounded px-1.5 py-0.5 outline-none focus:border-amber-500/50 cursor-pointer border-style-dropdown"
                                  >
                                    <option value="none">None</option>
                                    <option value="minimalist">Minimalist</option>
                                    <option value="rounded">Rounded</option>
                                    <option value="shadowed">Shadowed</option>
                                    <option value="dotted">Dotted</option>
                                    <option value="double">Double-Line</option>
                                    <option value="grooved">Grooved</option>
                                    <option value="thin">Thin</option>
                                    <option value="solid">Solid</option>
                                    <option value="dashed">Dashed</option>
                                    <option value="pulsing">Pulsing</option>
                                  </select>
                                </div>

                                {qrBorderPreset === 'pulsing' && (
                                  <div className="flex flex-col gap-1 mt-1 pl-1 animate-[fadeIn_0.12s_ease-out]" id="qr-pulse-intensity-slider-container">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[6.5px] font-mono text-zinc-500">Pulse Intensity:</span>
                                      <span className="text-[6px] font-mono text-amber-500 font-bold">
                                        {qrPulseIntensity}/10
                                      </span>
                                    </div>
                                    <input
                                      type="range"
                                      id="qr-pulse-intensity-slider"
                                      min="1"
                                      max="10"
                                      step="1"
                                      value={qrPulseIntensity}
                                      onChange={(e) => {
                                        const val = parseInt(e.target.value, 10);
                                        setQrPulseIntensity(val);
                                        addLog('info', `⚡ Pulse glow intensity adjusted to tier: ${val}/10`);
                                      }}
                                      className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500 border-style-dropdown-pulse-intensity"
                                    />

                                    <div className="flex items-center justify-between mt-1" id="qr-pulse-speed-slider-container">
                                      <span className="text-[6.5px] font-mono text-zinc-500">Pulse Speed:</span>
                                      <span className="text-[6px] font-mono text-amber-500 font-bold">
                                        {qrPulseSpeed.toFixed(1)}s
                                      </span>
                                    </div>
                                    <input
                                      type="range"
                                      id="qr-pulse-speed-slider"
                                      min="0.4"
                                      max="4.0"
                                      step="0.1"
                                      value={qrPulseSpeed}
                                      onChange={(e) => {
                                        const val = parseFloat(e.target.value);
                                        setQrPulseSpeed(val);
                                        addLog('info', `⚡ Pulse speed updated to: ${val.toFixed(1)}s`);
                                      }}
                                      className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500 border-style-dropdown-pulse-speed"
                                    />
                                  </div>
                                )}

                                <div className="flex items-center justify-between mt-1 pl-1" id="qr-custom-border-color-picker-container">
                                  <span className="text-[6.5px] font-mono text-zinc-500">Border Color:</span>
                                  <div className="flex items-center gap-1 bg-slate-950 border border-slate-850 rounded px-1 py-0.5 cursor-pointer">
                                    <input
                                      type="color"
                                      value={qrBorderColorCustom}
                                      onChange={(e) => {
                                        setQrBorderColorCustom(e.target.value);
                                        setQrPrintBorderColor(e.target.value);
                                        addLog('info', `🎨 QR Custom Border Color updated to: ${e.target.value.toUpperCase()}`);
                                      }}
                                      className="w-4 h-3 bg-transparent border-0 rounded cursor-pointer shrink-0"
                                      id="qr-custom-border-color"
                                      title="Custom Border Color"
                                    />
                                    <label htmlFor="qr-custom-border-color" className="text-[5.5px] font-mono text-amber-500 font-bold uppercase cursor-pointer select-none">
                                      {qrBorderColorCustom}
                                    </label>
                                  </div>
                                </div>

                                <div className="flex flex-col gap-1 mt-1 pl-1" id="qr-custom-border-width-slider-container">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[6.5px] font-mono text-zinc-500">Border Width:</span>
                                    <span className="text-[6px] font-mono text-amber-500 font-bold">{qrBorderWidthSlider}px</span>
                                  </div>
                                  <input
                                    type="range"
                                    min="1"
                                    max="12"
                                    step="0.5"
                                    value={qrBorderWidthSlider}
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value);
                                      setQrBorderWidthSlider(val);
                                      addLog('info', `📏 QR Custom Border Width updated to: ${val}px`);
                                    }}
                                    className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500 border-width-slider"
                                  />
                                </div>

                                {qrPrintBorder && (
                                  <div className="space-y-2 pl-2 animate-[fadeIn_0.1s_ease-out]">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[6.5px] font-mono text-zinc-500">Border Width:</span>
                                      <select
                                        id="qr-print-border-width-select"
                                        value={qrPrintBorderWidth}
                                        onChange={(e) => {
                                          const val = e.target.value as 'thin' | 'medium' | 'thick';
                                          setQrPrintBorderWidth(val);
                                          addLog('info', `📏 Print border width set to: ${val.toUpperCase()}`);
                                        }}
                                        className="bg-slate-950 border border-slate-850 text-amber-500 font-mono text-[7px] rounded px-1.5 py-0.5 outline-none focus:border-amber-500/50 cursor-pointer"
                                      >
                                        <option value="thin">Thin (1.5px)</option>
                                        <option value="medium">Medium (3.5px)</option>
                                        <option value="thick">Thick (6px)</option>
                                      </select>
                                    </div>

                                    {/* Border Color Picker */}
                                    <div className="flex items-center justify-between" id="qr-print-border-color-picker-container">
                                      <span className="text-[6.5px] font-mono text-zinc-500">Border Color:</span>
                                      <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-850 px-1.5 py-0.5 rounded cursor-pointer">
                                        <input
                                          type="color"
                                          value={qrPrintBorderColor}
                                          onChange={(e) => {
                                            setQrPrintBorderColor(e.target.value);
                                            addLog('info', `🎨 Print border color set to: ${e.target.value.toUpperCase()}`);
                                          }}
                                          className="w-4.5 h-3.5 bg-transparent border-0 rounded cursor-pointer shrink-0"
                                          id="qr-print-border-color-picker"
                                          title="Print Border Color"
                                        />
                                        <label htmlFor="qr-print-border-color-picker" className="text-[6.5px] font-mono text-amber-500 font-bold uppercase cursor-pointer select-none">
                                          {qrPrintBorderColor}
                                        </label>
                                      </div>
                                    </div>

                                    {/* Granular Padding & Margin Control Sliders */}
                                    <div className="space-y-2 pt-2 border-t border-slate-900/40">
                                      {/* Padding Slider */}
                                      <div className="space-y-0.5">
                                        <div className="flex items-center justify-between text-[6px] font-mono">
                                          <span className="text-zinc-500">Border Padding:</span>
                                          <span className="text-amber-500 font-bold" id="qr-padding-val">{qrPrintPadding}px</span>
                                        </div>
                                        <input
                                          type="range"
                                          id="qr-padding-slider"
                                          min="0"
                                          max="24"
                                          step="1"
                                          value={qrPrintPadding}
                                          onChange={(e) => {
                                            const val = parseInt(e.target.value, 10);
                                            setQrPrintPadding(val);
                                            addLog('info', `📏 QR padding adjusted to: ${val}px`);
                                          }}
                                          className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                        />
                                      </div>

                                      {/* Inner Padding Slider */}
                                      <div className="space-y-0.5" id="qr-inner-padding-slider-container">
                                        <div className="flex items-center justify-between text-[6px] font-mono">
                                          <span className="text-zinc-500">Inner Padding:</span>
                                          <span className="text-amber-500 font-bold" id="qr-inner-padding-val">{qrInnerPadding}px</span>
                                        </div>
                                        <input
                                          type="range"
                                          id="qr-inner-padding-slider"
                                          min="0"
                                          max="16"
                                          step="1"
                                          value={qrInnerPadding}
                                          onChange={(e) => {
                                            const val = parseInt(e.target.value, 10);
                                            setQrInnerPadding(val);
                                            addLog('info', `📏 QR inner padding adjusted to: ${val}px`);
                                          }}
                                          className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                        />
                                      </div>

                                      {/* Margin Slider */}
                                      <div className="space-y-0.5">
                                        <div className="flex items-center justify-between text-[6px] font-mono">
                                          <span className="text-zinc-500">Border Margin:</span>
                                          <span className="text-amber-500 font-bold" id="qr-margin-val">{qrPrintMargin}px</span>
                                        </div>
                                        <input
                                          type="range"
                                          id="qr-margin-slider"
                                          min="0"
                                          max="24"
                                          step="1"
                                          value={qrPrintMargin}
                                          onChange={(e) => {
                                            const val = parseInt(e.target.value, 10);
                                            setQrPrintMargin(val);
                                            addLog('info', `📏 QR margin adjusted to: ${val}px`);
                                          }}
                                          className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                        />
                                      </div>

                                      {/* QR Pattern Density Slider */}
                                      <div className="space-y-0.5" id="qr-pattern-density-slider-container">
                                        <div className="flex items-center justify-between text-[6px] font-mono">
                                          <span className="text-zinc-500">QR Pattern Density:</span>
                                          <span className="text-amber-500 font-bold animate-[fadeIn_0.15s_ease-out]" id="qr-pattern-density-val">
                                            {qrPatternDensity === 1 ? 'Low (Far / Low Res)' : 
                                             qrPatternDensity === 2 ? 'Medium (Balanced)' : 
                                             qrPatternDensity === 3 ? 'High (Standard)' : 
                                             'Ultra (Near / Fine)'}
                                          </span>
                                        </div>
                                        <input
                                          type="range"
                                          id="qr-pattern-density-slider"
                                          min="1"
                                          max="4"
                                          step="1"
                                          value={qrPatternDensity}
                                          onChange={(e) => {
                                            const val = parseInt(e.target.value, 10);
                                            setQrPatternDensity(val);
                                            addLog('info', `📏 QR pattern density adjusted to: ${val}`);
                                          }}
                                          className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                        />
                                      </div>

                                      {/* Background Opacity Slider */}
                                      <div className="space-y-0.5" id="qr-bg-opacity-slider-container">
                                        <div className="flex items-center justify-between text-[6px] font-mono">
                                          <span className="text-zinc-500">BG Opacity:</span>
                                          <span className="text-amber-500 font-bold" id="qr-bg-opacity-val">{qrBgOpacity}%</span>
                                        </div>
                                        <input
                                          type="range"
                                          id="qr-bg-opacity-slider"
                                          min="0"
                                          max="100"
                                          step="5"
                                          value={qrBgOpacity}
                                          onChange={(e) => {
                                            const val = parseInt(e.target.value, 10);
                                            setQrBgOpacity(val);
                                            if (val === 0) {
                                              setQrBgTransparent(true);
                                            } else if (qrBgTransparent) {
                                              setQrBgTransparent(false);
                                            }
                                            addLog('info', `🖼️ QR background opacity adjusted to: ${val}%`);
                                          }}
                                          className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Print All Selected Settings */}
                              <div className="flex items-center justify-between pt-2 border-t border-slate-900/60 mt-1">
                                <div className="flex flex-col">
                                  <span className="text-[7.5px] font-mono text-zinc-400 uppercase tracking-wider font-extrabold flex items-center gap-1">
                                    <span>Print All Selected</span>
                                  </span>
                                  <span className="text-[5px] text-zinc-500 font-mono">
                                    {selectedContactIds.length > 0 
                                      ? `Print batch of ${selectedContactIds.length} selected contacts` 
                                      : 'No contacts selected in list'}
                                  </span>
                                </div>
                                <input
                                  type="checkbox"
                                  id="qr-print-all-selected-checkbox"
                                  checked={qrPrintAllSelected}
                                  onChange={(e) => {
                                    setQrPrintAllSelected(e.target.checked);
                                    addLog('info', `🖨️ Batch printing for all selected contacts is now ${e.target.checked ? 'ENABLED' : 'DISABLED'}.`);
                                  }}
                                  className="w-3.5 h-3.5 bg-slate-900 border-slate-850 text-amber-500 accent-amber-500 cursor-pointer rounded flex-shrink-0"
                                />
                              </div>

                              {/* Toggle QR Overlay (Custom Emblem Visibility Control) */}
                              <div className="flex items-center justify-between pt-2 border-t border-slate-900/60 mt-1" id="qr-toggle-overlay-container">
                                <div className="flex flex-col">
                                  <span className="text-[7.5px] font-mono text-zinc-400 uppercase tracking-wider font-extrabold flex items-center gap-1">
                                    <span>Toggle QR Overlay</span>
                                  </span>
                                  <span className="text-[5px] text-zinc-500 font-mono">
                                    {showQrOverlay && qrOverlayLogo ? 'Emblem active in central focal point' : 'Hidden for maximized scan readability'}
                                  </span>
                                </div>
                                <button
                                  id="qr-toggle-overlay-btn"
                                  type="button"
                                  role="switch"
                                  aria-checked={showQrOverlay && !!qrOverlayLogo}
                                  onClick={() => {
                                    if (!qrOverlayLogo) {
                                      setQrOverlayLogo(SHIELD_SVG);
                                      setShowQrOverlay(true);
                                      addLog('success', '🧩 Safety Shield emblem applied as default overlay logo.');
                                    } else {
                                      const nextState = !showQrOverlay;
                                      setShowQrOverlay(nextState);
                                      addLog('info', `🧩 QR code logo overlay is now ${nextState ? 'visible' : 'hidden'} to verify scanner compatibility.`);
                                    }
                                  }}
                                  className={`w-7 h-4 rounded-full p-0.5 transition-colors duration-200 cursor-pointer border flex items-center ${
                                    showQrOverlay && qrOverlayLogo ? 'bg-teal-500/30 border-teal-500/40 justify-end' : 'bg-slate-900 border-slate-800 justify-start'
                                  }`}
                                  title="Click to toggle the center emblem layout on/off on export and preview"
                                >
                                  <div className={`w-2.5 h-2.5 rounded-full bg-white shadow-md transform transition-all duration-200 ${showQrOverlay && qrOverlayLogo ? 'bg-teal-400' : 'bg-zinc-500'}`} />
                                </button>
                              </div>
                            </div>
                          </div>
 
                          {/* QR Code Canvas/Image container */}
                          <div
                            tabIndex={0}
                            className={`qr-container scan-effect glow-cycle pulsing-border shadow-expansion highlight-border flex flex-col items-center justify-center bg-slate-950 border border-slate-800 p-4 rounded-xl shadow-inner relative group min-h-[175px] overflow-hidden transition-transform duration-300 ease-out hover:scale-[1.03] ${
                              qrBorderPreset === 'grooved' ? 'border-preset-grooved' : ''
                            } ${
                              qrBorderPreset === 'double' ? 'border-preset-double' : ''
                            } ${
                              qrBorderPreset === 'pulsing' ? 'border-pulse-glow' : ''
                            }`}
                            style={{
                              ['--pulse-intensity' as any]: qrPulseIntensity,
                              ['--pulse-speed' as any]: `${qrPulseSpeed}s`
                            }}
                          >
                            {/* Accent corners */}
                            <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-teal-500 rounded-tl-sm"></div>
                            <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-teal-500 rounded-tr-sm"></div>
                            <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-teal-500 rounded-bl-sm"></div>
                            <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-teal-500 rounded-br-sm"></div>
 
                            {/* Floating Logo Overlay Toggle Button */}
                            <button
                              type="button"
                              id="qr-logo-visibility-toggle"
                              onClick={() => {
                                if (!qrOverlayLogo) {
                                  setQrOverlayLogo(SHIELD_SVG);
                                  setShowQrOverlay(true);
                                  addLog('success', '🧩 Safety Shield emblem applied as default overlay logo.');
                                } else {
                                  const nextState = !showQrOverlay;
                                  setShowQrOverlay(nextState);
                                  addLog('info', `🧩 QR code logo overlay is now ${nextState ? 'visible' : 'hidden'} to verify scanner compatibility.`);
                                }
                              }}
                              className={`absolute top-2 right-2 text-[5.8px] font-mono uppercase font-black px-1.5 py-0.5 rounded border flex items-center gap-1 transition-all duration-150 z-30 cursor-pointer ${
                                showQrOverlay && qrOverlayLogo
                                  ? 'bg-teal-500/10 border-teal-500/30 text-teal-400 hover:bg-teal-500/20 hover:border-teal-400 shadow-[0_0_8px_rgba(20,184,166,0.1)]'
                                  : 'bg-slate-900/90 border-slate-800 text-zinc-500 hover:text-zinc-350 hover:bg-slate-850'
                              }`}
                              title="Toggle Logo Overlay on/off for clearer scan test"
                            >
                              {showQrOverlay && qrOverlayLogo ? <Eye className="w-2.5 h-2.5 shrink-0" /> : <EyeOff className="w-2.5 h-2.5 shrink-0" />}
                              <span>Logo: {showQrOverlay && qrOverlayLogo ? "ON" : "OFF"}</span>
                            </button>

                            {qrError ? (
                              <div className="flex flex-col items-center justify-center py-4 text-center space-y-3">
                                <div className="w-12 h-12 rounded-full bg-red-950/45 border border-dashed border-red-800/60 flex items-center justify-center text-red-500">
                                  <AlertTriangle className="w-6 h-6 animate-pulse text-red-500" />
                                </div>
                                <div className="text-center space-y-2">
                                  <div className="text-[9px] font-bold text-red-400">QR Generation Failed</div>
                                  <div className="text-[6.5px] text-zinc-400 max-w-[180px] leading-normal font-medium">
                                    The secure QR vCard compiler stream was interrupted or failed.
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleShareQR(qrShareContact)}
                                    className="px-3 py-1 bg-red-900/60 hover:bg-red-850 border border-red-700/50 hover:border-red-500 rounded text-[7px] font-bold text-white uppercase tracking-wider flex items-center gap-1 mx-auto cursor-pointer transition-all"
                                  >
                                    <RefreshCw className={`w-2.5 h-2.5 ${isGeneratingQr ? 'animate-spin' : ''}`} />
                                    <span>Retry</span>
                                  </button>
                                </div>
                              </div>
                            ) : qrPreviewMode === 'covert' && qrShareContact ? (
                              <>
                                <div className="relative w-36 h-36 shrink-0 flex items-center justify-center" style={{ transform: `rotate(${qrRotation}deg) scale(${qrDisplaySize / 100})`, transformOrigin: 'center center', transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}>
                                                                  <canvas
                                    ref={covertCanvasRef}
                                    width={144}
                                    height={144}
                                    className={`w-full h-full rounded-md select-none pointer-events-auto animate-[fadeIn_0.15s_ease-out] transition-all ${getPreviewBorderClasses(qrPrintBorder, qrPrintBorderWidth, qrBorderPreset)}`}
                                    style={{
                                      padding: qrPrintBorder ? `${qrPrintPadding + qrInnerPadding}px` : `${qrInnerPadding}px`,
                                      margin: `${qrPrintMargin}px`,
                                      boxSizing: 'border-box',
                                      borderColor: qrPrintBorder ? 'var(--qr-border-color, #14b8a6)' : undefined,
                                      borderWidth: 'var(--qr-border-width, 3px)'
                                    }}
                                  />
                                  {qrOverlayLogo && showQrOverlay && (
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-slate-950 border-2 border-slate-800 flex items-center justify-center overflow-hidden shadow-lg select-none pointer-events-none p-0.5 animate-[zoomIn_0.15s_ease-out]">
                                      <img src={qrOverlayLogo} alt="QR logo emblem overlay" className="w-full h-full object-cover rounded-md" />
                                    </div>
                                  )}
                                </div>
                                
                                <span className="text-[6.5px] font-mono text-purple-400 mt-2 text-center select-none uppercase tracking-widest font-black">
                                  Covert Noise Mode Active
                                </span>

                                {qrPrintBorder && (
                                  <span className="text-[5.5px] font-mono text-amber-500 mt-1 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded uppercase tracking-wider font-extrabold animate-[fadeIn_0.1s_ease-out]">
                                    Print Border: {qrPrintBorderWidth.toUpperCase()} ({qrBorderPreset.toUpperCase()}) P:{qrPrintPadding}px IP:{qrInnerPadding}px M:{qrPrintMargin}px D:{qrPatternDensity}
                                  </span>
                                )}
                              </>
                            ) : generatedQrDataUrl ? (
                              <>
                                <div className="relative w-36 h-36 shrink-0 flex items-center justify-center" style={{ transform: `rotate(${qrRotation}deg) scale(${qrDisplaySize / 100})`, transformOrigin: 'center center', transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}>
                                  <img
                                    src={generatedQrDataUrl}
                                    alt="Contact QR Code"
                                    className={`w-full h-full rounded-md select-none pointer-events-auto animate-[fadeIn_0.15s_ease-out] transition-all ${getPreviewBorderClasses(qrPrintBorder, qrPrintBorderWidth, qrBorderPreset)}`}
                                    style={{
                                      padding: qrPrintBorder ? `${qrPrintPadding + qrInnerPadding}px` : `${qrInnerPadding}px`,
                                      margin: `${qrPrintMargin}px`,
                                      boxSizing: 'border-box',
                                      borderColor: qrPrintBorder ? 'var(--qr-border-color, #14b8a6)' : undefined,
                                      borderWidth: 'var(--qr-border-width, 3px)'
                                    }}
                                    referrerPolicy="no-referrer"
                                    onError={() => setQrError(true)}
                                  />
                                  {qrOverlayLogo && showQrOverlay && (
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-slate-950 border-2 border-slate-800 flex items-center justify-center overflow-hidden shadow-lg select-none pointer-events-none p-0.5 animate-[zoomIn_0.15s_ease-out]" style={{ backgroundColor: qrBgTransparent ? 'transparent' : `#${qrBgColor}` }}>
                                      <img src={qrOverlayLogo} alt="QR logo emblem overlay" className="w-full h-full object-cover rounded-md" />
                                    </div>
                                  )}
                                </div>
                                
                                <span className="text-[6.5px] font-mono text-zinc-400 mt-2 text-center select-none uppercase tracking-widest">
                                  Scan with smartphone camera
                                </span>

                                {qrPrintBorder && (
                                  <span className="text-[5.5px] font-mono text-amber-500 mt-1 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded uppercase tracking-wider font-extrabold animate-[fadeIn_0.1s_ease-out]">
                                    Print Border: {qrPrintBorderWidth.toUpperCase()} ({qrBorderPreset.toUpperCase()}) P:{qrPrintPadding}px IP:{qrInnerPadding}px M:{qrPrintMargin}px D:{qrPatternDensity}
                                  </span>
                                )}
                              </>
                            ) : (
                              <div className="flex flex-col items-center justify-center py-4 text-center space-y-3">
                                <div className="w-12 h-12 rounded-full bg-slate-900 border border-dashed border-slate-800/60 flex items-center justify-center text-slate-500">
                                  <QrCode className="w-6 h-6 animate-pulse text-amber-500/80" />
                                </div>
                                <div className="text-center space-y-1">
                                  <div className="text-[9px] font-bold text-slate-350">QR Code Deferred</div>
                                  <div className="text-[6.5px] text-zinc-500 max-w-[180px] leading-normal font-medium">
                                    Click the prominent <strong className="text-amber-500">"Share QR"</strong> button below to compose local vCard metadata and generate the live code scan.
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            id="qr-run-scan-test-btn"
                            onClick={() => {
                              const testVcard = `BEGIN:VCARD\nVERSION:3.0\nFN:Test Scan Participant\nTEL:+1 (555) 987-6543\nEMAIL:scanner.test@secureops.net\nEND:VCARD`;
                              const parsed = parseQRData(testVcard);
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
                                  tags: ['Scanned', 'Test']
                                };
                                setContacts(prev => [...prev, newContactItem]);
                                addLog('success', `📲 [Scan Test] Successfully simulated scan of "${parsed.name}" (${parsed.phone}). Created a new contact record!`);
                              }
                            }}
                            className="w-full bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-slate-950 font-extrabold text-[8px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer text-center transition-all flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(20,184,166,0.15)] hover:shadow-[0_0_18px_rgba(20,184,166,0.35)]"
                            title="Simulate scanning a test vCard QR code using this device's camera receiver."
                          >
                            <Zap className="w-2.5 h-2.5 text-slate-950 shrink-0 animate-pulse" />
                            <span>Run Scan Test</span>
                          </button>

                          <div className="text-[7.5px] text-zinc-400 bg-slate-950/40 p-2 rounded-lg border border-slate-850/50 leading-relaxed font-sans italic">
                            💡 This QR code encodes a secure <strong>vCard profile metadata</strong> container. Scanning this image on any iOS or Android device instantly parses the contact's name, phone, and email responder routes.
                          </div>
                        </div>

                        <div className="space-y-2 pt-2 border-t border-slate-800/60">
                          {qrError ? (
                            <button
                              type="button"
                              disabled={isGeneratingQr}
                              onClick={() => handleShareQR(qrShareContact)}
                              className="w-full bg-gradient-to-r from-red-600 to-red-500 text-white disabled:from-slate-800 disabled:to-slate-850 disabled:text-zinc-550 font-extrabold text-[9px] py-2 rounded-xl uppercase tracking-wider cursor-pointer text-center transition-all flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(239,68,68,0.25)] hover:shadow-[0_0_20px_rgba(239,68,68,0.45)]"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isGeneratingQr ? 'animate-spin' : ''}`} />
                              <span>{isGeneratingQr ? 'Generating QR...' : 'Retry Generation'}</span>
                            </button>
                          ) : (
                            /* Prominent Share QR Button */
                            <button
                              type="button"
                              disabled={isGeneratingQr}
                              onClick={() => handleShareQR(qrShareContact)}
                              className="w-full bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 hover:from-amber-500 hover:to-amber-400 disabled:from-slate-800 disabled:to-slate-850 disabled:text-zinc-500 font-extrabold text-[9px] py-2 rounded-xl uppercase tracking-wider cursor-pointer text-center transition-all flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(245,158,11,0.2)] hover:shadow-[0_0_20px_rgba(245,158,11,0.45)]"
                            >
                              <QrCode className="w-3.5 h-3.5 shrink-0" />
                              <span>{isGeneratingQr ? 'Generating QR...' : 'Share QR'}</span>
                            </button>
                          )}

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
                                  let sizeParam = '400x400';
                                  if (qrPrintDpi === 'high') {
                                    sizeParam = '1200x1200';
                                  } else if (qrPrintDpi === 'ultra') {
                                    sizeParam = '2400x2400';
                                  }

                                  let qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${sizeParam}&color=${qrFgColor}&bgcolor=${qrBgColor}&data=${encodeURIComponent(
                                    `BEGIN:VCARD\nVERSION:3.0\nFN:${qrShareContact.name}\nTEL:${qrShareContact.phone || ''}\nEMAIL:${qrShareContact.email || ''}\nEND:VCARD`
                                  )}`;
                                  
                                  if (qrBgTransparent || qrBgOpacity < 100) {
                                    const response = await fetch(qrUrl);
                                    const blob = await response.blob();
                                    const base64 = await new Promise<string>((res) => {
                                      const reader = new FileReader();
                                      reader.onloadend = () => res(reader.result as string);
                                      reader.readAsDataURL(blob);
                                    });
                                    const targetOpacity = qrBgTransparent ? 0 : qrBgOpacity;
                                    qrUrl = await makeQrTransparent(base64, qrBgColor, targetOpacity);
                                  } else if (qrPrintDpi === 'standard' && generatedQrDataUrl) {
                                    qrUrl = generatedQrDataUrl;
                                  }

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
                                  addLog('success', `💾 Downloaded QR Code image for "${qrShareContact.name}" at ${qrPrintDpi === 'standard' ? 'Standard' : qrPrintDpi === 'high' ? 'High (300DPI)' : 'Ultra (600DPI)'} resolution.`);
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

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const vcardText = `BEGIN:VCARD\nVERSION:3.0\nFN:${qrShareContact.name}\nTEL:${qrShareContact.phone || ''}\nEMAIL:${qrShareContact.email || ''}\nEND:VCARD`;
                                const vcardLink = `data:text/vcard;charset=utf-8,${encodeURIComponent(vcardText)}`;
                                navigator.clipboard.writeText(vcardLink)
                                  .then(() => {
                                    addLog('success', `📋 Copied shareable vCard link for "${qrShareContact.name}" to device clipboard.`);
                                  })
                                  .catch(() => {
                                    addLog('warning', `⚠️ Clipboard copy failed. Please retry.`);
                                  });
                              }}
                              className="flex-1 bg-slate-950 hover:bg-slate-900 text-teal-400 hover:text-white border border-slate-800 hover:border-teal-500/40 font-bold text-[8px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer text-center transition-all flex items-center justify-center gap-1"
                              title="Generate and copy a client-side vCard link to send via messaging apps without downloading files."
                            >
                              <Copy className="w-2.5 h-2.5 text-teal-400 shrink-0" />
                              <span>Copy Link</span>
                            </button>

                            <button
                              type="button"
                              onClick={async () => {
                                if (qrPrintAllSelected && selectedContactIds.length > 0) {
                                  addLog('info', `⏳ Gathering and processing ${selectedContactIds.length} contact card QR codes for bulk printing...`);
                                  try {
                                    const selectedContacts = contacts.filter(c => selectedContactIds.includes(c.id));
                                    
                                    let sizeParam = '400x400';
                                    if (qrPrintDpi === 'high') {
                                      sizeParam = '1200x1200';
                                    } else if (qrPrintDpi === 'ultra') {
                                      sizeParam = '2400x2400';
                                    }

                                    // Map and fetch transparent or normal QRs
                                    const qrDataList = await Promise.all(
                                      selectedContacts.map(async (c) => {
                                        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${sizeParam}&color=${qrFgColor}&bgcolor=${qrBgColor}&data=${encodeURIComponent(
                                          `BEGIN:VCARD\nVERSION:3.0\nFN:${c.name}\nTEL:${c.phone || ''}\nEMAIL:${c.email || ''}\nEND:VCARD`
                                        )}`;
                                        
                                        if (qrBgTransparent || qrBgOpacity < 100) {
                                          try {
                                            const response = await fetch(qrUrl);
                                            const blob = await response.blob();
                                            const base64 = await new Promise<string>((res) => {
                                              const reader = new FileReader();
                                              reader.onloadend = () => res(reader.result as string);
                                              reader.readAsDataURL(blob);
                                            });
                                            const targetOpacity = qrBgTransparent ? 0 : qrBgOpacity;
                                            const transparentData = await makeQrTransparent(base64, qrBgColor, targetOpacity);
                                            return { contact: c, qrUrl: transparentData };
                                          } catch (err) {
                                            console.error("Failed model transparent conversions: ", err);
                                            return { contact: c, qrUrl };
                                          }
                                        } else {
                                          return { contact: c, qrUrl };
                                        }
                                      })
                                    );

                                    // Create hidden iframe for printing
                                    const iframe = document.createElement('iframe');
                                    iframe.style.position = 'fixed';
                                    iframe.style.right = '0';
                                    iframe.style.bottom = '0';
                                    iframe.style.width = '0';
                                    iframe.style.height = '0';
                                    iframe.style.border = '0';
                                    document.body.appendChild(iframe);

                                    const doc = iframe.contentWindow?.document || iframe.contentDocument;
                                    if (doc) {
                                      const pagesHtml = qrDataList.map(({ contact: c, qrUrl }) => {
                                        const vName = c.name;
                                        const vPhone = c.phone || '';
                                        const vEmail = c.email || '';
                                        
                                        return `
                                          <div class="page">
                                            <div class="card">
                                              <div class="badge">EMERGENCY RESPONDER INFO</div>
                                              <div class="title">${vName}</div>
                                              <div class="subtitle">
                                                ${vPhone ? `PHONE: ${vPhone}` : 'NO PHONE'}
                                                ${vPhone && vEmail ? ' &bull; ' : ''}
                                                ${vEmail ? `EMAIL: ${vEmail}` : ''}
                                              </div>
                                              <div class="qr-container" style="position: relative;">
                                                <img class="qr-img" src="${qrUrl}" />
                                                ${qrOverlayLogo && showQrOverlay ? `
                                                <div style="
                                                  position: absolute;
                                                  top: 50%;
                                                  left: 50%;
                                                  transform: translate(-50%, -50%);
                                                  width: ${44 * (qrScale / 100)}px;
                                                  height: ${44 * (qrScale / 100)}px;
                                                  border-radius: 8px;
                                                  background: white;
                                                  border: 2px solid #cbd5e1;
                                                  display: flex;
                                                  align-items: center;
                                                  justify-content: center;
                                                  overflow: hidden;
                                                  padding: 2px;
                                                  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
                                                ">
                                                  <img src="${qrOverlayLogo}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 4.5px;" />
                                                </div>
                                                ` : ''}
                                              </div>
                                              <div class="footer">
                                                SCAN WITH SMARTPHONE CAMERA TO SAVE CONTACT
                                              </div>
                                            </div>
                                          </div>
                                        `;
                                      }).join('');

                                      doc.write(`
                                        <html>
                                          <head>
                                            <title>Print QR Codes - Batch</title>
                                            <style>
                                              @page {
                                                size: portrait;
                                                margin: 15mm;
                                              }
                                              body {
                                                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                                                background: white;
                                                color: black;
                                                margin: 0;
                                                padding: 0;
                                              }
                                              .page {
                                                display: flex;
                                                flex-direction: column;
                                                align-items: center;
                                                justify-content: center;
                                                height: 100vh;
                                                box-sizing: border-box;
                                                page-break-after: always;
                                                break-after: page;
                                              }
                                              .page:last-child {
                                                page-break-after: avoid;
                                                break-after: avoid;
                                              }
                                              .card {
                                                border: 2px solid #e1e8f0;
                                                border-radius: 20px;
                                                padding: 40px;
                                                display: inline-block;
                                                text-align: center;
                                                width: ${420 * (qrScale / 100)}px;
                                                max-width: 90%;
                                                box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
                                                background: white;
                                                margin: auto;
                                              }
                                              .badge {
                                                background-color: #f1f5f9;
                                                color: #475569;
                                                font-size: 10px;
                                                font-weight: 700;
                                                padding: 6px 12px;
                                                border-radius: 20px;
                                                display: inline-block;
                                                margin-bottom: 20px;
                                                text-transform: uppercase;
                                                letter-spacing: 1px;
                                              }
                                              .title {
                                                font-size: 26px;
                                                font-weight: 800;
                                                margin: 0 0 8px 0;
                                                color: #0f172a;
                                              }
                                              .subtitle {
                                                font-size: 13px;
                                                color: #64748b;
                                                margin: 0 0 30px 0;
                                                font-family: monospace;
                                              }
                                              .qr-container {
                                                margin: 20px auto;
                                                padding: 20px;
                                                border: 2px dashed #0ea5e9;
                                                border-radius: 16px;
                                                display: inline-block;
                                                background: #f8fafc;
                                                position: relative;
                                              }
                                              .qr-img {
                                                width: ${240 * (qrScale / 100)}px;
                                                height: ${240 * (qrScale / 100)}px;
                                                display: block;
                                                ${getPrintBorderStyles(qrPrintBorder, qrPrintBorderWidth, qrBorderPreset)}
                                              }
                                              .footer {
                                                font-size: 11px;
                                                color: #94a3b8;
                                                margin: 25px 0 0 0;
                                                text-transform: uppercase;
                                                letter-spacing: 0.15em;
                                                font-weight: 600;
                                              }
                                            </style>
                                          </head>
                                          <body>
                                            ${pagesHtml}
                                            <script>
                                              window.onload = function() {
                                                setTimeout(function() {
                                                  window.print();
                                                  setTimeout(function() {
                                                    window.parent.document.body.removeChild(window.frameElement);
                                                  }, 100);
                                                }, 500);
                                              };
                                            </script>
                                          </body>
                                        </html>
                                      `);
                                      doc.close();
                                      addLog('success', `🖨️ Opened batch print preview window for ${selectedContacts.length} emergency contacts.`);
                                    }
                                  } catch (error) {
                                    console.error("Batch print error: ", error);
                                    addLog('warning', "⚠️ Bulk printing encountered a network or render error.");
                                  }
                                } else {
                                  const qrUrl = generatedQrDataUrl || `https://api.qrserver.com/v1/create-qr-code/?size=300x300&color=${qrFgColor}&bgcolor=${qrBgColor}&data=${encodeURIComponent(
                                    `BEGIN:VCARD\nVERSION:3.0\nFN:${qrShareContact.name}\nTEL:${qrShareContact.phone || ''}\nEMAIL:${qrShareContact.email || ''}\nEND:VCARD`
                                  )}`;
                                  const vName = qrShareContact.name;
                                  const vPhone = qrShareContact.phone || '';
                                  const vEmail = qrShareContact.email || '';

                                  // Create hidden iframe for standard sandbox-compliant print dialog initiation
                                  const iframe = document.createElement('iframe');
                                  iframe.style.position = 'fixed';
                                  iframe.style.right = '0';
                                  iframe.style.bottom = '0';
                                  iframe.style.width = '0';
                                  iframe.style.height = '0';
                                  iframe.style.border = '0';
                                  document.body.appendChild(iframe);

                                  const doc = iframe.contentWindow?.document || iframe.contentDocument;
                                  if (doc) {
                                    doc.write(`
                                      <html>
                                        <head>
                                          <title>Print QR Code - ${vName}</title>
                                          <style>
                                            @page {
                                              size: portrait;
                                              margin: 15mm;
                                            }
                                            body {
                                              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                                              text-align: center;
                                              background: white;
                                              color: black;
                                              padding: 40px 10px;
                                              margin: 0;
                                            }
                                            .print-container {
                                              display: flex;
                                              flex-direction: column;
                                              align-items: center;
                                              justify-content: center;
                                              min-height: 80vh;
                                            }
                                            .card {
                                              border: 2px solid #e1e8f0;
                                              border-radius: 20px;
                                              padding: 40px;
                                              display: inline-block;
                                              max-width: ${420 * (qrScale / 100)}px;
                                              box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
                                              background: white;
                                            }
                                            .badge {
                                              background-color: #f1f5f9;
                                              color: #475569;
                                              font-size: 10px;
                                              font-weight: 700;
                                              padding: 6px 12px;
                                              border-radius: 20px;
                                              display: inline-block;
                                              margin-bottom: 20px;
                                              text-transform: uppercase;
                                              letter-spacing: 1px;
                                            }
                                            .title {
                                              font-size: 26px;
                                              font-weight: 800;
                                              margin: 0 0 8px 0;
                                              color: #0f172a;
                                            }
                                            .subtitle {
                                              font-size: 13px;
                                              color: #64748b;
                                              margin: 0 0 30px 0;
                                              font-family: monospace;
                                            }
                                            .qr-container {
                                              margin: 20px auto;
                                              padding: 20px;
                                              border: 2px dashed #0ea5e9;
                                              border-radius: 16px;
                                              display: inline-block;
                                              background: #f8fafc;
                                            }
                                            .qr-img {
                                              width: ${240 * (qrScale / 100)}px;
                                              height: ${240 * (qrScale / 100)}px;
                                              display: block;
                                              ${getPrintBorderStyles(qrPrintBorder, qrPrintBorderWidth, qrBorderPreset)}
                                            }
                                            .footer {
                                              font-size: 11px;
                                              color: #94a3b8;
                                              margin: 25px 0 0 0;
                                              text-transform: uppercase;
                                              letter-spacing: 0.15em;
                                              font-weight: 600;
                                            }
                                          </style>
                                        </head>
                                        <body>
                                          <div class="print-container">
                                            <div class="card">
                                              <div class="badge">EMERGENCY RESPONDER INFO</div>
                                              <div class="title">\${vName}</div>
                                              <div class="subtitle">
                                                \${vPhone ? \`PHONE: \${vPhone}\` : 'NO PHONE'}
                                                \${vPhone && vEmail ? ' &bull; ' : ''}
                                                \${vEmail ? \`EMAIL: \${vEmail}\` : ''}
                                              </div>
                                              <div class="qr-container" style="position: relative;">
                                                <img class="qr-img" src="\${qrUrl}" />
                                                \${qrOverlayLogo && showQrOverlay ? \`
                                                <div style="
                                                  position: absolute;
                                                  top: 50%;
                                                  left: 50%;
                                                  transform: translate(-50%, -50%);
                                                  width: \${44 * (qrScale / 100)}px;
                                                  height: \${44 * (qrScale / 100)}px;
                                                  border-radius: 8px;
                                                  background: white;
                                                  border: 2px solid #cbd5e1;
                                                  display: flex;
                                                  align-items: center;
                                                  justify-content: center;
                                                  overflow: hidden;
                                                  padding: 2px;
                                                  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
                                                ">
                                                  <img src="\${qrOverlayLogo}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 4.5px;" />
                                                </div>
                                                \` : ''}
                                              </div>
                                              <div class="footer">
                                                SCAN WITH SMARTPHONE CAMERA TO SAVE CONTACT
                                              </div>
                                            </div>
                                          </div>
                                          <script>
                                            window.onload = function() {
                                              setTimeout(function() {
                                                window.print();
                                                setTimeout(function() {
                                                  window.parent.document.body.removeChild(window.frameElement);
                                                }, 100);
                                              }, 500);
                                            };
                                          </script>
                                        </body>
                                      </html>
                                    `);
                                    doc.close();
                                    addLog('info', `🖨️ Opened native browser dialog to print QR code card for "\${vName}".`);
                                  }
                                }
                              }}
                              className={`flex-1 bg-slate-950 hover:bg-slate-900 text-teal-400 hover:text-white border border-slate-800 hover:border-teal-500/40 font-bold text-[8px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer text-center transition-all flex items-center justify-center gap-1 ${
                                qrPrintAllSelected && selectedContactIds.length === 0 ? 'opacity-40 cursor-not-allowed pointer-events-none' : ''
                              }`}
                              title={qrPrintAllSelected && selectedContactIds.length > 0 ? `Print all ${selectedContactIds.length} selected contacts as a batch layout.` : "Open a printer-ready card containing only the QR code and primary details on a single page."}
                            >
                              <Printer className="w-2.5 h-2.5 text-teal-400 shrink-0" />
                              <span>{qrPrintAllSelected && selectedContactIds.length > 0 ? 'Print Batch' : 'Print QR'}</span>
                            </button>
                          </div>

                          {/* Save as PDF Button */}
                          <button
                            type="button"
                            onClick={() => handleSaveAsPDF(qrShareContact)}
                            className="w-full bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-slate-950 font-extrabold text-[8px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer text-center transition-all flex items-center justify-center gap-1.5 shadow-md active:scale-95"
                            title="Generate and download a high-quality PDF page of the contact card containing the QR code and responder details."
                          >
                            <Download className="w-2.5 h-2.5 text-slate-950 shrink-0" />
                            <span>Save as PDF</span>
                          </button>

                          {/* Save Selected as PDF Button */}
                          {selectedContactIds.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                const selectedContacts = contacts.filter(c => selectedContactIds.includes(c.id));
                                handleDownloadMultipleQRsPDF(selectedContacts, `Selected_Emergency_QR_Cards.pdf`);
                              }}
                              className="w-full bg-slate-950 hover:bg-slate-900 text-teal-400 hover:text-white border border-teal-550/40 font-extrabold text-[8px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer text-center transition-all flex items-center justify-center gap-1.5 shadow-md active:scale-95"
                              title={`Export all ${selectedContactIds.length} selected contacts as a single multi-page PDF.`}
                            >
                              <Download className="w-2.5 h-2.5 text-teal-400 shrink-0" />
                              <span>Save Selected as PDF ({selectedContactIds.length})</span>
                            </button>
                          )}

                          {/* Share via Email Button */}
                          <button
                            type="button"
                            id="share-via-email-btn"
                            onClick={() => {
                              const dynamicDownloadLink = `${window.location.origin}/api/vcard/download?name=${encodeURIComponent(qrShareContact.name)}&phone=${encodeURIComponent(qrShareContact.phone || '')}&email=${encodeURIComponent(qrShareContact.email || '')}`;
                              
                              const subject = encodeURIComponent(`Emergency Contact Details: ${qrShareContact.name}`);
                              
                              const bodyTxt = `Hello,

Here are the emergency responder contact details for ${qrShareContact.name}:

- Name: ${qrShareContact.name}
- Phone: ${qrShareContact.phone || 'N/A'}
- Email: ${qrShareContact.email || 'N/A'}

You can import this responder record directly into your device's contacts app by clicking the secure download link below:

👉 ${dynamicDownloadLink}

Best regards,
Nana SOS Rescue Suite`;

                              const body = encodeURIComponent(bodyTxt);
                              
                              window.location.href = `mailto:?subject=${subject}&body=${body}`;
                              addLog('success', `📧 Opened mail client to share emergency contact card for "${qrShareContact.name}".`);
                            }}
                            className="w-full bg-slate-950 hover:bg-slate-900 text-teal-400 hover:text-white border border-slate-800 hover:border-teal-500/40 font-bold text-[8px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer text-center transition-all flex items-center justify-center gap-1.5"
                            title="Pre-compose an email with contact details and a direct vCard file download link."
                          >
                            <Mail className="w-2.5 h-2.5 text-teal-400 shrink-0" />
                            <span>Share via Email</span>
                          </button>

                          {/* Print All Selected Contacts in bulk */}
                          <button
                            type="button"
                            id="print-all-selected-btn"
                            disabled={isPrintingAllSelected || selectedContactIds.length === 0}
                            onClick={async () => {
                              setIsPrintingAllSelected(true);
                              addLog('info', `⏳ Gathering and processing ${selectedContactIds.length} contact card QR codes for bulk printing...`);
                              try {
                                const selectedContacts = contacts.filter(c => selectedContactIds.includes(c.id));
                                
                                // Map and fetch transparent or normal QRs
                                let sizeParam = '400x400';
                                if (qrPrintDpi === 'high') {
                                  sizeParam = '1200x1200';
                                } else if (qrPrintDpi === 'ultra') {
                                  sizeParam = '2400x2400';
                                }

                                const qrDataList = await Promise.all(
                                  selectedContacts.map(async (c) => {
                                    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${sizeParam}&color=${qrFgColor}&bgcolor=${qrBgColor}&data=${encodeURIComponent(
                                      `BEGIN:VCARD\nVERSION:3.0\nFN:${c.name}\nTEL:${c.phone || ''}\nEMAIL:${c.email || ''}\nEND:VCARD`
                                    )}`;
                                    
                                    if (qrBgTransparent) {
                                      try {
                                        const response = await fetch(qrUrl);
                                        const blob = await response.blob();
                                        const base64 = await new Promise<string>((res) => {
                                          const reader = new FileReader();
                                          reader.onloadend = () => res(reader.result as string);
                                          reader.readAsDataURL(blob);
                                        });
                                        const transparentData = await makeQrTransparent(base64, qrBgColor);
                                        return { contact: c, qrUrl: transparentData };
                                      } catch (err) {
                                        console.error("Failed model transparent conversions: ", err);
                                        return { contact: c, qrUrl };
                                      }
                                    } else {
                                      return { contact: c, qrUrl };
                                    }
                                  })
                                );

                                // Create hidden iframe for printing
                                const iframe = document.createElement('iframe');
                                iframe.style.position = 'fixed';
                                iframe.style.right = '0';
                                iframe.style.bottom = '0';
                                iframe.style.width = '0';
                                iframe.style.height = '0';
                                iframe.style.border = '0';
                                document.body.appendChild(iframe);

                                const doc = iframe.contentWindow?.document || iframe.contentDocument;
                                if (doc) {
                                  const pagesHtml = qrDataList.map(({ contact: c, qrUrl }) => {
                                    const vName = c.name;
                                    const vPhone = c.phone || '';
                                    const vEmail = c.email || '';
                                    
                                    return `
                                      <div class="page">
                                        <div class="card">
                                          <div class="badge">EMERGENCY RESPONDER INFO</div>
                                          <div class="title">${vName}</div>
                                          <div class="subtitle">
                                            ${vPhone ? `PHONE: ${vPhone}` : 'NO PHONE'}
                                            ${vPhone && vEmail ? ' &bull; ' : ''}
                                            ${vEmail ? `EMAIL: ${vEmail}` : ''}
                                          </div>
                                          <div class="qr-container">
                                            <img class="qr-img" src="${qrUrl}" />
                                            ${qrOverlayLogo && showQrOverlay ? `
                                            <div style="
                                              position: absolute;
                                              top: 50%;
                                              left: 50%;
                                              transform: translate(-50%, -50%);
                                              width: ${44 * (qrScale / 100)}px;
                                              height: ${44 * (qrScale / 100)}px;
                                              border-radius: 8px;
                                              background: white;
                                              border: 2px solid #cbd5e1;
                                              display: flex;
                                              align-items: center;
                                              justify-content: center;
                                              overflow: hidden;
                                              padding: 2px;
                                              box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
                                            ">
                                              <img src="${qrOverlayLogo}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 4.5px;" />
                                            </div>
                                            ` : ''}
                                          </div>
                                          <div class="footer">
                                            SCAN WITH SMARTPHONE CAMERA TO SAVE CONTACT
                                          </div>
                                        </div>
                                      </div>
                                    `;
                                  }).join('');

                                  doc.write(`
                                    <html>
                                      <head>
                                        <title>Print QR Codes - Batch</title>
                                        <style>
                                          @page {
                                            size: portrait;
                                            margin: 15mm;
                                          }
                                          body {
                                            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                                            background: white;
                                            color: black;
                                            margin: 0;
                                            padding: 0;
                                          }
                                          .page {
                                            display: flex;
                                            flex-direction: column;
                                            align-items: center;
                                            justify-content: center;
                                            height: 100vh;
                                            box-sizing: border-box;
                                            page-break-after: always;
                                            break-after: page;
                                          }
                                          .page:last-child {
                                            page-break-after: avoid;
                                            break-after: avoid;
                                          }
                                          .card {
                                            border: 2px solid #e1e8f0;
                                            border-radius: 20px;
                                            padding: 40px;
                                            display: inline-block;
                                            text-align: center;
                                            width: ${420 * (qrScale / 100)}px;
                                            max-width: 90%;
                                            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
                                            background: white;
                                            margin: auto;
                                          }
                                          .badge {
                                            background-color: #f1f5f9;
                                            color: #475569;
                                            font-size: 10px;
                                            font-weight: 700;
                                            padding: 6px 12px;
                                            border-radius: 20px;
                                            display: inline-block;
                                            margin-bottom: 20px;
                                            text-transform: uppercase;
                                            letter-spacing: 1px;
                                          }
                                          .title {
                                            font-size: 26px;
                                            font-weight: 800;
                                            margin: 0 0 8px 0;
                                            color: #0f172a;
                                          }
                                          .subtitle {
                                            font-size: 13px;
                                            color: #64748b;
                                            margin: 0 0 30px 0;
                                            font-family: monospace;
                                          }
                                          .qr-container {
                                            margin: 20px auto;
                                            padding: 20px;
                                            border: 2px dashed #0ea5e9;
                                            border-radius: 16px;
                                            display: inline-block;
                                            background: #f8fafc;
                                            position: relative;
                                          }
                                          .qr-img {
                                            width: ${240 * (qrScale / 100)}px;
                                            height: ${240 * (qrScale / 100)}px;
                                            display: block;
                                            ${getPrintBorderStyles(qrPrintBorder, qrPrintBorderWidth, qrBorderPreset)}
                                          }
                                          .footer {
                                            font-size: 11px;
                                            color: #94a3b8;
                                            margin: 25px 0 0 0;
                                            text-transform: uppercase;
                                            letter-spacing: 0.15em;
                                            font-weight: 600;
                                          }
                                        </style>
                                      </head>
                                      <body>
                                        ${pagesHtml}
                                        <script>
                                          window.onload = function() {
                                            setTimeout(function() {
                                              window.print();
                                              setTimeout(function() {
                                                window.parent.document.body.removeChild(window.frameElement);
                                              }, 100);
                                            }, 500);
                                          };
                                        </script>
                                      </body>
                                    </html>
                                  `);
                                  doc.close();
                                  addLog('success', `🖨️ Opened batch print preview window for ${selectedContacts.length} emergency contacts.`);
                                }
                              } catch (error) {
                                console.error("Batch print error: ", error);
                                addLog('warning', "⚠️ Bulk printing encountered a network or render error.");
                              } finally {
                                setIsPrintingAllSelected(false);
                              }
                            }}
                            className={`w-full font-bold text-[8px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
                              selectedContactIds.length > 0 
                                ? 'bg-emerald-900/40 hover:bg-emerald-950 border border-emerald-800 hover:border-emerald-500/50 text-emerald-400 hover:text-white shadow-lg' 
                                : 'bg-slate-950 text-slate-600 border border-slate-900 cursor-not-allowed opacity-50'
                            }`}
                            title={selectedContactIds.length > 0 ? "Print all selected contact QR cards as a multi-page document." : "Select contacts using list checkboxes first to use batch printing."}
                          >
                            <Printer className="w-2.5 h-2.5 shrink-0" />
                            <span>{isPrintingAllSelected ? "Printing Batch..." : `Print Batch (${selectedContactIds.length})`}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm("⚠️ DANGER ZONE: Are you sure you want to permanently delete ALL emergency contact records from your app? This action is absolutely irreversible!")) {
                                setContacts([]);
                                addLog('warning', `🔥 Permanently purged all contacts from the active emergency database.`);
                                setQrShareContact(null);
                              }
                            }}
                            className="w-full bg-red-950/40 hover:bg-red-900/60 text-red-400 hover:text-white border border-red-900/30 hover:border-red-500/40 font-bold text-[8px] py-1.5 rounded-lg uppercase tracking-wide cursor-pointer text-center transition-all flex items-center justify-center gap-1.5"
                            title="Irreversibly delete all existing emergency contact records."
                          >
                            <Trash2 className="w-2.5 h-2.5 text-red-500 shrink-0" />
                            <span>Delete All</span>
                          </button>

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

  <UserGuideModal
    isOpen={isUserGuideOpen}
    onClose={() => setIsUserGuideOpen(false)}
  />

  <ThemeSettingsModal
    isOpen={isThemeModalOpen}
    currentTheme={uiTheme}
    onSelectTheme={(themeId) => {
      setUiTheme(themeId);
      applyUITheme(themeId);
      setIsThemeModalOpen(false);
      addLog('success', `🎨 UI Theme updated to: ${themeId}`);
    }}
    onClose={() => setIsThemeModalOpen(false)}
  />

</div>
  );
}
