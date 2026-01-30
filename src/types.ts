
export enum Screen {
  DASHBOARD = 'dashboard',
  HISTORY = 'history',
  SCANNER = 'scanner',
  OB = 'ob',
  REPORTS = 'reports',
  CONFIG = 'config',
  GUARD_LOGIN = 'guard_login'
}

// Re-export or redefine to match DB
export interface LogEntry {
  id?: number;
  plateNumber: string;
  timestamp: string;
  status: 'Entry' | 'Exit';
  imageUrl?: string;
  guardName?: string;
}

export interface ReportItem {
  id: string;
  filename: string;
  status: 'OFFLINE' | 'SYNCING' | 'SYNCED';
  date: string;
  progress?: number;
}
