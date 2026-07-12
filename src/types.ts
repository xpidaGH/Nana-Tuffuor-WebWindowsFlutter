export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  whatsApp: string;
  group: string;
  quickAction?: 'location' | 'call' | 'sms' | 'none';
  profilePhoto?: string;
  lastContacted?: string;
  alertFrequency?: number;
  tags?: string[];
}

export interface PredefinedMessages {
  assault: string;
  intruder: string;
  general: string;
  medical: string;
  road: string;
  fire: string;
  redAlertAlert: string;
  redAlertOkay: string;
  redAlertSafe: string;
  anxiousTripsAlert: string;
  anxiousTripsOkay: string;
  anxiousTripsSafe: string;
  duress?: string;
}

export interface GeneralSettings {
  deviceId: string;
  receiveEmergencies: boolean;
  predefinedMessages: PredefinedMessages;
  userEmail: string;
  userWhatsApp: string;
  pictureInterval: number; // in seconds
  respondents: Contact[];
  silentSms: boolean;
  enabledGroups: string[];
  panicMode: boolean;
  limitGpsOnLowBattery: boolean;
  gpsLowBatteryInterval: number; // in seconds
  disableRadiosOnLowBattery: boolean;
  doubleTapStatusBarToSos?: boolean;
  silentGpsUpdates?: boolean;
  lockScreenTimeout?: boolean;
  autoSendSmsDuress?: boolean;
  powerSaveScheduleEnabled?: boolean;
  powerSaveScheduleStartHour?: number; // 0-23
  powerSaveScheduleEndHour?: number; // 0-23
  adaptiveDrainEnabled?: boolean;
  adaptiveDrainGpsInterval?: number;
  adaptiveDrainRadioThrottled?: boolean;
  adaptiveDrainPrediction?: string;
  adaptiveDrainTimeline?: string;
  adaptiveDrainLastCalculated?: string;
  sosStyle?: 'Pulsing Red' | 'Strobe White' | 'Silent Fade';
}

export interface FileItem {
  id: string;
  name: string;
  type: 'folder' | 'file';
  children?: FileItem[];
  path: string;
  timestamp?: string;
  size?: string;
}

export enum DeviceMode {
  ANDROID = 'ANDROID',
  WINDOWS = 'WINDOWS',
  WEB = 'WEB',
}

export enum ScreenType {
  HOME = 'HOME',
  EMERGENCY_SUB = 'EMERGENCY_SUB', // General, Medical, Road, Fire
  RED_ALERT_SUB = 'RED_ALERT_SUB', // Red Alert, Anxious Trips
  RECEIVE_EMERGENCIES = 'RECEIVE_EMERGENCIES',
  SETTINGS = 'SETTINGS',
  YOUTUBE_GUIDE = 'YOUTUBE_GUIDE',
}

export enum EmergencyType {
  ASSAULT = 'ASSAULT',
  INTRUDER = 'INTRUDER',
  GENERAL = 'GENERAL',
  MEDICAL = 'MEDICAL',
  ROAD = 'ROAD',
  FIRE = 'FIRE',
  ANXIOUS_TRIPS = 'ANXIOUS_TRIPS',
  RED_ALERT = 'RED_ALERT',
}

export interface LogEntry {
  id: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  message: string;
}

export interface RecentAlert {
  id: string;
  timestamp: string;
  type: string;
  title: string;
  outcome: string;
  phone?: string;
  sender?: string;
  gps?: { lat: number; lng: number };
}

