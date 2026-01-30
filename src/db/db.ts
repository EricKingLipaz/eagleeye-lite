import Dexie, { Table } from 'dexie';

export interface VehicleLog {
    id?: number;
    plateNumber: string;
    status: 'Entry' | 'Exit'; // Capitalized for display
    timestamp: string; // ISO string
    imageUrl?: string; // Base64 or Blob URL
    guardName: string;
    gateName?: string;
}

export interface OBEntry {
    id?: number;
    timestamp: string;
    category: 'Theft' | 'Disturbance' | 'Maintenance' | 'Other';
    details: string;
    linkedVehicleLogId?: number;
    guardName: string;
    gateName?: string;
}

export interface PulseCheck {
    id?: number;
    timestamp: string;
    status: 'All Clear' | 'Incident';
    missed: boolean; // True if system auto-logged it as missed
}

export interface Guard {
    id?: number;
    name: string;
    pin: string; // Required 4-digit PIN
    isActive: boolean;
}

export interface Gate {
    id?: number;
    name: string;
    isActive: boolean;
}

export interface AppSettings {
    key: string;
    value: any;
}

export class EagleEyeDB extends Dexie {
    vehicleLogs!: Table<VehicleLog, number>;
    obEntries!: Table<OBEntry, number>;
    pulseChecks!: Table<PulseCheck, number>;
    settings!: Table<AppSettings, string>;
    guards!: Table<Guard, number>;
    gates!: Table<Gate, number>;

    constructor() {
        super('EagleEyeLiteDB');
        this.version(1).stores({
            vehicleLogs: '++id, plateNumber, status, timestamp, guardName',
            obEntries: '++id, timestamp, category, guardName',
            pulseChecks: '++id, timestamp, status, missed',
            settings: 'key'
        });
        this.version(2).stores({
            vehicleLogs: '++id, plateNumber, status, timestamp, guardName',
            obEntries: '++id, timestamp, category, guardName',
            pulseChecks: '++id, timestamp, status, missed',
            settings: 'key',
            guards: '++id, name, isActive',
            gates: '++id, name, isActive'
        });
    }
}

export const db = new EagleEyeDB();

