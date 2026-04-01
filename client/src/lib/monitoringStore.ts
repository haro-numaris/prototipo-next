import { create } from 'zustand';

interface MonitoringState {
  selectedUnidadId: string | null;
  activeSection: 'unidades' | 'eventos' | 'zonas';
  activeTab: 'telematica' | 'unidad' | 'eventos' | 'historial';
  showVehicles: boolean;
  showEvents: boolean;
  showZones: boolean;
  showEventLabels: boolean;
  showUnitLabels: boolean;
  showZoneLabels: boolean;
  showTrail: boolean;
  followUnit: boolean;
  sidebarCollapsed: boolean;

  setSelectedUnidadId: (id: string | null) => void;
  setActiveSection: (section: 'unidades' | 'eventos' | 'zonas') => void;
  setActiveTab: (tab: 'telematica' | 'unidad' | 'eventos' | 'historial') => void;
  setShowVehicles: (v: boolean) => void;
  setShowEvents: (v: boolean) => void;
  setShowZones: (v: boolean) => void;
  setShowEventLabels: (v: boolean) => void;
  setShowUnitLabels: (v: boolean) => void;
  setShowZoneLabels: (v: boolean) => void;
  setShowTrail: (v: boolean) => void;
  setFollowUnit: (v: boolean) => void;
  setSidebarCollapsed: (v: boolean) => void;
}

export const useMonitoringStore = create<MonitoringState>((set) => ({
  selectedUnidadId: null,
  activeSection: 'unidades',
  activeTab: 'telematica',
  showVehicles: true,
  showEvents: true,
  showZones: true,
  showEventLabels: true,
  showUnitLabels: true,
  showZoneLabels: true,
  showTrail: false,
  followUnit: false,
  sidebarCollapsed: false,

  setSelectedUnidadId: (id) => set({ selectedUnidadId: id }),
  setActiveSection: (section) => set({ activeSection: section }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setShowVehicles: (v) => set({ showVehicles: v }),
  setShowEvents: (v) => set({ showEvents: v }),
  setShowZones: (v) => set({ showZones: v }),
  setShowEventLabels: (v) => set({ showEventLabels: v }),
  setShowUnitLabels: (v) => set({ showUnitLabels: v }),
  setShowZoneLabels: (v) => set({ showZoneLabels: v }),
  setShowTrail: (v) => set({ showTrail: v }),
  setFollowUnit: (v) => set({ followUnit: v }),
  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
}));
