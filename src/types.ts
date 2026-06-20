export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  whatsApp: string;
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
