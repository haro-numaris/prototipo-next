import { create } from 'zustand';

export interface DuplicateDetail {
  name: string;
  reason: string;
}

export interface MigrationRecord {
  id: string;
  name: string;
  type: 'Zonas' | 'Unidades y dispositivos';
  status: 'Terminado' | 'En proceso' | 'Cancelado' | 'En cola' | 'Finalizado' | 'Error';
  createdBy: string;
  createdAt: string;
  totalRecords: number;
  importedRecords: number;
  duplicateRecords: number;
  duplicateDetails: DuplicateDetail[];
}

interface MigrationStore {
  migrations: MigrationRecord[];
  zonesCounter: number;
  unitsCounter: number;
  addMigration: (type: MigrationRecord['type'], totalRecords: number, importedRecords: number, duplicateRecords?: number, duplicateDetails?: DuplicateDetail[]) => string;
  updateMigrationStatus: (id: string, status: MigrationRecord['status'], importedRecords?: number) => void;
  removeMigration: (id: string) => void;
  getMigration: (id: string) => MigrationRecord | undefined;
  resetMigrations: () => void;
}

const sampleMigrations: MigrationRecord[] = [
  { id: 'mig-1', name: 'Unidades-01', type: 'Unidades y dispositivos', status: 'Terminado', createdBy: 'admin@numaris.com', createdAt: '3 Febrero 2026, 09:15', totalRecords: 45, importedRecords: 45, duplicateRecords: 0, duplicateDetails: [] },
  { id: 'mig-2', name: 'Zonas-01', type: 'Zonas', status: 'Terminado', createdBy: 'admin@numaris.com', createdAt: '3 Febrero 2026, 10:30', totalRecords: 12, importedRecords: 12, duplicateRecords: 0, duplicateDetails: [] },
  { id: 'mig-3', name: 'Unidades-02', type: 'Unidades y dispositivos', status: 'En proceso', createdBy: 'operador@numaris.com', createdAt: '5 Febrero 2026, 14:20', totalRecords: 100, importedRecords: 67, duplicateRecords: 3, duplicateDetails: [{ name: 'Unidad-034', reason: 'IMEI duplicado' }, { name: 'Unidad-055', reason: 'IMEI duplicado' }, { name: 'Unidad-078', reason: 'IMEI duplicado' }] },
  { id: 'mig-4', name: 'Zonas-02', type: 'Zonas', status: 'Cancelado', createdBy: 'supervisor@numaris.com', createdAt: '6 Febrero 2026, 08:45', totalRecords: 25, importedRecords: 0, duplicateRecords: 0, duplicateDetails: [] },
  { id: 'mig-5', name: 'Unidades-03', type: 'Unidades y dispositivos', status: 'En cola', createdBy: 'admin@numaris.com', createdAt: '7 Febrero 2026, 11:00', totalRecords: 50, importedRecords: 0, duplicateRecords: 0, duplicateDetails: [] },
  { id: 'mig-6', name: 'Unidades-04', type: 'Unidades y dispositivos', status: 'Error', createdBy: 'operador@numaris.com', createdAt: '8 Febrero 2026, 15:30', totalRecords: 30, importedRecords: 12, duplicateRecords: 1, duplicateDetails: [{ name: 'Unidad-101', reason: 'Formato inválido' }] },
  { id: 'mig-7', name: 'Zonas-03', type: 'Zonas', status: 'Terminado', createdBy: 'admin@numaris.com', createdAt: '9 Febrero 2026, 09:00', totalRecords: 8, importedRecords: 8, duplicateRecords: 0, duplicateDetails: [] },
  { id: 'mig-8', name: 'Unidades-05', type: 'Unidades y dispositivos', status: 'Terminado', createdBy: 'supervisor@numaris.com', createdAt: '10 Febrero 2026, 13:15', totalRecords: 20, importedRecords: 18, duplicateRecords: 2, duplicateDetails: [{ name: 'Unidad-200', reason: 'Nombre duplicado' }, { name: 'Unidad-201', reason: 'IMEI duplicado' }] },
  { id: 'mig-9', name: 'Zonas-04', type: 'Zonas', status: 'En proceso', createdBy: 'operador@numaris.com', createdAt: '11 Febrero 2026, 10:45', totalRecords: 15, importedRecords: 9, duplicateRecords: 0, duplicateDetails: [] },
];

export const useMigrationStore = create<MigrationStore>((set, get) => ({
  migrations: sampleMigrations,
  zonesCounter: 5,
  unitsCounter: 6,

  addMigration: (type, totalRecords, importedRecords, duplicateRecords = 0, duplicateDetails = []) => {
    const id = `mig-${Date.now()}`;
    const isZones = type === 'Zonas';
    const counter = isZones ? get().zonesCounter : get().unitsCounter;
    const name = isZones ? `Zonas-${String(counter).padStart(2, '0')}` : `Unidades-${String(counter).padStart(2, '0')}`;

    const now = new Date();
    const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    const createdAt = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}, ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;

    const record: MigrationRecord = {
      id, name, type, status: 'En cola', createdBy: 'admin@numaris.com', createdAt,
      totalRecords, importedRecords, duplicateRecords, duplicateDetails,
    };

    set(state => ({
      migrations: [record, ...state.migrations],
      zonesCounter: isZones ? state.zonesCounter + 1 : state.zonesCounter,
      unitsCounter: !isZones ? state.unitsCounter + 1 : state.unitsCounter,
    }));

    return id;
  },

  updateMigrationStatus: (id, status, importedRecords) => {
    set(state => ({
      migrations: state.migrations.map(m =>
        m.id === id ? { ...m, status, ...(importedRecords !== undefined ? { importedRecords } : {}) } : m
      ),
    }));
  },

  removeMigration: (id) => {
    set(state => ({ migrations: state.migrations.filter(m => m.id !== id) }));
  },

  getMigration: (id) => {
    return get().migrations.find(m => m.id === id);
  },

  resetMigrations: () => {
    set({ migrations: sampleMigrations, zonesCounter: 5, unitsCounter: 6 });
  },
}));
