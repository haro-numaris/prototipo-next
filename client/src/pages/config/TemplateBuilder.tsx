import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { Button, Input, Typography, Collapse, Tooltip, Select, InputNumber, Divider, message, Dropdown, Modal, Radio, Badge, Drawer, Checkbox, Transfer, Table, Tag as AntTag, Popover, Switch } from 'antd';
import {
  DeleteOutlined, CopyOutlined, PlusOutlined, HolderOutlined,
  LockOutlined, SettingOutlined, ArrowLeftOutlined,
  CloseOutlined, CaretRightFilled, MoreOutlined, SearchOutlined,
  ExclamationCircleOutlined, WarningOutlined, MenuOutlined, EyeOutlined,
  EditOutlined, StopOutlined, QuestionCircleOutlined, RightOutlined,
  InfoCircleOutlined, ColumnWidthOutlined, CheckCircleOutlined
} from '@ant-design/icons';
import {
  Type, AlignLeft, Hash, Calendar, Clock, CheckSquare,
  ChevronDown, CircleDot, ListChecks, Mail, Phone, Link2,
  DollarSign, Ruler, MapPin, Percent, Navigation,
  FileText, Image as ImageIcon, ListOrdered, User, Users, Database, Paperclip, Grid2x2Plus,
  Clipboard, Truck, Package, Settings, Shield, Wrench, Tag, Bell, BarChart3,
  Fuel, Route, Building2, CreditCard, AlertTriangle, Car, Gauge, ClipboardList,
  Bus, Bike, Ship, Plane, Container, Forklift,
  Thermometer, Zap, Battery, Wifi, Signal, Radio as RadioIcon, Activity, TrendingUp,
  UserCheck, UserX, UserPlus, UserCog, HardHat, Contact,
  Map, Globe, Compass, Flag, Landmark, Home, Warehouse,
  ShieldAlert, ShieldCheck, Siren, OctagonAlert, TriangleAlert, Eye, EyeOff, Lock, Unlock,
  Box, Boxes, ScanBarcode, QrCode, ClipboardCheck, FileCheck, FilePlus, FolderOpen,
  Star, Heart, Award, Trophy, Target, Crosshair, Search,
  Droplets, Wind, Sun, CloudRain, Snowflake,
  Timer, Hourglass, Watch, AlarmClock, CalendarCheck,
  Receipt, Banknote, Coins, PiggyBank,
  Hammer, Cog, SlidersHorizontal, PenTool, Pencil,
  ArrowUpDown, ArrowLeftRight, MoveVertical, Maximize2, RotateCcw, Columns2, Square, GripVertical
} from 'lucide-react';
import {
  DndContext, closestCenter, DragEndEvent, DragStartEvent, DragOverlay,
  useSensor, useSensors, PointerSensor, DragOverEvent
} from '@dnd-kit/core';
import {
  SortableContext, verticalListSortingStrategy, useSortable,
  arrayMove
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { FieldDefinition, FieldType, SectionDefinition, FieldSettings } from '../../lib/customModulesStore';
import type { RelatedListDefinition, CustomModuleData } from '../../lib/customModulesStore';
import { useCustomModulesStore } from '../../lib/customModulesStore';

const { Text, Title } = Typography;

const MAX_FIELDS = 200;

interface IconEntry { component: React.FC<any>; label: string }
interface IconCategory { name: string; icons: Record<string, IconEntry> }

const ICON_CATEGORIES: IconCategory[] = [
  {
    name: 'Vehículos',
    icons: {
      'truck': { component: Truck, label: 'Camión' },
      'car': { component: Car, label: 'Auto' },
      'bus': { component: Bus, label: 'Autobús' },
      'bike': { component: Bike, label: 'Motocicleta' },
      'ship': { component: Ship, label: 'Embarcación' },
      'plane': { component: Plane, label: 'Avión' },
      'container': { component: Container, label: 'Contenedor' },
      'forklift': { component: Forklift, label: 'Montacargas' },
      'route': { component: Route, label: 'Ruta' },
      'navigation': { component: Navigation, label: 'Navegación' },
      'fuel': { component: Fuel, label: 'Combustible' },
      'gauge': { component: Gauge, label: 'Medidor' },
    },
  },
  {
    name: 'Telemetría',
    icons: {
      'activity': { component: Activity, label: 'Actividad' },
      'thermometer': { component: Thermometer, label: 'Temperatura' },
      'zap': { component: Zap, label: 'Energía' },
      'battery': { component: Battery, label: 'Batería' },
      'wifi': { component: Wifi, label: 'Conectividad' },
      'signal': { component: Signal, label: 'Señal' },
      'radio': { component: RadioIcon, label: 'Radio' },
      'bar-chart': { component: BarChart3, label: 'Gráfica' },
      'trending-up': { component: TrendingUp, label: 'Tendencia' },
      'circle-dot': { component: CircleDot, label: 'Punto' },
    },
  },
  {
    name: 'Usuarios',
    icons: {
      'user': { component: User, label: 'Usuario' },
      'users': { component: Users, label: 'Usuarios' },
      'user-check': { component: UserCheck, label: 'Verificado' },
      'user-x': { component: UserX, label: 'Inactivo' },
      'user-plus': { component: UserPlus, label: 'Nuevo usuario' },
      'user-cog': { component: UserCog, label: 'Config. usuario' },
      'hard-hat': { component: HardHat, label: 'Operador' },
      'contact': { component: Contact, label: 'Contacto' },
    },
  },
  {
    name: 'Zonas',
    icons: {
      'map-pin': { component: MapPin, label: 'Ubicación' },
      'map': { component: Map, label: 'Mapa' },
      'globe': { component: Globe, label: 'Global' },
      'compass': { component: Compass, label: 'Brújula' },
      'flag': { component: Flag, label: 'Bandera' },
      'landmark': { component: Landmark, label: 'Punto clave' },
      'home': { component: Home, label: 'Base' },
      'building': { component: Building2, label: 'Edificio' },
      'warehouse': { component: Warehouse, label: 'Almacén' },
    },
  },
  {
    name: 'Alertas',
    icons: {
      'alert-triangle': { component: AlertTriangle, label: 'Alerta' },
      'triangle-alert': { component: TriangleAlert, label: 'Precaución' },
      'shield-alert': { component: ShieldAlert, label: 'Alerta seguridad' },
      'octagon-alert': { component: OctagonAlert, label: 'Peligro' },
      'siren': { component: Siren, label: 'Sirena' },
      'bell': { component: Bell, label: 'Notificación' },
      'eye': { component: Eye, label: 'Visible' },
      'eye-off': { component: EyeOff, label: 'Oculto' },
    },
  },
  {
    name: 'Seguridad',
    icons: {
      'shield': { component: Shield, label: 'Escudo' },
      'shield-check': { component: ShieldCheck, label: 'Verificado' },
      'lock': { component: Lock, label: 'Bloqueado' },
      'unlock': { component: Unlock, label: 'Desbloqueado' },
      'crosshair': { component: Crosshair, label: 'Objetivo' },
      'target': { component: Target, label: 'Meta' },
    },
  },
  {
    name: 'Logística',
    icons: {
      'package': { component: Package, label: 'Paquete' },
      'box': { component: Box, label: 'Caja' },
      'boxes': { component: Boxes, label: 'Cajas' },
      'scan-barcode': { component: ScanBarcode, label: 'Código barras' },
      'qr-code': { component: QrCode, label: 'QR' },
      'clipboard': { component: Clipboard, label: 'Portapapeles' },
      'clipboard-list': { component: ClipboardList, label: 'Lista' },
      'clipboard-check': { component: ClipboardCheck, label: 'Completado' },
    },
  },
  {
    name: 'Documentos',
    icons: {
      'file-text': { component: FileText, label: 'Documento' },
      'file-check': { component: FileCheck, label: 'Aprobado' },
      'file-plus': { component: FilePlus, label: 'Nuevo archivo' },
      'folder-open': { component: FolderOpen, label: 'Carpeta' },
      'receipt': { component: Receipt, label: 'Recibo' },
      'credit-card': { component: CreditCard, label: 'Tarjeta' },
      'banknote': { component: Banknote, label: 'Billete' },
      'coins': { component: Coins, label: 'Monedas' },
      'piggy-bank': { component: PiggyBank, label: 'Ahorro' },
    },
  },
  {
    name: 'Tiempo',
    icons: {
      'calendar': { component: Calendar, label: 'Calendario' },
      'calendar-check': { component: CalendarCheck, label: 'Fecha cumplida' },
      'clock': { component: Clock, label: 'Reloj' },
      'timer': { component: Timer, label: 'Temporizador' },
      'hourglass': { component: Hourglass, label: 'Reloj de arena' },
      'watch': { component: Watch, label: 'Reloj pulsera' },
      'alarm-clock': { component: AlarmClock, label: 'Alarma' },
    },
  },
  {
    name: 'Herramientas',
    icons: {
      'wrench': { component: Wrench, label: 'Llave' },
      'hammer': { component: Hammer, label: 'Martillo' },
      'cog': { component: Cog, label: 'Engranaje' },
      'settings': { component: Settings, label: 'Configuración' },
      'sliders': { component: SlidersHorizontal, label: 'Ajustes' },
      'pencil': { component: Pencil, label: 'Editar' },
      'search': { component: Search, label: 'Buscar' },
    },
  },
  {
    name: 'General',
    icons: {
      'star': { component: Star, label: 'Estrella' },
      'heart': { component: Heart, label: 'Favorito' },
      'award': { component: Award, label: 'Premio' },
      'trophy': { component: Trophy, label: 'Trofeo' },
      'tag': { component: Tag, label: 'Etiqueta' },
      'hash': { component: Hash, label: 'Número' },
      'mail': { component: Mail, label: 'Correo' },
      'phone': { component: Phone, label: 'Teléfono' },
      'link': { component: Link2, label: 'Enlace' },
      'database': { component: Database, label: 'Base de datos' },
    },
  },
  {
    name: 'Ambiente',
    icons: {
      'droplets': { component: Droplets, label: 'Agua' },
      'wind': { component: Wind, label: 'Viento' },
      'sun': { component: Sun, label: 'Sol' },
      'cloud-rain': { component: CloudRain, label: 'Lluvia' },
      'snowflake': { component: Snowflake, label: 'Nieve' },
    },
  },
];

const ICON_MAP: Record<string, IconEntry> = {};
ICON_CATEGORIES.forEach(cat => { Object.entries(cat.icons).forEach(([k, v]) => { ICON_MAP[k] = v; }); });
const WARN_FIELDS = 160;
const PROFILES = ['Administrador', 'Configurador', 'Operador', 'Auditor'];

const generateKey = (label: string) =>
  label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

const uid = () => `f_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
const suid = () => `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const FIELD_TYPE_LABELS: Record<string, string> = {
  text: 'Texto', textarea: 'Texto multilínea', number: 'Número',
  date: 'Fecha', datetime: 'Fecha y hora', checkbox: 'Checkbox',
  select: 'Selección única', radio: 'Selección única', multiselect: 'Selección múltiple',
  email: 'Email', phone: 'Teléfono', url: 'URL',
  currency: 'Moneda', percentage: 'Porcentaje',
  measure: 'Número', distance: 'Número',
  location: 'Ubicación',
  file: 'Subir archivo', image: 'Imagen', autonumber_field: 'Autonumeración',
  long_number: 'Entero largo', user_ref: 'Usuario(s)', related_module: 'Módulo relacionado',
  icon_picker: 'Icono',
};

const FIELD_ICON_CONFIG: Record<string, { icon: React.ComponentType<any>; bg: string; color: string }> = {
  text: { icon: Type, bg: '#EFF4FF', color: '#3B82F6' },
  textarea: { icon: AlignLeft, bg: '#F0EAFF', color: '#8B5CF6' },
  number: { icon: Hash, bg: '#EFF4FF', color: '#3B82F6' },
  date: { icon: Calendar, bg: '#ECFDF3', color: '#10B981' },
  datetime: { icon: Clock, bg: '#ECFDF3', color: '#10B981' },
  checkbox: { icon: CheckSquare, bg: '#F0EAFF', color: '#8B5CF6' },
  select: { icon: ChevronDown, bg: '#FFF4E5', color: '#F59E0B' },
  radio: { icon: CircleDot, bg: '#FFF4E5', color: '#F59E0B' },
  multiselect: { icon: ListChecks, bg: '#FFF4E5', color: '#F59E0B' },
  email: { icon: Mail, bg: '#EFF4FF', color: '#3B82F6' },
  phone: { icon: Phone, bg: '#EFF4FF', color: '#3B82F6' },
  url: { icon: Link2, bg: '#EFF4FF', color: '#3B82F6' },
  currency: { icon: DollarSign, bg: '#ECFDF3', color: '#10B981' },
  measure: { icon: Ruler, bg: '#ECFDF3', color: '#10B981' },
  distance: { icon: MapPin, bg: '#ECFDF3', color: '#10B981' },
  percentage: { icon: Percent, bg: '#ECFDF3', color: '#10B981' },
  location: { icon: Navigation, bg: '#FFF4E5', color: '#F59E0B' },
  file: { icon: Paperclip, bg: '#FFF4E5', color: '#F59E0B' },
  image: { icon: ImageIcon, bg: '#FFF4E5', color: '#F59E0B' },
  autonumber_field: { icon: ListOrdered, bg: '#EFF4FF', color: '#3B82F6' },
  long_number: { icon: Hash, bg: '#EFF4FF', color: '#3B82F6' },
  user_ref: { icon: Users, bg: '#F0EAFF', color: '#8B5CF6' },
  related_module: { icon: Link2, bg: '#F0EAFF', color: '#8B5CF6' },
  icon_picker: { icon: Grid2x2Plus, bg: '#FFF4E5', color: '#F59E0B' },
};

function FieldIcon({ type, size = 32, iconOverride }: { type: string; size?: number; iconOverride?: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }> }) {
  const config = FIELD_ICON_CONFIG[type] || { icon: Hash, bg: '#f0f0f0', color: '#999' };
  const IconComp = iconOverride || config.icon;
  const iconSize = Math.round(size * 0.5);
  return (
    <div style={{
      width: size, height: size, borderRadius: 8, background: config.bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <IconComp size={iconSize} color={config.color} strokeWidth={2} />
    </div>
  );
}

interface CatalogItem {
  type: FieldType;
  label: string;
  defaultSettings?: Partial<FieldSettings>;
  defaultRequired?: boolean;
  defaultLabel?: string;
  defaultKey?: string;
  colSpan?: 1 | 2;
  iconOverride?: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

interface CatalogCategory {
  name: string;
  items: CatalogItem[];
  locked?: boolean;
}

const PANEL_WIDTH_KEY = 'templateBuilder_panelWidth';
const PANEL_CUSTOM_KEY = 'templateBuilder_panelCustom';
const RECENT_FIELDS_KEY = 'templateBuilder_recentFields';
const MOBILE_BREAKPOINT = 1024;
const RESIZE_MIN = 240;
const RESIZE_MAX = 520;

function getResponsiveWidth(vw: number): number {
  if (vw >= 1200) return Math.max(320, Math.min(420, Math.round(vw * 0.26)));
  if (vw >= MOBILE_BREAKPOINT) return Math.max(300, Math.min(380, Math.round(vw * 0.30)));
  return 0;
}

function hasCustomWidth(): boolean {
  try { return localStorage.getItem(PANEL_CUSTOM_KEY) === '1'; } catch { return false; }
}
function getStoredPanelWidth(): number {
  try { const v = localStorage.getItem(PANEL_WIDTH_KEY); return v ? Math.max(RESIZE_MIN, Math.min(RESIZE_MAX, parseInt(v, 10))) : 340; } catch { return 340; }
}
function setStoredPanelWidth(w: number) {
  try { localStorage.setItem(PANEL_WIDTH_KEY, String(w)); localStorage.setItem(PANEL_CUSTOM_KEY, '1'); } catch {}
}
function getStoredRecents(): string[] {
  try { const v = localStorage.getItem(RECENT_FIELDS_KEY); return v ? JSON.parse(v) : []; } catch { return []; }
}
function addToRecents(type: string) {
  try {
    const recents = getStoredRecents().filter(t => t !== type);
    recents.unshift(type);
    localStorage.setItem(RECENT_FIELDS_KEY, JSON.stringify(recents.slice(0, 6)));
  } catch {}
}

const EXPLORE_CATALOG: CatalogCategory[] = [
  {
    name: 'Básicos',
    items: [
      { type: 'text', label: 'Texto' },
      { type: 'textarea', label: 'Texto multilínea' },
      { type: 'number', label: 'Número', defaultSettings: { format: 'entero' } },
      { type: 'checkbox', label: 'Checkbox' },
    ],
  },
  {
    name: 'Números',
    items: [
      { type: 'currency', label: 'Moneda', defaultSettings: { decimals: 2, maxDigits: 16 } },
      { type: 'percentage', label: 'Porcentaje', defaultSettings: { decimals: 0 } },
    ],
  },
  {
    name: 'Fechas',
    items: [
      { type: 'date', label: 'Fecha' },
      { type: 'datetime', label: 'Fecha y hora' },
    ],
  },
  {
    name: 'Selección',
    items: [
      { type: 'select', label: 'Selección única', defaultSettings: { render: 'dropdown' } },
      { type: 'multiselect', label: 'Selección múltiple' },
    ],
  },
  {
    name: 'Contacto',
    items: [
      { type: 'email', label: 'Email' },
      { type: 'phone', label: 'Teléfono' },
      { type: 'url', label: 'URL' },
    ],
  },
  {
    name: 'Multimedia',
    items: [
      { type: 'image', label: 'Imagen' },
      { type: 'file', label: 'Subir archivo' },
    ],
  },
  {
    name: 'Relación',
    items: [
      { type: 'user_ref', label: 'Usuario(s)' },
      { type: 'related_module', label: 'Módulo relacionado' },
    ],
  },
  {
    name: 'Ubicación',
    items: [
      { type: 'location', label: 'Ubicación' },
    ],
  },
];

const NAME_ID_FIELD: FieldDefinition = {
  id: 'sys_name_id', label: 'Nombre / ID', key: 'sys_name_id', type: 'text', required: true, locked: true,
  settings: { namingMode: 'manual' },
};

const DESCRIPTION_FIELD: FieldDefinition = {
  id: 'sys_description', label: 'Descripción', key: 'sys_description', type: 'text', required: false, locked: false,
  settings: {},
};

const SYSTEM_FIELDS: FieldDefinition[] = [
  { id: 'sys_created_by', label: 'Creado por', key: 'sys_created_by', type: 'text', required: false, locked: true },
  { id: 'sys_modified_by', label: 'Modificado por', key: 'sys_modified_by', type: 'text', required: false, locked: true },
  { id: 'sys_created_at', label: 'Fecha de creación', key: 'sys_created_at', type: 'datetime', required: false, locked: true },
  { id: 'sys_modified_at', label: 'Fecha de modificación', key: 'sys_modified_at', type: 'datetime', required: false, locked: true },
];

const SYSTEM_SECTION: SectionDefinition = {
  id: 'section_system',
  name: 'Información de sistema',
  locked: true,
  order: 9999,
  fields: SYSTEM_FIELDS,
};

const DEVICE_MANUFACTURER_FIELD: FieldDefinition = {
  id: 'sys_manufacturer', label: 'Fabricante', key: 'manufacturer', type: 'select', required: true, locked: true,
  settings: {},
};

const DEVICE_MODEL_FIELD: FieldDefinition = {
  id: 'sys_model', label: 'Modelo', key: 'model', type: 'select', required: true, locked: true,
  settings: {},
};

const DEVICE_IDENTIFIER_FIELD: FieldDefinition = {
  id: 'sys_identifier', label: 'Identificador', key: 'identifier', type: 'text', required: true,
  locked: true, settings: {},
};

const DEVICE_PHONE_FIELD: FieldDefinition = {
  id: 'sys_phone', label: 'Teléfono', key: 'phone', type: 'phone', required: true,
  semiLocked: 'toggle-required-only', settings: {},
};

const DEVICE_PASSWORD_FIELD: FieldDefinition = {
  id: 'sys_password', label: 'Contraseña', key: 'password', type: 'text', required: true,
  semiLocked: 'toggle-required-only', settings: {},
};

function createFieldFromCatalog(item: CatalogItem): FieldDefinition {
  return {
    id: uid(),
    label: item.defaultLabel || '',
    key: item.defaultKey || '',
    type: item.type,
    required: item.defaultRequired || false,
    options: (item.type === 'select' || item.type === 'radio' || item.type === 'multiselect') ? [] : undefined,
    settings: item.defaultSettings ? { ...item.defaultSettings } : {},
    colSpan: item.colSpan || 1,
  };
}

function hasRestrictedPermissions(field: FieldDefinition): boolean {
  if (!field.permissions) return false;
  return Object.values(field.permissions).some(v => v !== 'read_write');
}

const NO_DUPLICATES_TYPES: FieldType[] = ['text', 'email', 'phone', 'url', 'number', 'currency', 'long_number'];

interface SortableFieldCardProps {
  field: FieldDefinition;
  sectionId: string;
  isSelected: boolean;
  hasError: boolean;
  duplicateDisabled?: boolean;
  onClick: () => void;
  onMenuAction: (action: string) => void;
}

function SortableFieldCard({ field, sectionId, isSelected, hasError, duplicateDisabled, onClick, onMenuAction }: SortableFieldCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.id,
    data: { type: 'field', sectionId },
  });
  const [isHovered, setIsHovered] = useState(false);

  const isInteractive = !field.locked || field.id === 'sys_name_id';
  const borderColor = isSelected ? '#1867FF' : hasError ? '#F04438' : isHovered && isInteractive ? '#91A7FF' : '#C8CCD4';
  const borderWidth = isSelected || hasError ? 2 : 1;

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: transition || 'border-color 0.15s, box-shadow 0.15s, background 0.15s',
    opacity: isDragging ? 0.4 : 1,
    border: `${borderWidth}px solid ${borderColor}`,
    borderRadius: 10,
    padding: '10px 12px',
    background: field.id === 'sys_name_id' ? '#F0F5FF' : field.locked ? '#F9FAFB' : hasError ? '#FFF5F5' : isHovered ? '#FAFBFF' : '#fff',
    cursor: isInteractive ? 'pointer' : 'default',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
    boxShadow: isHovered && isInteractive ? '0 1px 4px rgba(47, 84, 235, 0.08)' : 'none',
  };

  const menuItems = field.locked ? [] : field.semiLocked === 'toggle-required-only' ? [
    { key: 'toggleRequired', label: field.required ? 'Quitar requerido' : 'Marcar como requerido', icon: <ExclamationCircleOutlined /> },
  ] : [
    { key: 'edit', label: 'Editar propiedades', icon: <SettingOutlined /> },
    { key: 'duplicate', label: 'Duplicar', icon: <CopyOutlined />, disabled: !!duplicateDisabled },
    { key: 'toggleRequired', label: field.required ? 'Quitar requerido' : 'Marcar como requerido', icon: <ExclamationCircleOutlined /> },
    ...(NO_DUPLICATES_TYPES.includes(field.type) ? [
      { key: 'toggleNoDuplicates', label: field.noDuplicates ? 'Permitir duplicados' : 'Valor único (evita duplicados)', icon: <LockOutlined /> },
    ] : []),
    { key: 'toggleColSpan', label: field.colSpan === 2 ? 'Ancho normal' : 'Ancho completo', icon: <ColumnWidthOutlined /> },
    { key: 'visibility', label: 'Visibilidad por perfil', icon: <EyeOutlined /> },
    ...(!field.semiLocked ? [
      { type: 'divider' as const },
      { key: 'remove', label: 'Remover campo', icon: <DeleteOutlined />, danger: true },
    ] : []),
  ];

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`builder-field-${field.id}`}
    >
      {!field.locked && (
        <span {...attributes} {...listeners} style={{ cursor: 'grab', color: '#98A2B3', display: 'flex' }}>
          <HolderOutlined />
        </span>
      )}
      {field.locked && field.id !== 'sys_name_id' && <LockOutlined style={{ color: '#D0D5DD', fontSize: 12 }} />}
      {field.id === 'sys_name_id' && <span style={{ color: '#1D4ED8', fontSize: 14, display: 'flex' }}>#</span>}
      <FieldIcon type={field.type} size={28} />
      <Text style={{ flex: 1, fontSize: 13, color: field.id === 'sys_name_id' ? '#1D4ED8' : field.locked ? '#98A2B3' : '#1D2939', fontWeight: 500 }}>
        {field.id === 'sys_name_id' && field.settings?.nameFieldLabel ? field.settings.nameFieldLabel : (field.label || <span style={{ color: hasError ? '#F04438' : '#D0D5DD', fontStyle: 'italic' }}>{hasError ? 'Campo sin título' : 'Sin nombre'}</span>)}
        {field.required && <span style={{ color: '#F04438', fontWeight: 600, fontSize: 14, marginLeft: 2 }}>*</span>}
      </Text>
      {hasRestrictedPermissions(field) && <LockOutlined style={{ color: '#F59E0B', fontSize: 11 }} />}
      {field.noDuplicates && <span style={{ color: '#8B5CF6', fontSize: 10, fontWeight: 600 }} title="No permite duplicados">⊘</span>}
      {hasError && <span style={{ color: '#F04438', fontSize: 12 }} title="Este campo tiene errores de validación">⚠</span>}
      {!field.locked && (
        <Dropdown
          menu={{ items: menuItems, onClick: ({ key, domEvent }) => { domEvent.stopPropagation(); onMenuAction(key); } }}
          trigger={['click']}
        >
          <Button
            type="text"
            size="small"
            icon={<MoreOutlined />}
            onClick={e => e.stopPropagation()}
            style={{ color: '#475467', minWidth: 24, width: 24, height: 24, padding: 0 }}
            data-testid={`field-menu-${field.id}`}
          />
        </Dropdown>
      )}
    </div>
  );
}

interface SortableSectionProps {
  section: SectionDefinition;
  selectedFieldId: string | null;
  allFields: FieldDefinition[];
  showErrors: boolean;
  isTypeAtLimit?: (type: string) => boolean;
  onSelectField: (fieldId: string, sectionId: string) => void;
  onUpdateSectionName: (name: string) => void;
  onDeleteSection: () => void;
  onFieldMenuAction: (fieldId: string, action: string) => void;
  onSectionMenuAction: (action: string) => void;
  sectionNameInputRef?: React.RefObject<HTMLInputElement | null>;
}

function SortableSection({ section, selectedFieldId, allFields, showErrors, isTypeAtLimit, onSelectField, onUpdateSectionName, onDeleteSection, onFieldMenuAction, onSectionMenuAction, sectionNameInputRef }: SortableSectionProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
    data: { type: 'section' },
    disabled: section.locked,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    background: '#fff',
    borderRadius: 12,
    border: '1px solid #E4E7EC',
    marginBottom: 16,
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  };

  const fieldIds = section.fields.map(f => f.id);
  const cols = section.columns || 2;

  const sectionMenuItems = section.locked ? [] : [
    { key: 'toggleColumns', label: cols === 1 ? 'Dos columnas' : 'Una columna' },
    { key: 'rename', label: 'Renombrar sección' },
    { type: 'divider' as const },
    { key: 'delete', label: 'Eliminar sección', danger: true },
  ];

  return (
    <div ref={setNodeRef} style={style} data-testid={`builder-section-${section.id}`}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '12px 16px', borderBottom: '1px solid #F2F4F7',
        borderRadius: '12px 12px 0 0',
      }}>
        {!section.locked && (
          <span {...attributes} {...listeners} style={{ cursor: 'grab', color: '#D0D5DD', display: 'flex' }}>
            <HolderOutlined />
          </span>
        )}
        {section.locked && <LockOutlined style={{ color: '#D0D5DD' }} />}
        {section.locked ? (
          <Text strong style={{ flex: 1, color: '#667085', fontSize: 14 }}>{section.name}</Text>
        ) : (
          <Input
            ref={sectionNameInputRef as any}
            value={section.name}
            onChange={e => onUpdateSectionName(e.target.value)}
            placeholder="Título de la sección"
            variant="borderless"
            style={{ flex: 1, fontWeight: 600, fontSize: 14, color: '#344054' }}
            data-testid={`input-section-name-${section.id}`}
          />
        )}
        {!section.locked && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Tooltip title={cols === 1 ? 'Cambiar a 2 columnas' : 'Cambiar a 1 columna'}>
              <button
                onClick={() => onSectionMenuAction('toggleColumns')}
                data-testid={`button-toggle-cols-${section.id}`}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: 'none', borderRadius: 4, background: 'transparent',
                  cursor: 'pointer', color: '#667085',
                  width: 24, height: 24, padding: 0,
                }}
              >
                {cols === 1 ? <Square size={14} /> : <Columns2 size={14} />}
              </button>
            </Tooltip>
            <Dropdown
              menu={{ items: sectionMenuItems, onClick: ({ key }) => onSectionMenuAction(key) }}
              trigger={['click']}
            >
              <Button type="text" size="small" icon={<MoreOutlined />}
                style={{ color: '#667085', minWidth: 24, width: 24, height: 24, padding: 0 }}
                data-testid={`section-menu-${section.id}`} />
            </Dropdown>
          </div>
        )}
      </div>

      <div style={{ padding: 16, minHeight: 60 }}>
        <SortableContext items={fieldIds} strategy={verticalListSortingStrategy}>
          {section.fields.length === 0 ? (
            <div style={{
              border: '2px dashed #E4E7EC', borderRadius: 10, padding: '24px 0',
              textAlign: 'center', color: '#D0D5DD', fontSize: 14,
            }}>
              Arrastra campos aquí
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: cols === 1 ? '1fr' : '1fr 1fr', gap: 16 }}>
              {section.fields.map(field => (
                <div key={field.id} style={{ gridColumn: (cols === 2 && field.colSpan === 2) ? '1 / -1' : undefined }}>
                  <SortableFieldCard
                    field={field}
                    sectionId={section.id}
                    isSelected={selectedFieldId === field.id}
                    hasError={showErrors && !field.locked && hasFieldErrors(field, allFields)}
                    duplicateDisabled={isTypeAtLimit?.(field.type)}
                    onClick={() => (!field.locked || field.id === 'sys_name_id') && onSelectField(field.id, section.id)}
                    onMenuAction={(action) => onFieldMenuAction(field.id, action)}
                  />
                </div>
              ))}
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  );
}

interface FieldValidationErrors {
  label?: string;
  key?: string;
  keyDuplicate?: string;
  keyFormat?: string;
  minMaxChars?: string;
  minMaxValue?: string;
  options?: string;
}

function validateField(field: FieldDefinition, allFields: FieldDefinition[]): FieldValidationErrors {
  const errors: FieldValidationErrors = {};
  const settings = field.settings || {};

  if (!field.label || !field.label.trim()) {
    errors.label = 'El título del campo es obligatorio';
  }

  if (!field.key || !field.key.trim()) {
    errors.key = 'El identificador es obligatorio';
  } else if (!/^[a-z][a-z0-9_]*$/.test(field.key)) {
    errors.keyFormat = 'Solo letras minúsculas, números y guiones bajos. Debe iniciar con letra.';
  }

  const duplicateKey = allFields.find(f => f.id !== field.id && !f.locked && f.key === field.key && field.key);
  if (duplicateKey) {
    errors.keyDuplicate = `Ya existe otro campo con el identificador "${field.key}"`;
  }

  if (settings.minLength != null && settings.maxLength != null && settings.minLength > settings.maxLength) {
    errors.minMaxChars = 'El mínimo de caracteres no puede ser mayor al máximo';
  }

  if (settings.min != null && settings.max != null && settings.min > settings.max) {
    errors.minMaxValue = 'El valor mínimo no puede ser mayor al máximo';
  }

  if ((field.type === 'select' || field.type === 'radio' || field.type === 'multiselect') && field.required && (!field.options || field.options.length === 0)) {
    errors.options = 'Un campo requerido de selección necesita al menos una opción';
  }

  if (field.type === 'related_module' && settings.advancedFilters) {
    const conditions = settings.fieldConditions || [];
    const hasValidFilter = conditions.some((c: any) => c.field && c.operator && c.value);
    if (!hasValidFilter) {
      errors.advancedFilters = 'Debe completar al menos un filtro (campo, operador y valor)';
    }
  }

  return errors;
}

function hasFieldErrors(field: FieldDefinition, allFields: FieldDefinition[]): boolean {
  const errors = validateField(field, allFields);
  return Object.keys(errors).length > 0;
}

function ValidationMessage({ message: msg, type = 'error' }: { message?: string; type?: 'error' | 'warning' }) {
  if (!msg) return null;
  const color = type === 'error' ? '#F04438' : '#F59E0B';
  return (
    <div style={{ fontSize: 11, color, marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
      <TriangleAlert size={12} style={{ color, flexShrink: 0 }} /> {msg}
    </div>
  );
}

const ALL_ICON_KEYS = ICON_CATEGORIES.flatMap(cat => Object.keys(cat.icons));

function IconTransferPicker({ selectedIcons, onUpdate }: { selectedIcons: string[]; onUpdate: (updates: Partial<FieldDefinition>) => void }) {
  const dataSource = useMemo(() =>
    ICON_CATEGORIES.flatMap(cat =>
      Object.entries(cat.icons).map(([key, info]) => ({
        key,
        title: info.label,
        category: cat.name,
      }))
    ), []);

  return (
    <Transfer
      dataSource={dataSource}
      targetKeys={selectedIcons}
      onChange={(nextTargetKeys) => onUpdate({ options: nextTargetKeys as string[] })}
      render={item => {
        const iconInfo = ICON_MAP[item.key];
        const IconComp = iconInfo?.component;
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            {IconComp && <IconComp size={16} color="#667085" />}
            <span>{item.title}</span>
          </span>
        );
      }}
      titles={['Disponibles', 'Seleccionados']}
      showSearch
      filterOption={(input, item) => item.title.toLowerCase().includes(input.toLowerCase())}
      listStyle={{ width: 260, height: 360 }}
      locale={{ itemUnit: 'icono', itemsUnit: 'iconos', searchPlaceholder: 'Buscar...' }}
    />
  );
}

const getTagColor = (tag: string) => {
  const colors = [
    { bg: '#e6f7ff', text: '#096dd9', border: '#91d5ff' },
    { bg: '#e6fffb', text: '#08979c', border: '#87e8de' },
    { bg: '#fffbe6', text: '#d48806', border: '#ffe58f' },
    { bg: '#f6ffed', text: '#389e0d', border: '#b7eb8f' },
    { bg: '#fff0f6', text: '#c41d7f', border: '#ffadd2' },
    { bg: '#fff7e6', text: '#d46b08', border: '#ffd591' },
    { bg: '#f9f0ff', text: '#722ed1', border: '#d3adf7' },
    { bg: '#fff1f0', text: '#cf1322', border: '#ffa39e' },
    { bg: '#fff2e8', text: '#d4380d', border: '#ffbb96' },
    { bg: '#f0f5ff', text: '#1d39c4', border: '#adc6ff' },
  ];
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

function FieldTagSelector({ value = [], onChange, options, placeholder = 'Seleccionar etiquetas...' }: {
  value: string[];
  onChange: (value: string[]) => void;
  options: string[];
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  const filteredOptions = options.filter(opt =>
    opt.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleToggleTag = (tag: string) => {
    const newValue = value.includes(tag) ? value.filter(t => t !== tag) : [...value, tag];
    onChange(newValue);
  };

  const content = (
    <div style={{ width: 300, padding: '8px 0' }}>
      <div style={{ padding: '0 12px 8px' }}>
        <Input
          prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
          placeholder="Buscar etiquetas..."
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          style={{ borderRadius: 6 }}
          size="small"
          allowClear
        />
      </div>
      <Divider style={{ margin: '0 0 4px' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '0 8px', maxHeight: 220, overflowY: 'auto' }}>
        {filteredOptions.length > 0 ? filteredOptions.map(tag => {
          const isSelected = value.includes(tag);
          const color = getTagColor(tag);
          return (
            <div
              key={tag}
              onClick={() => handleToggleTag(tag)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '6px 10px', cursor: 'pointer', borderRadius: 6,
                background: isSelected ? '#F0F5FF' : 'transparent', transition: 'background 0.15s',
              }}
              onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#F9FAFB'; }}
              onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
            >
              <AntTag style={{ margin: 0, backgroundColor: color.bg, color: color.text, borderColor: color.border, fontSize: 13 }}>{tag}</AntTag>
              {isSelected && <CheckCircleOutlined style={{ color: '#2F54EB', fontSize: 14 }} />}
            </div>
          );
        }) : (
          <Text type="secondary" style={{ fontSize: 12, padding: 8 }}>No se encontraron etiquetas</Text>
        )}
      </div>
    </div>
  );

  return (
    <Popover content={content} trigger="click" open={open} onOpenChange={setOpen} placement="bottomLeft" overlayInnerStyle={{ padding: 0 }}>
      <div
        style={{
          border: open ? '1px solid #2F54EB' : '1px solid #d9d9d9', borderRadius: 8,
          padding: '4px 12px', minHeight: 40, cursor: 'pointer', background: '#fff',
          display: 'flex', flexWrap: 'wrap', gap: 4, alignItems: 'center',
          boxShadow: open ? '0 0 0 2px rgba(47, 84, 235, 0.15)' : 'none',
          transition: 'border-color 0.2s, box-shadow 0.2s',
        }}
        onMouseEnter={e => { if (!open) e.currentTarget.style.borderColor = '#2F54EB'; }}
        onMouseLeave={e => { if (!open) e.currentTarget.style.borderColor = open ? '#2F54EB' : '#d9d9d9'; }}
        data-testid="tag-selector-trigger"
      >
        {value.length === 0 && (
          <span style={{ color: '#bfbfbf', fontSize: 14, whiteSpace: 'nowrap' }}>{placeholder}</span>
        )}
        {value.slice(0, 3).map(tag => {
          const color = getTagColor(tag);
          return (
            <AntTag
              key={tag}
              closable
              onClose={e => { e.stopPropagation(); handleToggleTag(tag); }}
              style={{ margin: 0, backgroundColor: color.bg, color: color.text, borderColor: color.border, flexShrink: 0, fontSize: 13 }}
            >{tag}</AntTag>
          );
        })}
        {value.length > 3 && <AntTag style={{ margin: 0 }}>+{value.length - 3}</AntTag>}
        <ChevronDown size={14} style={{ marginLeft: 'auto', color: '#98A2B3', flexShrink: 0 }} />
      </div>
    </Popover>
  );
}

function RelatedModuleSettings({ settings, availableModules, onUpdateSettings, forceShowErrors }: {
  settings: FieldSettings;
  availableModules?: CustomModuleData[];
  onUpdateSettings: (updates: Partial<FieldSettings>) => void;
  forceShowErrors?: boolean;
}) {
  const [transferOpen, setTransferOpen] = useState(false);
  const [linkedRecords, setLinkedRecords] = useState<{ key: string; title: string }[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);

  const recordFilter = settings.recordFilter || 'all';
  const selectedKeys = settings.specificRecords || [];

  const fetchLinkedRecords = useCallback(async (moduleId: string) => {
    setLoadingRecords(true);
    try {
      let url = '';
      if (moduleId === 'sys_units') url = '/api/units';
      else if (moduleId === 'sys_devices') url = '/api/devices';
      else if (moduleId === 'sys_zones') url = '/api/zones';
      else url = `/api/custom-modules/${moduleId}/records`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const mapped = data.map((r: any) => ({
          key: r.id,
          title: r.name || r.values?.sys_name_id || r.values?.nombre || r.id,
        }));
        setLinkedRecords(mapped);
      }
    } catch {
    } finally {
      setLoadingRecords(false);
    }
  }, []);

  useEffect(() => {
    if (settings.linkedModule && recordFilter === 'custom') {
      fetchLinkedRecords(settings.linkedModule);
    }
  }, [settings.linkedModule, recordFilter, fetchLinkedRecords]);

  const moduleOptions = [
    { label: 'Unidades', value: 'sys_units' },
    { label: 'Dispositivos', value: 'sys_devices' },
    { label: 'Zonas', value: 'sys_zones' },
    ...(availableModules || []).map(m => ({ label: m.moduleName, value: m.id })),
  ];

  const tagOptions = settings.linkedModule === 'sys_units'
    ? ['Zona Norte', 'Zona Sur', 'Zona Centro', 'Flota Premium', 'Cadena de frío', 'Refrigerado', 'Carga']
    : settings.linkedModule === 'sys_devices'
    ? ['Activo', 'Inactivo', 'En mantenimiento']
    : settings.linkedModule === 'sys_zones'
    ? ['Operativa', 'Restringida', 'Almacén']
    : [];

  return (
    <>
      <SettingRow label="Módulo relacionado" required>
        <Select
          style={{ width: '100%', height: 40, borderRadius: 8 }}
          value={settings.linkedModule || undefined}
          onChange={v => onUpdateSettings({ linkedModule: v, recordFilter: 'all', specificRecords: [], filterByTags: [] })}
          placeholder="Seleccionar módulo..."
          options={moduleOptions}
          data-testid="select-linked-module"
        />
      </SettingRow>

      {settings.linkedModule && (
        <SettingRow label="Registros">
          <Select
            style={{ width: '100%', height: 40, borderRadius: 8 }}
            value={recordFilter === 'by_tag' || recordFilter === 'by_field' ? 'custom' : recordFilter}
            onChange={v => {
              if (v === 'custom') {
                onUpdateSettings({ recordFilter: 'by_tag', specificRecords: [], filterByTags: [] });
              } else {
                onUpdateSettings({ recordFilter: v, specificRecords: [], filterByTags: [], advancedFilters: false, fieldConditions: undefined });
              }
            }}
            data-testid="select-record-filter"
            options={[
              { label: 'Todos los registros', value: 'all' },
              { label: 'Personalizado', value: 'custom' },
            ]}
          />
        </SettingRow>
      )}

      {settings.linkedModule && (recordFilter === 'by_tag' || recordFilter === 'by_field' || recordFilter === 'custom') && (
        <SettingRow label="Registros con etiqueta">
          <FieldTagSelector
            value={settings.filterByTags || []}
            onChange={v => onUpdateSettings({ filterByTags: v })}
            options={tagOptions}
            placeholder="Seleccionar etiquetas..."
          />
        </SettingRow>
      )}

      {settings.linkedModule && (recordFilter === 'by_tag' || recordFilter === 'by_field' || recordFilter === 'custom') && (
        <div style={{ marginBottom: 16 }}>
          <Checkbox
            checked={recordFilter === 'by_field' || !!settings.advancedFilters}
            onChange={e => {
              if (e.target.checked) {
                onUpdateSettings({ recordFilter: 'by_field', advancedFilters: true, fieldConditions: settings.fieldConditions || [{ field: '', operator: '', value: '' }] });
              } else {
                onUpdateSettings({ recordFilter: 'by_tag', advancedFilters: false, fieldConditions: undefined });
              }
            }}
            data-testid="checkbox-advanced-filters"
          >
            <Text style={{ fontSize: 14, color: '#344054' }}>Filtros avanzados</Text>
          </Checkbox>
        </div>
      )}

      {settings.linkedModule && recordFilter === 'by_field' && (() => {
        const fieldConditions: Array<{ field: string; operator: string; value: string }> = settings.fieldConditions || [{ field: '', operator: '', value: '' }];
        const matchMode = settings.fieldConditionMatch || 'all';

        const fieldOptions = settings.linkedModule === 'sys_units'
          ? [{ label: 'Nombre', value: 'name' }, { label: 'Placa', value: 'plate' }, { label: 'Tipo', value: 'type' }, { label: 'Estado', value: 'status' }, { label: 'Marca', value: 'brand' }, { label: 'Modelo', value: 'model' }]
          : settings.linkedModule === 'sys_devices'
          ? [{ label: 'Nombre', value: 'name' }, { label: 'Tipo', value: 'type' }, { label: 'Estado', value: 'status' }, { label: 'Serial', value: 'serial' }]
          : settings.linkedModule === 'sys_zones'
          ? [{ label: 'Nombre', value: 'name' }, { label: 'Tipo', value: 'type' }, { label: 'Estado', value: 'status' }]
          : [];

        const updateCondition = (idx: number, key: string, val: string) => {
          const updated = [...fieldConditions];
          updated[idx] = { ...updated[idx], [key]: val };
          onUpdateSettings({ fieldConditions: updated });
        };
        const removeCondition = (idx: number) => {
          const updated = fieldConditions.filter((_, i) => i !== idx);
          onUpdateSettings({ fieldConditions: updated.length ? updated : [{ field: '', operator: '', value: '' }] });
        };
        const addCondition = () => {
          if (fieldConditions.length < 3) {
            onUpdateSettings({ fieldConditions: [...fieldConditions, { field: '', operator: '', value: '' }] });
          }
        };

        return (
          <div style={{ marginTop: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Text style={{ fontSize: 13, fontWeight: 600, color: '#344054' }}>Filtros aplicados</Text>
              <div style={{ display: 'flex', borderRadius: 6, overflow: 'hidden', border: '1px solid #D0D5DD' }}>
                <div
                  onClick={() => onUpdateSettings({ fieldConditionMatch: 'all' })}
                  style={{
                    padding: '4px 12px', fontSize: 12, fontWeight: 500, cursor: 'pointer',
                    background: matchMode === 'all' ? '#EFF4FF' : '#fff',
                    color: matchMode === 'all' ? '#3B82F6' : '#667085',
                    minWidth: 80, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                  data-testid="btn-match-all"
                >Todas</div>
                <div
                  onClick={() => onUpdateSettings({ fieldConditionMatch: 'any' })}
                  style={{
                    padding: '4px 12px', fontSize: 12, fontWeight: 500, cursor: 'pointer',
                    background: matchMode === 'any' ? '#EFF4FF' : '#fff',
                    color: matchMode === 'any' ? '#3B82F6' : '#667085',
                    borderLeft: '1px solid #D0D5DD',
                    minWidth: 80, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                  data-testid="btn-match-any"
                >Cualquiera</div>
              </div>
              <Text style={{ fontSize: 12, color: '#98A2B3', marginLeft: 'auto' }}>{fieldConditions.length}/3</Text>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {fieldConditions.map((cond, idx) => (
                <div key={idx} style={{ border: '1px solid #E4E7EC', borderRadius: 8, padding: '12px', background: '#FAFBFC' }} data-testid={`field-condition-${idx}`}>
                  <div style={{ display: 'grid', gridTemplateColumns: fieldConditions.length > 1 ? '1fr 1fr 1fr 28px' : '1fr 1fr 1fr', gap: 8, alignItems: 'end' }}>
                    <div>
                      <Text style={{ fontSize: 11, color: '#667085', fontWeight: 600, marginBottom: 4, display: 'block' }}>Campo</Text>
                      <Select
                        style={{ width: '100%', borderRadius: 6 }}
                        size="small"
                        value={cond.field || undefined}
                        onChange={v => updateCondition(idx, 'field', v)}
                        placeholder="Seleccionar campo"
                        options={fieldOptions}
                        data-testid={`select-condition-field-${idx}`}
                      />
                    </div>
                    <div>
                      <Text style={{ fontSize: 11, color: '#667085', fontWeight: 600, marginBottom: 4, display: 'block' }}>Operador</Text>
                      <Select
                        style={{ width: '100%', borderRadius: 6 }}
                        size="small"
                        value={cond.operator || undefined}
                        onChange={v => updateCondition(idx, 'operator', v)}
                        placeholder="Seleccionar operador"
                        options={[
                          { label: 'Igual a', value: 'equals' },
                          { label: 'Distinto de', value: 'not_equals' },
                        ]}
                        data-testid={`select-condition-operator-${idx}`}
                      />
                    </div>
                    <div>
                      <Text style={{ fontSize: 11, color: '#667085', fontWeight: 600, marginBottom: 4, display: 'block' }}>Valor</Text>
                      <Input
                        size="small"
                        value={cond.value}
                        onChange={e => updateCondition(idx, 'value', e.target.value)}
                        placeholder="Valor"
                        style={{ borderRadius: 6 }}
                        data-testid={`input-condition-value-${idx}`}
                      />
                    </div>
                    {fieldConditions.length > 1 && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 18, paddingBottom: 16 }}>
                        <CloseOutlined onClick={() => removeCondition(idx)} style={{ fontSize: 12, color: '#98A2B3', cursor: 'pointer' }} data-testid={`btn-remove-condition-${idx}`} />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {fieldConditions.length < 3 && (
              <Button type="link" size="small" onClick={addCondition} style={{ padding: 0, marginTop: 8, fontSize: 12 }} data-testid="btn-add-condition">
                + Agregar filtro
              </Button>
            )}
            {forceShowErrors && !fieldConditions.some((c: any) => c.field && c.operator && c.value) && (
              <Text type="danger" style={{ fontSize: 12, marginTop: 4, display: 'block' }}>Debe completar al menos un filtro (campo, operador y valor)</Text>
            )}
          </div>
        );
      })()}
    </>
  );
}

interface FieldSettingsPanelProps {
  field: FieldDefinition;
  allFields: FieldDefinition[];
  forceShowErrors?: boolean;
  uniqueFieldCount: number;
  availableModules?: CustomModuleData[];
  onUpdate: (updates: Partial<FieldDefinition>) => void;
  onUpdateSettings: (updates: Partial<FieldSettings>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onClose: () => void;
  onSave?: () => void;
  onOpenIconTransfer?: (selectedIcons: string[]) => void;
}

function SortableOptionItem({ id, value, onRemove, onEdit }: { id: string; value: string; onRemove: () => void; onEdit: (val: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const [editing, setEditing] = useState(false);
  const [editVal, setEditVal] = useState(value);

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '6px 8px',
        border: '1px solid #E4E7EC',
        borderRadius: 8,
        background: '#fff',
        marginBottom: 4,
      }}
    >
      <span {...attributes} {...listeners} style={{ cursor: 'grab', color: '#98A2B3', display: 'flex', flexShrink: 0 }}>
        <HolderOutlined />
      </span>
      {editing ? (
        <Input
          size="small"
          value={editVal}
          onChange={e => setEditVal(e.target.value)}
          onBlur={() => { if (editVal.trim()) onEdit(editVal.trim()); setEditing(false); }}
          onPressEnter={() => { if (editVal.trim()) onEdit(editVal.trim()); setEditing(false); }}
          autoFocus
          style={{ flex: 1, borderRadius: 6 }}
        />
      ) : (
        <Text
          style={{ flex: 1, fontSize: 13, color: '#344054', cursor: 'pointer' }}
          onDoubleClick={() => { setEditVal(value); setEditing(true); }}
        >{value}</Text>
      )}
      <CloseOutlined
        onClick={onRemove}
        style={{ fontSize: 11, color: '#98A2B3', cursor: 'pointer', flexShrink: 0 }}
      />
    </div>
  );
}

function SortableOptionsList({ options, onChange }: { options: string[]; onChange: (opts: string[]) => void }) {
  const [newOption, setNewOption] = useState('');
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 3 } }));
  const ids = options.map((_, i) => `opt-${i}`);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = ids.indexOf(active.id as string);
      const newIndex = ids.indexOf(over.id as string);
      onChange(arrayMove(options, oldIndex, newIndex));
    }
  };

  const handleAdd = () => {
    const val = newOption.trim();
    if (!val) return;
    if (options.includes(val)) return;
    onChange([...options, val]);
    setNewOption('');
  };

  return (
    <div>
      <div style={{ maxHeight: 200, overflowY: 'auto', marginBottom: 8 }}>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            {options.map((opt, i) => (
              <SortableOptionItem
                key={ids[i]}
                id={ids[i]}
                value={opt}
                onRemove={() => onChange(options.filter((_, j) => j !== i))}
                onEdit={(val) => { const next = [...options]; next[i] = val; onChange(next); }}
              />
            ))}
          </SortableContext>
        </DndContext>
        {options.length === 0 && (
          <Text style={{ fontSize: 12, color: '#98A2B3', display: 'block', padding: '4px 0' }}>Sin opciones</Text>
        )}
      </div>
      <Input
        size="small"
        placeholder="Agregar opción y presionar Enter"
        value={newOption}
        onChange={e => setNewOption(e.target.value)}
        onPressEnter={handleAdd}
        suffix={
          <PlusOutlined
            onClick={handleAdd}
            style={{ color: newOption.trim() ? '#1867FF' : '#D0D5DD', cursor: newOption.trim() ? 'pointer' : 'default' }}
          />
        }
        style={{ borderRadius: 8 }}
        data-testid="input-add-option"
      />
    </div>
  );
}

function FieldSettingsPanel({ field, allFields, forceShowErrors, uniqueFieldCount, availableModules, onUpdate, onUpdateSettings, onDuplicate, onDelete, onClose, onSave, onOpenIconTransfer }: FieldSettingsPanelProps) {
  const settings = field.settings || {};
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showHelp, setShowHelp] = useState(!!settings.helpText);

  const errors = useMemo(() => validateField(field, allFields), [field, allFields]);

  const markTouched = (fieldName: string) => setTouched(prev => ({ ...prev, [fieldName]: true }));

  const showError = (fieldName: string) => touched[fieldName] || !!forceShowErrors;

  React.useEffect(() => {
    setTouched({});
    setShowHelp(!!field.settings?.helpText);
  }, [field.id]);

  const renderTypeSpecificSettings = () => {
    switch (field.type) {
      case 'text':
        return (
          <SettingRow label="Número de caracteres permitido" required helper="Máx. 255 caracteres">
            <InputNumber min={1} max={255} value={settings.maxLength ?? 120}
              onChange={v => onUpdateSettings({ maxLength: v ?? 120 })} style={{ width: '100%', borderRadius: 8, height: 44 }} />
          </SettingRow>
        );
      case 'textarea':
        return (
          <SettingRow label="Longitud máxima" helper="Máx. 2,000 caracteres.">
            <InputNumber min={1} max={2000} value={settings.maxLength ?? 500}
              onChange={v => onUpdateSettings({ maxLength: v ?? 500 })} style={{ width: '100%', borderRadius: 8, height: 44 }} />
          </SettingRow>
        );
      case 'number': {
        const fmt = settings.format || 'entero';
        return (
          <>
            <SettingRow label="Tipo de número">
              <Radio.Group value={fmt === 'decimal' ? 'decimal' : 'entero'} onChange={e => onUpdateSettings({ format: e.target.value })}
                style={{ display: 'flex', gap: 16 }}>
                <Radio value="entero" style={{ fontSize: 14 }}>Entero</Radio>
                <Radio value="decimal" style={{ fontSize: 14 }}>Decimal</Radio>
              </Radio.Group>
            </SettingRow>
            <SettingRow label="Máx. dígitos" helper="Dígitos incluyendo decimales">
              <InputNumber min={1} max={18} value={settings.maxDigits ?? 9} onChange={v => onUpdateSettings({ maxDigits: v ?? 9 })}
                style={{ width: '100%', borderRadius: 8, height: 44 }} />
            </SettingRow>
            {fmt === 'decimal' && (
              <SettingRow label="Número de decimales">
                <Select value={settings.decimals ?? 2} onChange={v => onUpdateSettings({ decimals: v })} style={{ width: '100%' }}
                  options={[
                    { value: 0, label: '0' }, { value: 1, label: '1' }, { value: 2, label: '2' },
                    { value: 3, label: '3' }, { value: 4, label: '4' },
                  ]} />
              </SettingRow>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Checkbox checked={!!settings.allowNegative} onChange={e => onUpdateSettings({ allowNegative: e.target.checked })}
                style={{ marginBottom: 0 }} data-testid="checkbox-allow-negative">
                <Text style={{ fontSize: 14, color: '#344054' }}>No permitir números negativos</Text>
              </Checkbox>
              <Checkbox checked={!!settings.showSeparator} onChange={e => onUpdateSettings({ showSeparator: e.target.checked })}
                style={{ marginBottom: 0 }} data-testid="checkbox-show-separator">
                <Text style={{ fontSize: 14, color: '#344054' }}>Mostrar con separador de miles</Text>
                <Tooltip title="El formato (separadores) puede variar según preferencias del sistema.">
                  <span style={{ marginLeft: 4, color: '#98A2B3', cursor: 'help' }}><QuestionCircleOutlined style={{ fontSize: 14 }} /></span>
                </Tooltip>
              </Checkbox>
            </div>
          </>
        );
      }
      case 'currency':
        return (
          <>
            <SettingRow label="Máx. dígitos">
              <InputNumber min={1} max={18} value={settings.maxDigits ?? 16} onChange={v => onUpdateSettings({ maxDigits: v ?? 16 })}
                style={{ width: '100%', borderRadius: 8, height: 44 }} />
            </SettingRow>
            <SettingRow label="Número de decimales">
              <Select value={settings.decimals ?? 2} onChange={v => onUpdateSettings({ decimals: v })} style={{ width: '100%' }}
                options={[
                  { value: 0, label: '0' }, { value: 1, label: '1' }, { value: 2, label: '2' },
                  { value: 3, label: '3' }, { value: 4, label: '4' },
                ]} />
            </SettingRow>
            <SettingRow label="Redondeo">
              <Select value={settings.rounding || 'normal'} onChange={v => onUpdateSettings({ rounding: v })} style={{ width: '100%' }}
                options={[
                  { value: 'normal', label: 'Normal' },
                  { value: 'none', label: 'Sin redondeo' },
                  { value: 'up', label: 'Redondeo arriba' },
                  { value: 'down', label: 'Redondeo abajo' },
                ]} />
            </SettingRow>
            <Checkbox checked={!!settings.allowNegative} onChange={e => onUpdateSettings({ allowNegative: e.target.checked })}
              style={{ marginBottom: 0 }} data-testid="checkbox-currency-allow-negative">
              <Text style={{ fontSize: 14, color: '#344054' }}>No permitir números negativos</Text>
            </Checkbox>
          </>
        );
      case 'percentage':
        return (
          <>
            <SettingRow label="Número de decimales">
              <Select value={settings.decimals ?? 0} onChange={v => onUpdateSettings({ decimals: v })} style={{ width: '100%' }}
                options={[
                  { value: 0, label: '0' }, { value: 1, label: '1' }, { value: 2, label: '2' },
                  { value: 3, label: '3' }, { value: 4, label: '4' },
                ]} />
            </SettingRow>
          </>
        );
      case 'measure':
      case 'distance':
        return null;
      case 'select':
      case 'radio':
        return (
          <>
            <SettingRow label="Opciones">
              <SortableOptionsList options={field.options || []} onChange={vals => onUpdate({ options: vals })} />
              <ValidationMessage message={errors.options} type="warning" />
            </SettingRow>
          </>
        );
      case 'multiselect':
        return (
          <SettingRow label="Opciones">
            <SortableOptionsList options={field.options || []} onChange={vals => onUpdate({ options: vals })} />
            <ValidationMessage message={errors.options} type="warning" />
          </SettingRow>
        );
      case 'email':
        return null;
      case 'phone':
        return (
          <>
            <SettingRow label="País por defecto">
              <Select value={settings.countryDefault || 'MX'} onChange={v => onUpdateSettings({ countryDefault: v })} style={{ width: '100%' }}
                options={[
                  { value: 'MX', label: '🇲🇽 México (+52)' },
                  { value: 'US', label: '🇺🇸 Estados Unidos (+1)' },
                  { value: 'CO', label: '🇨🇴 Colombia (+57)' },
                  { value: 'AR', label: '🇦🇷 Argentina (+54)' },
                  { value: 'ES', label: '🇪🇸 España (+34)' },
                  { value: 'CL', label: '🇨🇱 Chile (+56)' },
                  { value: 'PE', label: '🇵🇪 Perú (+51)' },
                  { value: 'BR', label: '🇧🇷 Brasil (+55)' },
                ]} />
            </SettingRow>
            <Checkbox checked={!!settings.allowExtension} onChange={e => onUpdateSettings({ allowExtension: e.target.checked })} style={{ marginBottom: 0 }}>
              <Text style={{ fontSize: 14, color: '#344054' }}>Permitir extensión</Text>
            </Checkbox>
          </>
        );
      case 'url':
        return (
          <SettingRow label="Longitud máxima" helper="Máx. 450 caracteres">
            <InputNumber min={1} max={450} value={settings.maxLength ?? 450}
              onChange={v => onUpdateSettings({ maxLength: v ?? 450 })} style={{ width: '100%', borderRadius: 8, height: 44 }} />
          </SettingRow>
        );
      case 'date':
      case 'datetime':
        return null;
      case 'checkbox':
      case 'location':
      case 'file':
      case 'image':
        return null;
      case 'autonumber_field':
        return (
          <>
            <SettingRow label="Prefijo">
              <Input value={settings.autoPrefix ?? ''} onChange={e => onUpdateSettings({ autoPrefix: e.target.value })}
                placeholder="Ej. REG-" style={{ borderRadius: 8, height: 44, fontSize: 14 }} />
            </SettingRow>
            <SettingRow label="Sufijo">
              <Input value={settings.autoSuffix ?? ''} onChange={e => onUpdateSettings({ autoSuffix: e.target.value })}
                placeholder="Ej. -2026" style={{ borderRadius: 8, height: 44, fontSize: 14 }} />
            </SettingRow>
            <SettingRow label="Número inicial" required>
              <InputNumber min={1} value={settings.autoStart ?? 1} onChange={v => onUpdateSettings({ autoStart: v ?? 1 })}
                style={{ width: '100%', borderRadius: 8, height: 44 }} />
            </SettingRow>
            <div style={{ background: '#F0F5FF', borderRadius: 8, padding: '10px 14px', marginBottom: 16 }}>
              <Text style={{ fontSize: 13, color: '#1D4ED8' }}>
                Vista previa: {settings.autoPrefix || ''}{String(settings.autoStart ?? 1).padStart(4, '0')}{settings.autoSuffix || ''}
              </Text>
            </div>
          </>
        );
      case 'long_number':
        return (
          <>
            <div style={{ background: '#F0F5FF', borderRadius: 8, padding: '10px 14px', marginBottom: 16 }}>
              <Text style={{ fontSize: 13, color: '#1D4ED8' }}>
                Entero largo: soporta valores hasta 18 dígitos sin pérdida de precisión.
              </Text>
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: 500, color: '#344054', display: 'block', marginBottom: 8 }}>Mínimo</Text>
                  <InputNumber value={settings.min} onChange={v => onUpdateSettings({ min: v ?? undefined })} style={{ width: '100%', borderRadius: 8, height: 44 }} />
                </div>
                <div style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: 500, color: '#344054', display: 'block', marginBottom: 8 }}>Máximo</Text>
                  <InputNumber value={settings.max} onChange={v => onUpdateSettings({ max: v ?? undefined })} style={{ width: '100%', borderRadius: 8, height: 44 }} />
                </div>
              </div>
            </div>
          </>
        );
      case 'user_ref':
        return (
          <Checkbox checked={!!settings.multipleUsers} onChange={e => onUpdateSettings({ multipleUsers: e.target.checked })} style={{ marginBottom: 0 }}>
            <Text style={{ fontSize: 14, color: '#344054' }}>Permitir múltiples usuarios</Text>
          </Checkbox>
        );
      case 'related_module':
        return (
          <RelatedModuleSettings
            settings={settings}
            availableModules={availableModules}
            onUpdateSettings={onUpdateSettings}
            forceShowErrors={forceShowErrors}
          />
        );
      case 'icon_picker': {
        const selectedIcons = (field.options || []).filter(o => ICON_MAP[o]);
        const iconMode = field.settings?.iconMode || (selectedIcons.length === 0 || selectedIcons.length === ALL_ICON_KEYS.length ? 'all' : 'custom');
        return (
          <>
            <SettingRow label="Iconos">
              <Select
                value={iconMode}
                onChange={(mode: string) => {
                  onUpdateSettings({ iconMode: mode });
                  if (mode === 'all') {
                    onUpdate({ options: [...ALL_ICON_KEYS] });
                  }
                }}
                style={{ width: '100%' }}
                options={[
                  { value: 'all', label: 'Todos' },
                  { value: 'custom', label: 'Personalizado' },
                ]}
              />
            </SettingRow>
            {iconMode === 'custom' && (
              <>
                <SettingRow label="Seleccionar iconos">
                  <div
                    onClick={() => {
                      onOpenIconTransfer?.(selectedIcons);
                    }}
                    data-testid="button-open-icon-transfer"
                    style={{
                      width: '100%', height: 36, padding: '4px 8px', borderRadius: 8,
                      border: '1px solid #d9d9d9', cursor: 'pointer', display: 'flex',
                      alignItems: 'center', gap: 4, overflow: 'hidden',
                      background: '#fff', fontSize: 13,
                      transition: 'border-color 0.2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#2F54EB'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#d9d9d9'; }}
                  >
                    {selectedIcons.length > 0 ? (() => {
                      const maxVisible = 4;
                      const visible = selectedIcons.slice(0, maxVisible);
                      const remaining = selectedIcons.length - maxVisible;
                      return (
                        <>
                          {visible.map(key => {
                            const iconInfo = ICON_MAP[key];
                            if (!iconInfo) return null;
                            const IconComp = iconInfo.component;
                            return (
                              <AntTag key={key} style={{ display: 'inline-flex', alignItems: 'center', gap: 3, borderRadius: 5, padding: '1px 6px', margin: 0, fontSize: 11, lineHeight: '20px', flexShrink: 0 }}>
                                <IconComp size={11} color="#667085" />
                                {iconInfo.label}
                              </AntTag>
                            );
                          })}
                          {remaining > 0 && (
                            <AntTag style={{ borderRadius: 5, padding: '1px 6px', margin: 0, fontSize: 11, lineHeight: '20px', flexShrink: 0, background: '#F2F4F7', color: '#475467' }}>
                              +{remaining}
                            </AntTag>
                          )}
                        </>
                      );
                    })() : (
                      <span style={{ color: '#bfbfbf' }}>Seleccionar iconos...</span>
                    )}
                  </div>
                </SettingRow>
              </>
            )}
          </>
        );
      }
      default:
        return null;
    }
  };

  const isNameIdField = field.id === 'sys_name_id';
  const isDescriptionField = field.id === 'sys_description';
  const isSystemField = isNameIdField || isDescriptionField;
  const fieldTypeLabel = FIELD_TYPE_LABELS[field.type] || field.type;

  const renderHeader = () => {
    const title = isNameIdField ? 'Nombre / ID' : `Propiedades del campo — ${fieldTypeLabel}`;
    return (
      <div style={{ flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Text strong style={{ fontSize: 18, color: '#1D2939' }}>{title}</Text>
          </div>
          <CloseOutlined onClick={onClose} style={{ fontSize: 14, color: '#667085', cursor: 'pointer', padding: 4 }} data-testid="btn-close-field-settings" />
        </div>
        <Divider style={{ margin: '16px 0 0' }} />
      </div>
    );
  };

  const renderFooter = () => (
    <div style={{ flexShrink: 0 }}>
      <Divider style={{ margin: '0' }} />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 24px' }}>
        <Button onClick={onClose} style={{ borderRadius: 6, height: 32, fontSize: 14 }} data-testid="btn-cancel-field">Cancelar</Button>
        <Button type="primary" onClick={onSave || onClose} style={{ borderRadius: 6, height: 32, fontSize: 14, background: '#2F54EB' }} data-testid="btn-save-field">Guardar</Button>
      </div>
    </div>
  );

  if (isNameIdField) {
    const namingMode = settings.namingMode || 'manual';
    const hasRecords = (field as any)._recordCount > 0;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {renderHeader()}
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '20px 24px' }}>
          <SettingRow label="Nombre del campo" required>
            <Input
              value={settings.nameFieldLabel ?? 'Nombre'}
              onChange={e => onUpdateSettings({ nameFieldLabel: e.target.value })}
              placeholder="Ej. Nombre, Título, Razón social"
              style={{ borderRadius: 8, height: 44, fontSize: 14 }}
              data-testid="input-name-field-label"
            />
          </SettingRow>

          <SettingRow label="Modo de identificación">
            <Radio.Group
              value={namingMode}
              onChange={e => onUpdateSettings({ namingMode: e.target.value })}
              size="small"
              disabled={hasRecords}
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <Radio value="manual" data-testid="radio-naming-manual" style={{ fontSize: 14, lineHeight: '28px' }}>
                <span style={{ fontSize: 14 }}>Por nombre</span>
              </Radio>
              <Radio value="autonumber" data-testid="radio-naming-autonumber" style={{ fontSize: 14 }}>
                <span style={{ fontSize: 14 }}>Autonumeración</span>
              </Radio>
              <div style={{ fontSize: 12, color: '#667085', fontWeight: 400, lineHeight: '18px', paddingLeft: 22, marginTop: -4 }}>El ID numérico se asignará automáticamente y permanecerá oculto en el formulario de nuevo registro.</div>
            </Radio.Group>
          </SettingRow>

          {hasRecords && (
            <div style={{ background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 8, padding: '10px 14px', marginBottom: 16 }}>
              <Text style={{ fontSize: 13, color: '#C2410C' }}>No se puede cambiar el modo porque ya existen registros.</Text>
            </div>
          )}

          {namingMode === 'manual' && (
            <>
              <SettingRow label="Longitud máxima">
                <InputNumber
                  min={1} max={255}
                  value={settings.maxLength ?? 120}
                  onChange={v => onUpdateSettings({ maxLength: v ?? 120 })}
                  style={{ width: '100%', borderRadius: 8, height: 44 }}
                  data-testid="input-name-max-length"
                />
                <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginTop: 4 }}>Máx. 255 caracteres.</Text>
              </SettingRow>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                <Checkbox
                  checked={!!settings.allowDuplicates}
                  onChange={e => onUpdateSettings({ allowDuplicates: e.target.checked })}
                  data-testid="checkbox-allow-duplicates"
                >
                  <Text style={{ fontSize: 14, color: '#344054' }}>Permitir nombres duplicados</Text>
                </Checkbox>
              </div>
            </>
          )}

          {namingMode === 'autonumber' && (
            <>
              <SettingRow label="Prefijo">
                <Input value={settings.autoPrefix ?? ''} onChange={e => onUpdateSettings({ autoPrefix: e.target.value })}
                  placeholder="Ej. REG-" style={{ borderRadius: 8, height: 44, fontSize: 14 }} disabled={hasRecords} />
              </SettingRow>
              <SettingRow label="Sufijo">
                <Input value={settings.autoSuffix ?? ''} onChange={e => onUpdateSettings({ autoSuffix: e.target.value })}
                  placeholder="Ej. -2026" style={{ borderRadius: 8, height: 44, fontSize: 14 }} disabled={hasRecords} />
              </SettingRow>
              <SettingRow label="Número inicial" required>
                <InputNumber min={1} value={settings.autoStart ?? 1} onChange={v => onUpdateSettings({ autoStart: v ?? 1 })}
                  style={{ width: '100%', borderRadius: 8, height: 44 }} disabled={hasRecords} />
              </SettingRow>
              <div style={{ background: '#F0F5FF', borderRadius: 8, padding: '10px 14px', marginBottom: 16 }}>
                <Text style={{ fontSize: 13, color: '#1D4ED8' }}>
                  Vista previa: {settings.autoPrefix || ''}{String(settings.autoStart ?? 1).padStart(4, '0')}{settings.autoSuffix || ''}
                </Text>
              </div>
            </>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Checkbox checked={showHelp} onChange={e => { setShowHelp(e.target.checked); if (!e.target.checked) onUpdateSettings({ helpText: '' }); }}
              data-testid="checkbox-show-help">
              <Text style={{ fontSize: 14, color: '#344054' }}>Mostrar ayuda</Text>
            </Checkbox>
          </div>
          {showHelp && (
            <div style={{ marginTop: 8 }}>
              <Input value={settings.helpText || ''} onChange={e => onUpdateSettings({ helpText: e.target.value })}
                placeholder="Texto de ayuda para el usuario" style={{ borderRadius: 8, height: 44, fontSize: 14 }} />
            </div>
          )}
        </div>
        {renderFooter()}
      </div>
    );
  }

  const supportsNoDuplicates = ['text', 'number', 'currency', 'email', 'phone', 'url', 'long_number'].includes(field.type);
  const noDuplicatesDisabled = !field.noDuplicates && uniqueFieldCount >= 2;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
      {renderHeader()}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '20px 24px' }}>
        <SettingRow label="Nombre del campo" required>
          <Input value={field.label}
            maxLength={60}
            placeholder="Nombre del campo"
            status={showError('label') && errors.label ? 'error' : undefined}
            onChange={e => {
              const newLabel = e.target.value;
              const updates: Partial<FieldDefinition> = { label: newLabel };
              if (!field.key || field.key === generateKey(field.label)) {
                updates.key = generateKey(newLabel);
              }
              onUpdate(updates);
            }}
            onBlur={() => markTouched('label')}
            data-testid="input-field-label-setting" style={{ borderRadius: 8, height: 40, fontSize: 14 }} />
          {showError('label') && <ValidationMessage message={errors.label} />}
        </SettingRow>

        {renderTypeSpecificSettings()}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
          {field.type === 'checkbox' && (
            <Checkbox checked={!!settings.defaultValue} onChange={e => onUpdateSettings({ defaultValue: e.target.checked })}
              style={{ marginBottom: 0 }} data-testid="checkbox-default-value">
              <Text style={{ fontSize: 14, color: '#344054' }}>Activado por defecto</Text>
            </Checkbox>
          )}

          {(field.type === 'file' || field.type === 'image') && (
            <Checkbox checked={!!settings.allowMultiple} onChange={e => onUpdateSettings({ allowMultiple: e.target.checked })}
              style={{ marginBottom: 0 }} data-testid="checkbox-allow-multiple">
              <span style={{ fontSize: 14, color: '#344054' }}>Subir múltiples archivos (Max. 5 Archivos)</span>
              <Tooltip title="El límite total de peso es 20 MB por archivo">
                <span style={{ marginLeft: 4, color: '#98A2B3', cursor: 'help' }}>
                  <QuestionCircleOutlined style={{ fontSize: 14 }} />
                </span>
              </Tooltip>
            </Checkbox>
          )}

          {field.type === 'textarea' && (
            <Checkbox checked={!!settings.showCharCount} onChange={e => onUpdateSettings({ showCharCount: e.target.checked })}
              style={{ marginBottom: 0 }} data-testid="checkbox-show-char-count">
              <Text style={{ fontSize: 14, color: '#344054' }}>Mostrar contador de caracteres</Text>
            </Checkbox>
          )}

          {(field.type === 'select' || field.type === 'radio' || field.type === 'multiselect') && (
            <Checkbox checked={!!settings.alphabetical} onChange={e => onUpdateSettings({ alphabetical: e.target.checked })}
              style={{ marginBottom: 0 }} data-testid="checkbox-alphabetical">
              <Text style={{ fontSize: 14, color: '#344054' }}>Orden alfabético</Text>
            </Checkbox>
          )}

          <Checkbox checked={field.required} onChange={e => onUpdate({ required: e.target.checked })}
            style={{ marginBottom: 0 }} data-testid="checkbox-required">
            <Text style={{ fontSize: 14, color: '#344054' }}>Requerido</Text>
          </Checkbox>

          {supportsNoDuplicates && (
            <Tooltip title={noDuplicatesDisabled ? 'Máximo 2 campos únicos por módulo.' : ''}>
              <Checkbox checked={!!field.noDuplicates} disabled={noDuplicatesDisabled}
                onChange={e => onUpdate({ noDuplicates: e.target.checked })}
                style={{ marginBottom: 0 }} data-testid="checkbox-no-duplicates">
                <Text style={{ fontSize: 14, color: '#344054' }}>No permitir valores duplicados</Text>
              </Checkbox>
            </Tooltip>
          )}

          <Checkbox checked={showHelp} onChange={e => { setShowHelp(e.target.checked); if (!e.target.checked) onUpdateSettings({ helpText: '' }); }}
            style={{ marginBottom: 0 }} data-testid="checkbox-show-help">
            <Text style={{ fontSize: 14, color: '#344054' }}>Mostrar ayuda</Text>
          </Checkbox>
        </div>

        {showHelp && (
          <div style={{ marginTop: 12 }}>
            <Input value={settings.helpText || ''} onChange={e => onUpdateSettings({ helpText: e.target.value })}
              placeholder="Texto de ayuda para el usuario" style={{ borderRadius: 8, height: 44, fontSize: 14 }} />
          </div>
        )}
      </div>
      {renderFooter()}
    </div>
  );
}

function SettingRow({ label, required, helper, children }: { label: string; required?: boolean; helper?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <Text style={{ fontSize: 14, fontWeight: 500, color: '#344054', display: 'block', marginBottom: 8 }}>
        {required && <span style={{ color: '#F04438', marginRight: 4 }}>*</span>}{label}
      </Text>
      {children}
      {helper && (
        <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginTop: 4 }}>{helper}</Text>
      )}
    </div>
  );
}

interface RelatedListSettingsPanelProps {
  relatedList: RelatedListDefinition;
  availableModules: CustomModuleData[];
  forceShowErrors?: boolean;
  onUpdate: (updates: Partial<RelatedListDefinition>) => void;
  onDelete: () => void;
  onClose: () => void;
}

function RelatedListSettingsPanel({ relatedList, availableModules, forceShowErrors, onUpdate, onDelete, onClose }: RelatedListSettingsPanelProps) {
  const { templates, fetchTemplates } = useCustomModulesStore();

  const sourceModuleTemplates = relatedList.sourceModuleId
    ? (templates[relatedList.sourceModuleId] || [])
    : [];

  React.useEffect(() => {
    if (relatedList.sourceModuleId && !templates[relatedList.sourceModuleId]) {
      fetchTemplates(relatedList.sourceModuleId);
    }
  }, [relatedList.sourceModuleId]);

  const sourceFields = useMemo(() => {
    if (sourceModuleTemplates.length === 0) return [];
    const tmpl = sourceModuleTemplates.find(t => t.isActive) || sourceModuleTemplates[0];
    if (tmpl.sections && tmpl.sections.length > 0) {
      return tmpl.sections.flatMap(s => s.fields.filter(f => !f.locked));
    }
    return (tmpl.fields || []).filter(f => !f.locked);
  }, [sourceModuleTemplates]);

  const lookupFields = sourceFields;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
      <div style={{ flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 0' }}>
          <Text strong style={{ fontSize: 18, color: '#1D2939' }}>Lista relacionada</Text>
          <CloseOutlined onClick={onClose} style={{ fontSize: 14, color: '#667085', cursor: 'pointer', padding: 4 }} />
        </div>
        <Divider style={{ margin: '16px 0 0' }} />
      </div>

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '20px 24px' }}>
        <SettingRow label="Título" required>
          <Input value={relatedList.title}
            status={forceShowErrors && !relatedList.title?.trim() ? 'error' : undefined}
            onChange={e => onUpdate({ title: e.target.value })}
            data-testid="input-related-list-title"
            style={{ borderRadius: 8, height: 44, fontSize: 14 }} />
          {forceShowErrors && !relatedList.title?.trim() && <ValidationMessage message="El título es obligatorio" />}
        </SettingRow>

        <SettingRow label="Módulo origen" required>
          <Select
            style={{ width: '100%' }}
            status={forceShowErrors && !relatedList.sourceModuleId ? 'error' : undefined}
            value={relatedList.sourceModuleId || undefined}
            onChange={v => onUpdate({ sourceModuleId: v, sourceFieldKey: '', displayColumns: [], sortBy: undefined, sortDir: undefined })}
            placeholder="Seleccionar módulo..."
            data-testid="select-related-list-module"
            options={availableModules.map(m => ({ label: m.moduleName, value: m.id }))}
          />
          {forceShowErrors && !relatedList.sourceModuleId && <ValidationMessage message="Selecciona un módulo origen" />}
        </SettingRow>

        {relatedList.sourceModuleId && (
          <>
            <SettingRow label="Campo de búsqueda (lookup)" required>
              <Select
                style={{ width: '100%' }}
                status={forceShowErrors && !relatedList.sourceFieldKey ? 'error' : undefined}
                value={relatedList.sourceFieldKey || undefined}
                onChange={v => onUpdate({ sourceFieldKey: v })}
                placeholder="Campo que referencia este registro..."
                data-testid="select-related-list-field"
                options={lookupFields.map(f => ({ label: f.label || f.key, value: f.key }))}
                notFoundContent={<Text style={{ fontSize: 12, color: '#98A2B3' }}>Sin campos disponibles</Text>}
              />
              {forceShowErrors && !relatedList.sourceFieldKey && <ValidationMessage message="Selecciona el campo de búsqueda" />}
            </SettingRow>

            <SettingRow label="Columnas a mostrar">
              <Select
                mode="multiple"
                style={{ width: '100%' }}
                value={relatedList.displayColumns}
                onChange={v => onUpdate({ displayColumns: v })}
                placeholder="Seleccionar columnas..."
                data-testid="select-related-list-columns"
                options={sourceFields.map(f => ({ label: f.label || f.key, value: f.key }))}
              />
            </SettingRow>

            <SettingRow label="Ordenar por">
              <Select
                allowClear
                style={{ width: '100%' }}
                value={relatedList.sortBy || undefined}
                onChange={v => onUpdate({ sortBy: v || undefined })}
                placeholder="Campo de ordenamiento..."
                options={sourceFields.map(f => ({ label: f.label || f.key, value: f.key }))}
              />
            </SettingRow>

            {relatedList.sortBy && (
              <SettingRow label="Dirección">
                <Select
                  style={{ width: '100%' }}
                  value={relatedList.sortDir || 'asc'}
                  onChange={v => onUpdate({ sortDir: v })}
                  options={[{ label: 'Ascendente', value: 'asc' }, { label: 'Descendente', value: 'desc' }]}
                />
              </SettingRow>
            )}

            <SettingRow label="Registros por página">
              <InputNumber
                min={5}
                max={50}
                value={relatedList.pageSize}
                onChange={v => onUpdate({ pageSize: v ?? 10 })}
                style={{ width: '100%', borderRadius: 8, height: 44 }}
              />
            </SettingRow>
          </>
        )}

        <Button danger icon={<DeleteOutlined />} block onClick={onDelete} style={{ borderRadius: 6, height: 32, fontSize: 14, marginTop: 8 }}>
          Eliminar lista relacionada
        </Button>
      </div>

      <div style={{ flexShrink: 0 }}>
        <Divider style={{ margin: '0' }} />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 24px' }}>
          <Button onClick={onClose} style={{ borderRadius: 6, height: 32, fontSize: 14 }}>Cancelar</Button>
          <Button type="primary" onClick={onClose} style={{ borderRadius: 6, height: 32, fontSize: 14, background: '#2F54EB' }}>Guardar</Button>
        </div>
      </div>
    </div>
  );
}

function FieldVisibilityModal({
  open,
  field,
  onClose,
  onSave,
}: {
  open: boolean;
  field: FieldDefinition | null;
  onClose: () => void;
  onSave: (permissions: Record<string, 'read_write' | 'read_only' | 'hidden'>) => void;
}) {
  const [perms, setPerms] = useState<Record<string, 'read_write' | 'read_only' | 'hidden'>>({});

  React.useEffect(() => {
    if (field && open) {
      const initial: Record<string, 'read_write' | 'read_only' | 'hidden'> = {};
      PROFILES.forEach(p => {
        initial[p] = field.permissions?.[p] || 'read_write';
      });
      setPerms(initial);
    }
  }, [field, open]);

  if (!field) return null;

  const setAllTo = (value: 'read_write' | 'read_only' | 'hidden') => {
    const updated: Record<string, 'read_write' | 'read_only' | 'hidden'> = {};
    PROFILES.forEach(p => { updated[p] = p === 'Administrador' ? 'read_write' : value; });
    setPerms(updated);
  };

  return (
    <Modal
      open={open}
      title={null}
      onCancel={onClose}
      footer={null}
      width={560}
      closable={false}
      centered
      destroyOnClose
      className="field-settings-modal"
      rootClassName="field-settings-modal"
      data-testid="modal-field-visibility"
      styles={{ body: { padding: 0 }, content: { borderRadius: 12, overflow: 'hidden', padding: 0 }, header: { display: 'none' } }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text strong style={{ fontSize: 16, color: '#1D2939' }}>
              Configurar permisos — {field.label || 'Campo'}
            </Text>
            <CloseOutlined onClick={onClose} style={{ fontSize: 14, color: '#98A2B3', cursor: 'pointer' }} />
          </div>
        </div>
        <Divider style={{ margin: 0 }} />

        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '20px 24px' }}>
          <div style={{ border: '1px solid #E4E7EC', borderRadius: 8, overflow: 'hidden' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr 1fr 1fr', background: '#F9FAFB', borderBottom: '1px solid #E4E7EC' }}>
              <div style={{ padding: '10px 14px' }}>
                <Text style={{ fontSize: 12, color: '#667085', fontWeight: 600 }}>Perfiles</Text>
              </div>
              <div style={{ textAlign: 'center', padding: '10px 4px' }}>
                <Text style={{ fontSize: 12, color: '#667085', fontWeight: 600 }}>Lectura/Escritura</Text>
              </div>
              <div style={{ textAlign: 'center', padding: '10px 4px' }}>
                <Text style={{ fontSize: 12, color: '#667085', fontWeight: 600 }}>Lectura</Text>
              </div>
              <div style={{ textAlign: 'center', padding: '10px 4px' }}>
                <Text style={{ fontSize: 12, color: '#667085', fontWeight: 600 }}>No mostrar</Text>
              </div>
            </div>

            {PROFILES.map((profile, idx) => {
              const isAdmin = profile === 'Administrador';
              const isLast = idx === PROFILES.length - 1;
              return (
                <div key={profile} style={{
                  display: 'grid', gridTemplateColumns: '140px 1fr 1fr 1fr',
                  alignItems: 'center', borderBottom: isLast ? 'none' : '1px solid #F2F4F7',
                }}>
                  <div style={{ padding: '10px 14px' }}>
                    <Text strong style={{ fontSize: 13, color: '#344054' }}>{profile}</Text>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <Radio checked={isAdmin || perms[profile] === 'read_write'} disabled={isAdmin}
                      onChange={() => setPerms(prev => ({ ...prev, [profile]: 'read_write' }))} />
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <Radio checked={!isAdmin && perms[profile] === 'read_only'} disabled={isAdmin}
                      onChange={() => setPerms(prev => ({ ...prev, [profile]: 'read_only' }))} />
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <Radio checked={!isAdmin && perms[profile] === 'hidden'} disabled={isAdmin}
                      onChange={() => setPerms(prev => ({ ...prev, [profile]: 'hidden' }))} />
                  </div>
                </div>
              );
            })}
          </div>

          <Text style={{ fontSize: 12, color: '#98A2B3', marginTop: 12, display: 'block' }}>
            Estos permisos controlan la visibilidad y edición del campo por perfil. No afectan la visibilidad de registros del módulo.
          </Text>
        </div>

        <Divider style={{ margin: 0 }} />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 24px' }}>
          <Button onClick={onClose} style={{ borderRadius: 8 }}>Cancelar</Button>
          <Button type="primary" onClick={() => onSave(perms)} style={{ borderRadius: 8, background: '#2F54EB' }}>Guardar</Button>
        </div>
      </div>
    </Modal>
  );
}

export interface TemplateBuilderProps {
  initialSections?: SectionDefinition[];
  initialRelatedLists?: RelatedListDefinition[];
  initialUnusedFields?: FieldDefinition[];
  templateName: string;
  templateDescription?: string;
  onSave: (sections: SectionDefinition[], name: string, description: string, relatedLists: RelatedListDefinition[], variant?: string, unusedFields?: FieldDefinition[]) => void;
  onCancel: () => void;
  saveLabel?: string;
  headerTitle?: string;
  headerSubtitle?: string;
  currentModuleId?: string;
  availableModules?: CustomModuleData[];
  initialVariant?: string;
  onRename?: () => void;
  onDeactivate?: () => void;
  onDelete?: () => void;
  isEditing?: boolean;
}

const rluid = () => `rl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const TemplateBuilder: React.FC<TemplateBuilderProps> = ({
  initialSections,
  initialRelatedLists,
  initialUnusedFields,
  templateName: initialName,
  templateDescription: initialDescription,
  onSave,
  onCancel,
  saveLabel = 'Guardar',
  headerTitle,
  headerSubtitle,
  currentModuleId,
  availableModules: availableModulesProp,
  initialVariant,
  onRename,
  onDeactivate,
  onDelete,
  isEditing,
}) => {
  const { modules: storeModules, fetchModules } = useCustomModulesStore();
  const [relatedLists, setRelatedLists] = useState<RelatedListDefinition[]>(initialRelatedLists || []);
  const [selectedRelatedListId, setSelectedRelatedListId] = useState<string | null>(null);

  const availableModules = (availableModulesProp || storeModules).filter(
    m => m.status === 'ACTIVE' && m.id !== currentModuleId
  );

  React.useEffect(() => {
    if (storeModules.length === 0) fetchModules();
  }, []);

  const [sections, setSections] = useState<SectionDefinition[]>(() => {
    let initial = initialSections && initialSections.length > 0
      ? initialSections.filter(s => s.id !== 'section_system').map(s => ({
          ...s,
          id: s.id || uid(),
          name: s.name || (s as any).title || 'General',
          fields: s.fields.map((f, i) => ({
            ...f,
            id: f.id || `field_${f.key || i}_${uid()}`,
          })),
        }))
      : [];
    if (initial.length > 0) {
      const firstSection = initial[0];
      if (currentModuleId === 'sys_devices') {
        initial.forEach(s => { s.fields = s.fields.filter(f => f.id !== 'sys_name_id'); });
        const allFields = initial.flatMap(s => s.fields);
        initial.forEach(s => {
          s.fields = s.fields.map(f =>
            (f.id === 'sys_manufacturer' || f.key === 'manufacturer') ? { ...f, id: 'sys_manufacturer', locked: true } :
            (f.id === 'sys_model' || f.key === 'model') ? { ...f, id: 'sys_model', locked: true } :
            (f.id === 'sys_identifier' || f.key === 'identifier') ? { ...f, id: 'sys_identifier', locked: true } :
            (f.id === 'sys_phone' || f.key === 'phone') ? { ...f, id: 'sys_phone', semiLocked: 'toggle-required-only' as const } :
            (f.id === 'sys_password' || f.key === 'password') ? { ...f, id: 'sys_password', semiLocked: 'toggle-required-only' as const } : f
          );
        });
        const hasMfr = allFields.some(f => f.id === 'sys_manufacturer' || f.key === 'manufacturer');
        const hasModel = allFields.some(f => f.id === 'sys_model' || f.key === 'model');
        const hasIdentifier = allFields.some(f => f.id === 'sys_identifier' || f.key === 'identifier');
        const hasPhone = allFields.some(f => f.id === 'sys_phone' || f.key === 'phone');
        const hasPassword = allFields.some(f => f.id === 'sys_password' || f.key === 'password');
        if (!hasMfr) firstSection.fields.unshift({ ...DEVICE_MANUFACTURER_FIELD });
        if (!hasModel) {
          const mfrIdx = firstSection.fields.findIndex(f => f.id === 'sys_manufacturer');
          firstSection.fields.splice(mfrIdx + 1, 0, { ...DEVICE_MODEL_FIELD });
        }
        if (!hasIdentifier) firstSection.fields.push({ ...DEVICE_IDENTIFIER_FIELD });
        if (!hasPhone) firstSection.fields.push({ ...DEVICE_PHONE_FIELD });
        if (!hasPassword) firstSection.fields.push({ ...DEVICE_PASSWORD_FIELD });
      } else {
        const hasNameId = firstSection.fields.some(f => f.id === 'sys_name_id');
        if (!hasNameId) {
          initial = [{ ...firstSection, fields: [{ ...NAME_ID_FIELD, settings: { ...NAME_ID_FIELD.settings } }, ...firstSection.fields] }, ...initial.slice(1)];
        }
      }
    } else {
      if (currentModuleId === 'sys_devices') {
        initial = [{ id: uid(), name: 'General', order: 0, fields: [{ ...DEVICE_MANUFACTURER_FIELD }, { ...DEVICE_MODEL_FIELD }, { ...DEVICE_IDENTIFIER_FIELD }, { ...DESCRIPTION_FIELD, settings: { ...DESCRIPTION_FIELD.settings } }, { ...DEVICE_PHONE_FIELD }, { ...DEVICE_PASSWORD_FIELD }], columns: 2 }];
      } else {
        initial = [{ id: uid(), name: 'Información general', order: 0, fields: [{ ...NAME_ID_FIELD, settings: { ...NAME_ID_FIELD.settings } }, { ...DESCRIPTION_FIELD, settings: { ...DESCRIPTION_FIELD.settings } }], columns: 2 }];
      }
    }
    return [...initial, { ...SYSTEM_SECTION, fields: [...SYSTEM_SECTION.fields] }];
  });

  const [unusedFields, setUnusedFields] = useState<FieldDefinition[]>(initialUnusedFields || []);

  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription || '');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [showCatalogSearch, setShowCatalogSearch] = useState(false);
  const [permissionsModalField, setPermissionsModalField] = useState<{ field: FieldDefinition; sectionId: string } | null>(null);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [recentTypes] = useState<string[]>([]);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [unusedCollapsed, setUnusedCollapsed] = useState(true);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showLimitsModal, setShowLimitsModal] = useState(false);
  const [showIconTransferModal, setShowIconTransferModal] = useState(false);
  const [iconTransferTempKeys, setIconTransferTempKeys] = useState<string[]>([]);
  const isResizingRef = useRef(false);
  const resizeStartRef = useRef({ x: 0, width: 0 });
  const userResizedRef = useRef(hasCustomWidth());

  const [panelWidth, setPanelWidth] = useState(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
    if (vw < MOBILE_BREAKPOINT) return 0;
    if (userResizedRef.current) return Math.max(RESIZE_MIN, Math.min(RESIZE_MAX, getStoredPanelWidth()));
    return getResponsiveWidth(vw);
  });
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT : false);

  useEffect(() => {
    const onResize = () => {
      const vw = window.innerWidth;
      const mobile = vw < MOBILE_BREAKPOINT;
      setIsMobile(mobile);
      if (mobile) {
        setPanelWidth(0);
      } else if (!isResizingRef.current) {
        if (userResizedRef.current) {
          const stored = getStoredPanelWidth();
          setPanelWidth(Math.max(RESIZE_MIN, Math.min(RESIZE_MAX, stored)));
        } else {
          setPanelWidth(getResponsiveWidth(vw));
        }
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
    resizeStartRef.current = { x: e.clientX, width: panelWidth };
    const onMove = (ev: MouseEvent) => {
      if (!isResizingRef.current) return;
      const delta = ev.clientX - resizeStartRef.current.x;
      const newW = Math.max(RESIZE_MIN, Math.min(RESIZE_MAX, resizeStartRef.current.width + delta));
      setPanelWidth(newW);
    };
    const onUp = () => {
      isResizingRef.current = false;
      userResizedRef.current = true;
      setPanelWidth(prev => { setStoredPanelWidth(prev); return prev; });
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [panelWidth]);

  const trackRecent = useCallback((_type: string) => {
  }, []);

  const [viewportWidth, setViewportWidth] = useState(() => typeof window !== 'undefined' ? window.innerWidth : 1366);

  useEffect(() => {
    const onVwChange = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onVwChange);
    return () => window.removeEventListener('resize', onVwChange);
  }, []);

  const effectivePanelWidth = isMobile ? Math.round(viewportWidth * 0.85) : panelWidth;

  const sectionNameInputRefs = useRef<Record<string, React.RefObject<HTMLInputElement | null>>>({});

  const initialStateRef = useRef(JSON.stringify({
    sections: initialSections,
    name: initialName,
    description: initialDescription || '',
    relatedLists: initialRelatedLists || [],
    variant: initialVariant || 'Crear',
    unusedFields: [] as FieldDefinition[],
  }));

  const hasUnsavedChanges = useMemo(() => {
    const currentState = JSON.stringify({
      sections: sections.filter(s => s.id !== 'section_system'),
      name,
      description,
      relatedLists,
      variant: initialVariant || 'Crear',
      unusedFields,
    });
    return currentState !== initialStateRef.current;
  }, [sections, name, description, relatedLists, unusedFields]);

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [hasUnsavedChanges]);

  useEffect(() => {
    if (hasUnsavedChanges) {
      (window as any).__templateBuilderUnsaved = true;
      (window as any).__templateBuilderShowModal = () => setShowUnsavedModal(true);
    } else {
      delete (window as any).__templateBuilderUnsaved;
      delete (window as any).__templateBuilderShowModal;
    }
    return () => {
      delete (window as any).__templateBuilderUnsaved;
      delete (window as any).__templateBuilderShowModal;
    };
  }, [hasUnsavedChanges]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const selectedField = useMemo(() => {
    if (!selectedFieldId || !selectedSectionId) return null;
    const sec = sections.find(s => s.id === selectedSectionId);
    return sec?.fields.find(f => f.id === selectedFieldId) || null;
  }, [selectedFieldId, selectedSectionId, sections]);

  const allFields = useMemo(() => {
    return sections.flatMap(s => s.fields.filter(f => !f.locked));
  }, [sections]);

  const fieldCount = allFields.length;
  const atLimit = fieldCount >= MAX_FIELDS;
  const nearLimit = fieldCount >= WARN_FIELDS;
  const uniqueFieldCount = useMemo(() => allFields.filter(f => f.noDuplicates).length, [allFields]);

  const FIELD_LIMITS = useMemo(() => {
    const allCountable = [...allFields, ...unusedFields];
    const countType = (types: string[]) => allCountable.filter(f => types.includes(f.type)).length;
    return [
      { label: 'Texto', types: ['text', 'select', 'radio', 'multiselect', 'email', 'phone', 'textarea', 'url', 'autonumber_field'], limit: 200, notes: ['Área de texto: máximo 10', 'Autonumeración: máximo 1 (incluida dentro de Texto)'] },
      { label: 'Número (entero)', types: ['number'], limit: 40 },
      { label: 'Decimal / Porcentaje / Moneda', types: ['currency', 'percentage'], limit: 40 },
      { label: 'Fecha', types: ['date'], limit: 50 },
      { label: 'Fecha y hora', types: ['datetime'], limit: 50 },
      { label: 'Checkbox', types: ['checkbox'], limit: 80 },
      { label: 'Número largo', types: ['long_number'], limit: 35 },
      { label: 'Relación (Lookup)', types: ['related_module'], limit: 5 },
      { label: 'Fórmula', types: ['formula'], limit: 15 },
      { label: 'Ubicación', types: ['location'], limit: 1 },
    ].map(row => ({ ...row, used: countType(row.types) }));
  }, [allFields, unusedFields]);

  const isTypeAtLimit = useCallback((fieldType: string): boolean => {
    const limitRow = FIELD_LIMITS.find(row => row.types.includes(fieldType));
    if (!limitRow) return false;
    return limitRow.used >= limitRow.limit;
  }, [FIELD_LIMITS]);

  const addSection = useCallback(() => {
    const systemIdx = sections.findIndex(s => s.locked);
    const newId = suid();
    const newSec: SectionDefinition = { id: newId, name: 'Nueva sección', order: systemIdx >= 0 ? systemIdx : sections.length, fields: [], columns: 2 };
    if (!sectionNameInputRefs.current[newId]) {
      sectionNameInputRefs.current[newId] = React.createRef();
    }
    setSections(prev => {
      const idx = prev.findIndex(s => s.locked);
      if (idx >= 0) {
        const copy = [...prev];
        copy.splice(idx, 0, newSec);
        return copy;
      }
      return [...prev, newSec];
    });
    setTimeout(() => {
      const input = sectionNameInputRefs.current[newId]?.current;
      if (input) {
        input.focus();
        input.select();
      }
    }, 150);
  }, [sections]);

  const newlyAddedFieldRef = React.useRef<{ fieldId: string; sectionId: string } | null>(null);

  const addFieldToSection = useCallback((sectionId: string, catalogItem: CatalogItem) => {
    if (atLimit) {
      message.warning(`Límite de ${MAX_FIELDS} campos alcanzado`);
      return;
    }
    const newField = createFieldFromCatalog(catalogItem);
    setSections(prev => prev.map(s =>
      s.id === sectionId ? { ...s, fields: [...s.fields, newField] } : s
    ));
    newlyAddedFieldRef.current = { fieldId: newField.id, sectionId };
    setSelectedFieldId(newField.id);
    setSelectedSectionId(sectionId);
  }, [atLimit]);

  const updateSectionName = useCallback((sectionId: string, newName: string) => {
    setSections(prev => prev.map(s => s.id === sectionId ? { ...s, name: newName } : s));
  }, []);

  const updateSectionColumns = useCallback((sectionId: string, cols: 1 | 2) => {
    setSections(prev => prev.map(s => s.id === sectionId ? { ...s, columns: cols } : s));
  }, []);

  const removeFieldToUnused = useCallback((sectionId: string, fieldId: string) => {
    const removedRef: { current: FieldDefinition | null } = { current: null };
    setSections(prev => {
      const sec = prev.find(s => s.id === sectionId);
      const field = sec?.fields.find(f => f.id === fieldId);
      if (field?.locked || field?.semiLocked) return prev;
      if (field) {
        const fieldWithMockCounters = { ...field };
        if (field.key && field.label) {
          const hash = (field.key || '').length + (field.label || '').length;
          if (field.type === 'related_module') {
            fieldWithMockCounters._mockRelationsCount = 1;
            fieldWithMockCounters._mockRecordsWithData = 3;
            fieldWithMockCounters._mockTemplatesCount = 0;
          } else if (hash % 3 === 0) {
            fieldWithMockCounters._mockRecordsWithData = 5;
            fieldWithMockCounters._mockTemplatesCount = 2;
            fieldWithMockCounters._mockRelationsCount = 0;
          } else if (hash % 3 === 1) {
            fieldWithMockCounters._mockRecordsWithData = 0;
            fieldWithMockCounters._mockTemplatesCount = 0;
            fieldWithMockCounters._mockRelationsCount = 0;
          } else {
            fieldWithMockCounters._mockRecordsWithData = 12;
            fieldWithMockCounters._mockTemplatesCount = 0;
            fieldWithMockCounters._mockRelationsCount = 0;
          }
        } else {
          fieldWithMockCounters._mockRecordsWithData = 0;
          fieldWithMockCounters._mockRelationsCount = 0;
          fieldWithMockCounters._mockTemplatesCount = 0;
        }
        removedRef.current = fieldWithMockCounters;
        setUnusedFields(uf => [...uf, fieldWithMockCounters]);
      }
      return prev.map(s =>
        s.id === sectionId ? { ...s, fields: s.fields.filter(f => f.id !== fieldId) } : s
      );
    });
    if (selectedFieldId === fieldId) {
      setSelectedFieldId(null);
      setSelectedSectionId(null);
    }
    const removedField = removedRef.current;
    if (removedField) {
      const fId = removedField.id;
      message.info({
        content: (
          <span>
            Campo movido a Campos sin utilizar.
            <Button type="link" size="small" style={{ padding: '0 4px', fontSize: 12, height: 'auto' }}
              onClick={() => {
                setUnusedFields(prev => {
                  const f = prev.find(uf => uf.id === fId);
                  if (f) {
                    setSections(s => s.map(sec => sec.id === sectionId ? { ...sec, fields: [...sec.fields, f] } : sec));
                  }
                  return prev.filter(uf => uf.id !== fId);
                });
                message.destroy();
              }}
            >
              Deshacer
            </Button>
          </span>
        ),
        duration: 5,
      });
    }
  }, [selectedFieldId]);

  const restoreFieldFromUnused = useCallback((fieldId: string, targetSectionId: string) => {
    const field = unusedFields.find(f => f.id === fieldId);
    if (!field) return;
    setUnusedFields(prev => prev.filter(f => f.id !== fieldId));
    setSections(prev => prev.map(s =>
      s.id === targetSectionId ? { ...s, fields: [...s.fields, field] } : s
    ));
    message.success('Campo restaurado al formulario');
  }, [unusedFields]);

  const getFieldDeleteBlockReasons = useCallback((field: FieldDefinition): string[] => {
    const reasons: string[] = [];
    if (field.locked) {
      reasons.push('Es un campo del sistema');
      return reasons;
    }
    if ((field._mockTemplatesCount ?? 0) > 0) {
      reasons.push(`Se usa en ${field._mockTemplatesCount} plantilla(s)`);
    }
    if ((field._mockRecordsWithData ?? 0) > 0) {
      reasons.push(`Tiene datos en ${field._mockRecordsWithData} registro(s)`);
    }
    if (field.type === 'related_module' && (field._mockRelationsCount ?? 0) > 0) {
      const moduleName = field.settings?.relatedModuleId || 'otro módulo';
      reasons.push(`Está ligado a una relación con ${moduleName}`);
    }
    return reasons;
  }, []);

  const permanentDeleteField = useCallback((fieldId: string) => {
    const field = unusedFields.find(f => f.id === fieldId);
    if (!field) return;

    const blockReasons = getFieldDeleteBlockReasons(field);
    if (blockReasons.length > 0) {
      Modal.warning({
        title: 'No se puede eliminar este campo',
        icon: <ExclamationCircleOutlined style={{ color: '#faad14' }} />,
        content: (
          <div>
            <p style={{ marginBottom: 8 }}>Este campo tiene dependencias activas:</p>
            <ul style={{ margin: 0, paddingLeft: 20, color: '#667085' }}>
              {blockReasons.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
            <p style={{ marginTop: 12, fontSize: 13, color: '#98A2B3' }}>
              Los campos con dependencias no se pueden eliminar definitivamente hasta resolverlas.
            </p>
          </div>
        ),
        okText: 'Entendido',
      });
      return;
    }

    const hasData = !!(field.key && field.label);
    const isRelation = field.type === 'related_module';
    if (hasData) {
      let content = 'Se eliminará el campo y todos sus datos capturados en los registros. Esta acción no se puede deshacer.';
      if (isRelation) {
        content += ' Se eliminarán las referencias a registros relacionados. Los registros del módulo relacionado NO se eliminarán.';
      }
      Modal.confirm({
        title: 'Eliminar campo definitivamente',
        icon: <ExclamationCircleOutlined style={{ color: '#F04438' }} />,
        content: (
          <div>
            <p style={{ marginBottom: 12 }}>{content}</p>
            <Checkbox
              data-testid="checkbox-confirm-delete"
              onChange={(e) => {
                const btn = document.querySelector('.ant-modal-confirm-btns .ant-btn-dangerous') as HTMLButtonElement;
                if (btn) btn.disabled = !e.target.checked;
              }}
            >
              <Text style={{ fontSize: 13, color: '#344054' }}>Entiendo que esta acción es irreversible</Text>
            </Checkbox>
          </div>
        ),
        okText: 'Eliminar',
        cancelText: 'Cancelar',
        okButtonProps: { danger: true, disabled: true },
        onOk: () => {
          setUnusedFields(prev => prev.filter(f => f.id !== fieldId));
          message.success('Campo y datos eliminados.');
        },
      });
    } else {
      Modal.confirm({
        title: 'Eliminar campo definitivamente',
        icon: <ExclamationCircleOutlined />,
        content: 'Este campo se eliminará de forma permanente. Esta acción no se puede deshacer.',
        okText: 'Eliminar',
        cancelText: 'Cancelar',
        okButtonProps: { danger: true },
        onOk: () => {
          setUnusedFields(prev => prev.filter(f => f.id !== fieldId));
          message.success('Campo eliminado permanentemente.');
        },
      });
    }
  }, [unusedFields, getFieldDeleteBlockReasons]);

  const deleteSection = useCallback((sectionId: string) => {
    const sec = sections.find(s => s.id === sectionId);
    if (sec && sec.fields.length > 0) {
      Modal.confirm({
        title: 'Eliminar sección',
        icon: <ExclamationCircleOutlined />,
        content: `La sección "${sec.name}" tiene ${sec.fields.length} campo(s). Los campos se moverán a "Campos sin utilizar".`,
        okText: 'Eliminar',
        cancelText: 'Cancelar',
        okButtonProps: { danger: true },
        onOk: () => {
          setUnusedFields(prev => [...prev, ...sec.fields.filter(f => !f.locked)]);
          setSections(prev => prev.filter(s => s.id !== sectionId));
          if (selectedSectionId === sectionId) {
            setSelectedFieldId(null);
            setSelectedSectionId(null);
          }
        },
      });
    } else {
      setSections(prev => prev.filter(s => s.id !== sectionId));
      if (selectedSectionId === sectionId) {
        setSelectedFieldId(null);
        setSelectedSectionId(null);
      }
    }
  }, [sections, selectedSectionId]);

  const updateField = useCallback((sectionId: string, fieldId: string, updates: Partial<FieldDefinition>) => {
    setSections(prev => prev.map(s =>
      s.id === sectionId
        ? { ...s, fields: s.fields.map(f => f.id === fieldId ? { ...f, ...updates } : f) }
        : s
    ));
  }, []);

  const updateFieldSettings = useCallback((sectionId: string, fieldId: string, settingsUpdates: Partial<FieldSettings>) => {
    setSections(prev => prev.map(s =>
      s.id === sectionId
        ? {
          ...s, fields: s.fields.map(f =>
            f.id === fieldId ? { ...f, settings: { ...(f.settings || {}), ...settingsUpdates } } : f
          )
        }
        : s
    ));
  }, []);

  const duplicateField = useCallback((sectionId: string, fieldId: string) => {
    if (atLimit) {
      message.warning(`Límite de ${MAX_FIELDS} campos alcanzado`);
      return;
    }
    const sec = sections.find(s => s.id === sectionId);
    const fieldToDup = sec?.fields.find(f => f.id === fieldId);
    if (fieldToDup && isTypeAtLimit(fieldToDup.type)) {
      message.warning('Límite alcanzado para este tipo de campo');
      return;
    }
    setSections(prev => prev.map(s => {
      if (s.id !== sectionId) return s;
      const idx = s.fields.findIndex(f => f.id === fieldId);
      if (idx < 0) return s;
      const original = s.fields[idx];
      const copy: FieldDefinition = {
        ...original,
        id: uid(),
        label: `${original.label} (copia)`,
        key: `${original.key}_copy`,
        locked: false,
        settings: original.settings ? { ...original.settings } : undefined,
        options: original.options ? [...original.options] : undefined,
      };
      const newFields = [...s.fields];
      newFields.splice(idx + 1, 0, copy);
      return { ...s, fields: newFields };
    }));
  }, [atLimit, sections, isTypeAtLimit]);

  const deleteField = useCallback((sectionId: string, fieldId: string) => {
    setSections(prev => prev.map(s =>
      s.id === sectionId ? { ...s, fields: s.fields.filter(f => f.id !== fieldId) } : s
    ));
    if (selectedFieldId === fieldId) {
      setSelectedFieldId(null);
      setSelectedSectionId(null);
    }
  }, [selectedFieldId]);

  const handleFieldMenuAction = useCallback((sectionId: string, fieldId: string, action: string) => {
    switch (action) {
      case 'edit':
        setSelectedFieldId(fieldId);
        setSelectedSectionId(sectionId);
        setSelectedRelatedListId(null);
        break;
      case 'duplicate':
        duplicateField(sectionId, fieldId);
        break;
      case 'toggleRequired': {
        const sec = sections.find(s => s.id === sectionId);
        const field = sec?.fields.find(f => f.id === fieldId);
        if (field) updateField(sectionId, fieldId, { required: !field.required });
        break;
      }
      case 'toggleNoDuplicates': {
        const sec = sections.find(s => s.id === sectionId);
        const field = sec?.fields.find(f => f.id === fieldId);
        if (field) updateField(sectionId, fieldId, { noDuplicates: !field.noDuplicates });
        break;
      }
      case 'visibility': {
        const sec = sections.find(s => s.id === sectionId);
        const field = sec?.fields.find(f => f.id === fieldId);
        if (field) setPermissionsModalField({ field, sectionId });
        break;
      }
      case 'toggleColSpan': {
        const sec = sections.find(s => s.id === sectionId);
        const field = sec?.fields.find(f => f.id === fieldId);
        if (field) updateField(sectionId, fieldId, { colSpan: field.colSpan === 2 ? 1 : 2 });
        break;
      }
      case 'remove':
        removeFieldToUnused(sectionId, fieldId);
        break;
    }
  }, [sections, updateField, removeFieldToUnused, duplicateField]);

  const handleSectionMenuAction = useCallback((sectionId: string, action: string) => {
    switch (action) {
      case 'toggleColumns': {
        const sec = sections.find(s => s.id === sectionId);
        if (sec) updateSectionColumns(sectionId, (sec.columns || 2) === 1 ? 2 : 1);
        break;
      }
      case 'rename': {
        if (!sectionNameInputRefs.current[sectionId]) {
          sectionNameInputRefs.current[sectionId] = React.createRef();
        }
        setTimeout(() => {
          sectionNameInputRefs.current[sectionId]?.current?.focus();
        }, 100);
        break;
      }
      case 'delete':
        deleteSection(sectionId);
        break;
    }
  }, [sections, updateSectionColumns, deleteSection]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (activeData?.type === 'section' && overData?.type === 'section') {
      setSections(prev => {
        const oldIdx = prev.findIndex(s => s.id === active.id);
        const newIdx = prev.findIndex(s => s.id === over.id);
        if (oldIdx < 0 || newIdx < 0) return prev;
        if (prev[oldIdx].locked || prev[newIdx].locked) return prev;
        return arrayMove(prev, oldIdx, newIdx);
      });
    } else if (activeData?.type === 'field') {
      const fromSectionId = activeData.sectionId as string;
      const toSectionId = (overData?.sectionId as string) || (overData?.type === 'section' ? (over.id as string) : fromSectionId);

      if (fromSectionId === toSectionId) {
        setSections(prev => prev.map(s => {
          if (s.id !== fromSectionId) return s;
          const oldIdx = s.fields.findIndex(f => f.id === active.id);
          const newIdx = s.fields.findIndex(f => f.id === over.id);
          if (oldIdx < 0 || newIdx < 0) return s;
          return { ...s, fields: arrayMove(s.fields, oldIdx, newIdx) };
        }));
      } else {
        setSections(prev => {
          const fromSection = prev.find(s => s.id === fromSectionId);
          const toSection = prev.find(s => s.id === toSectionId);
          if (!fromSection || !toSection) return prev;
          if (toSection.locked) return prev;
          const field = fromSection.fields.find(f => f.id === active.id);
          if (!field || field.locked) return prev;
          return prev.map(s => {
            if (s.id === fromSectionId) return { ...s, fields: s.fields.filter(f => f.id !== active.id) };
            if (s.id === toSectionId) {
              const overIdx = s.fields.findIndex(f => f.id === over.id);
              const newFields = [...s.fields];
              if (overIdx >= 0) newFields.splice(overIdx, 0, field);
              else newFields.push(field);
              return { ...s, fields: newFields };
            }
            return s;
          });
        });
      }
    }
  };

  const addRelatedList = useCallback(() => {
    const rl: RelatedListDefinition = {
      id: rluid(),
      title: 'Lista relacionada',
      sourceModuleId: '',
      sourceFieldKey: '',
      displayColumns: [],
      pageSize: 10,
      isActive: true,
      order: relatedLists.length,
    };
    setRelatedLists(prev => [...prev, rl]);
    setSelectedRelatedListId(rl.id);
    setSelectedFieldId(null);
    setSelectedSectionId(null);
  }, [relatedLists.length]);

  const updateRelatedList = useCallback((id: string, updates: Partial<RelatedListDefinition>) => {
    setRelatedLists(prev => prev.map(rl => rl.id === id ? { ...rl, ...updates } : rl));
  }, []);

  const deleteRelatedList = useCallback((id: string) => {
    setRelatedLists(prev => prev.filter(rl => rl.id !== id));
    if (selectedRelatedListId === id) setSelectedRelatedListId(null);
  }, [selectedRelatedListId]);

  const selectedRelatedList = useMemo(
    () => relatedLists.find(rl => rl.id === selectedRelatedListId) || null,
    [relatedLists, selectedRelatedListId]
  );

  const fieldErrorCount = useMemo(() => {
    return allFields.filter(f => hasFieldErrors(f, allFields)).length;
  }, [allFields]);

  const [showAllErrors, setShowAllErrors] = useState(false);

  const validateBeforeSave = (): string[] => {
    const validationErrors: string[] = [];

    const fieldsWithoutLabel = allFields.filter(f => !f.label || !f.label.trim());
    if (fieldsWithoutLabel.length > 0) {
      validationErrors.push(`${fieldsWithoutLabel.length} campo(s) sin título`);
    }

    const fieldsWithoutKey = allFields.filter(f => !f.key || !f.key.trim());
    if (fieldsWithoutKey.length > 0) {
      validationErrors.push(`${fieldsWithoutKey.length} campo(s) sin identificador`);
    }

    const keyCounts: Record<string, number> = {};
    allFields.forEach(f => {
      if (f.key) keyCounts[f.key] = (keyCounts[f.key] || 0) + 1;
    });
    const duplicateKeys = Object.entries(keyCounts).filter(([, count]) => count > 1).map(([key]) => key);
    if (duplicateKeys.length > 0) {
      validationErrors.push(`Identificadores duplicados: ${duplicateKeys.join(', ')}`);
    }

    const invalidKeyFormat = allFields.filter(f => f.key && !/^[a-z][a-z0-9_]*$/.test(f.key));
    if (invalidKeyFormat.length > 0) {
      validationErrors.push(`${invalidKeyFormat.length} campo(s) con formato de identificador inválido`);
    }

    const invalidMinMax = allFields.filter(f => {
      const s = f.settings || {};
      return (s.minLength != null && s.maxLength != null && s.minLength > s.maxLength) ||
             (s.min != null && s.max != null && s.min > s.max);
    });
    if (invalidMinMax.length > 0) {
      validationErrors.push(`${invalidMinMax.length} campo(s) con rangos min/max inválidos`);
    }

    const incompleteRelatedLists = relatedLists.filter(rl => !rl.title?.trim() || !rl.sourceModuleId || !rl.sourceFieldKey);
    if (incompleteRelatedLists.length > 0) {
      validationErrors.push(`${incompleteRelatedLists.length} lista(s) relacionada(s) incompleta(s)`);
    }

    return validationErrors;
  };

  const handleSave = () => {
    const emptySections = sections.filter(s => s.id !== 'section_system' && s.fields.filter(f => !f.locked).length === 0 && !s.fields.some(f => f.id === 'sys_name_id' || f.id === 'sys_manufacturer' || f.id === 'sys_model'));
    if (emptySections.length > 0) {
      setSections(prev => prev.filter(s => !emptySections.some(e => e.id === s.id)));
      message.info(`${emptySections.length} sección(es) vacía(s) eliminada(s)`);
    }

    const validationErrors = validateBeforeSave();

    if (validationErrors.length > 0) {
      setShowAllErrors(true);
      message.error({
        content: 'No se puede guardar. Corrige los errores.',
        duration: 4,
      });
      return;
    }
    setShowAllErrors(false);

    const filteredSections = sections.filter(s => s.id === 'section_system' || s.fields.some(f => f.id === 'sys_name_id' || f.id === 'sys_manufacturer' || f.id === 'sys_model') || s.fields.filter(f => !f.locked).length > 0);
    if (headerTitle) {
      const sectionsToSave = filteredSections.map((s, i) => ({ ...s, order: i }));
      onSave(sectionsToSave, name, description, relatedLists, initialVariant || 'Crear', unusedFields);
    } else {
      setShowSaveModal(true);
    }
  };

  const handleConfirmSave = () => {
    if (!name.trim()) {
      message.error('El nombre de la plantilla es requerido');
      return;
    }
    setShowSaveModal(false);
    const filteredSections = sections.filter(s => s.id === 'section_system' || s.fields.some(f => f.id === 'sys_name_id' || f.id === 'sys_manufacturer' || f.id === 'sys_model') || s.fields.filter(f => !f.locked).length > 0);
    const sectionsToSave = filteredSections.map((s, i) => ({ ...s, order: i }));
    onSave(sectionsToSave, name, description, relatedLists, initialVariant || 'Crear', unusedFields);
  };

  const handleCancelClick = () => {
    if (hasUnsavedChanges) {
      setShowUnsavedModal(true);
    } else {
      onCancel();
    }
  };

  const clearSelection = (isCancel = true) => {
    if (isCancel && newlyAddedFieldRef.current) {
      const { fieldId, sectionId } = newlyAddedFieldRef.current;
      setSections(prev => prev.map(s =>
        s.id === sectionId ? { ...s, fields: s.fields.filter(f => f.id !== fieldId) } : s
      ));
    }
    newlyAddedFieldRef.current = null;
    setSelectedFieldId(null);
    setSelectedSectionId(null);
    setSelectedRelatedListId(null);
  };

  const visibleSections = sections.filter(s => s.id !== 'section_system');
  const sectionIds = visibleSections.map(s => s.id);

  const allPanelItems = useMemo(() => EXPLORE_CATALOG.flatMap(cat => cat.items), []);

  const filteredPanelCatalog = useMemo(() => {
    if (!catalogSearch.trim()) return allPanelItems;
    const q = catalogSearch.toLowerCase();
    return allPanelItems.filter(item => item.label.toLowerCase().includes(q));
  }, [catalogSearch, allPanelItems]);

  const fieldCountColor = atLimit ? '#F04438' : nearLimit ? '#F59E0B' : '#667085';

  return (
    <div data-builder-root style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{
        minHeight: 64, padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: '#fff', borderBottom: '1px solid #E4E7EC', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button icon={<ArrowLeftOutlined />} onClick={handleCancelClick} data-testid="button-builder-back"
            style={{ color: '#344054', borderRadius: 8, width: 36, height: 36, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Text strong style={{ fontSize: 16, color: '#1D2939', display: 'block', lineHeight: 1.2 }}>
              {headerTitle || 'Crear Plantilla'}{name ? ` — ${name}` : ''}
            </Text>
            {headerSubtitle && <Text style={{ fontSize: 12, color: '#667085' }}>{headerSubtitle}</Text>}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {showAllErrors && fieldErrorCount > 0 && (
            <Text style={{ fontSize: 12, color: '#F04438', fontWeight: 500 }}>
              {fieldErrorCount} campo(s) con errores
            </Text>
          )}
          <Button onClick={handleCancelClick} style={{ borderRadius: 8 }}>Cancelar</Button>
          <Button type="primary" onClick={handleSave}
            style={{ background: '#2F54EB', borderRadius: 8, fontWeight: 500 }} data-testid="button-save-template">
            {saveLabel}
          </Button>
          {isEditing && (onRename || onDeactivate || onDelete) && (
            <Dropdown
              menu={{
                items: [
                  ...(onRename ? [{
                    key: 'rename',
                    label: 'Renombrar',
                    icon: <EditOutlined />,
                    onClick: onRename,
                  }] : []),
                  ...(onDeactivate ? [{
                    key: 'deactivate',
                    label: 'Desactivar',
                    icon: <Switch size="small" checked style={{ pointerEvents: 'none' }} />,
                    onClick: onDeactivate,
                  }] : []),
                  ...(onDelete ? [
                    { type: 'divider' as const },
                    {
                      key: 'delete',
                      label: 'Eliminar',
                      icon: <DeleteOutlined />,
                      danger: true,
                      onClick: onDelete,
                    },
                  ] : []),
                ],
              }}
              trigger={['click']}
            >
              <Button
                icon={<MoreOutlined />}
                data-testid="button-template-more-actions"
                style={{ borderRadius: 8, width: 36, height: 36, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              />
            </Dropdown>
          )}
        </div>
      </div>

      {isMobile && (
        <div style={{ padding: '0 16px 8px', display: 'flex', gap: 8 }}>
          <Button
            icon={<MenuOutlined />}
            onClick={() => setMobileDrawerOpen(true)}
            data-testid="button-mobile-campos"
            style={{ borderRadius: 8, height: 36 }}
          >
            Campos {unusedFields.length > 0 && <Badge count={unusedFields.length} size="small" style={{ marginLeft: 4, backgroundColor: '#F59E0B' }} />}
          </Button>
        </div>
      )}

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {!isMobile && (
        <div style={{
          width: panelWidth, background: '#fff', borderRight: '1px solid #E4E7EC',
          flexShrink: 0, display: 'flex', flexDirection: 'column', position: 'relative',
          height: '100%', overflow: 'hidden', minHeight: 0,
          transition: isResizingRef.current ? 'none' : 'width 0.15s ease',
        }}>
          <div style={{ flexShrink: 0, padding: '16px 16px 8px', background: '#fff', borderBottom: '1px solid #F2F4F7' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Text strong style={{ fontSize: 16, color: '#1D2939', whiteSpace: 'nowrap' }}>Campos</Text>
              <Text style={{ fontSize: 13, color: fieldCountColor, fontWeight: 500, whiteSpace: 'nowrap' }} data-testid="text-field-count">
                {fieldCount}/{MAX_FIELDS}
              </Text>
              {nearLimit && !atLimit && <WarningOutlined style={{ color: '#F59E0B', fontSize: 13 }} />}
              {atLimit && <ExclamationCircleOutlined style={{ color: '#F04438', fontSize: 13 }} />}
              <Tooltip title="Ver límites de campos">
                <button
                  aria-label="Ver límites de campos"
                  onClick={() => setShowLimitsModal(true)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setShowLimitsModal(true); } }}
                  data-testid="button-field-limits-info"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', color: '#98A2B3', flexShrink: 0 }}
                >
                  <InfoCircleOutlined style={{ fontSize: 15 }} />
                </button>
              </Tooltip>
              {showCatalogSearch ? (
                <Input
                  size="small"
                  placeholder="Buscar"
                  prefix={<SearchOutlined style={{ color: '#98A2B3' }} />}
                  value={catalogSearch}
                  onChange={e => setCatalogSearch(e.target.value)}
                  onBlur={() => { if (!catalogSearch) setShowCatalogSearch(false); }}
                  allowClear
                  autoFocus
                  style={{ flex: 1, borderRadius: 8, borderColor: '#2F54EB' }}
                  data-testid="input-catalog-search"
                />
              ) : (
                <>
                  <div style={{ flex: 1 }} />
                  <button
                    data-testid="button-toggle-catalog-search"
                    onClick={() => setShowCatalogSearch(true)}
                    style={{
                      width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      border: '1px solid #D0D5DD', borderRadius: 8, background: '#fff',
                      cursor: 'pointer', color: '#667085',
                    }}
                  >
                    <SearchOutlined style={{ fontSize: 14 }} />
                  </button>
                </>
              )}
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, padding: '12px 0' }}>
            {catalogSearch.trim() ? (
              <div style={{ display: 'grid', gridTemplateColumns: effectivePanelWidth >= 320 ? '1fr 1fr' : '1fr', gap: 8, padding: '0 16px' }}>
                {filteredPanelCatalog.map((item, idx) => {
                  const typeDisabled = atLimit || isTypeAtLimit(item.type);
                  const tooltipText = isTypeAtLimit(item.type) ? 'Límite alcanzado para este tipo de campo' : item.label;
                  return (
                  <Tooltip key={`flat-${item.type}-${idx}`} title={tooltipText} mouseEnterDelay={0.5}>
                    <div
                      data-testid={`catalog-item-${item.type}-${idx}`}
                      draggable={!typeDisabled}
                      onDragStart={(e) => {
                        if (typeDisabled) { e.preventDefault(); return; }
                        e.dataTransfer.setData('application/json', JSON.stringify(item));
                        e.dataTransfer.effectAllowed = 'copy';
                        trackRecent(item.type);
                      }}
                      onClick={() => {
                        if (typeDisabled) { message.warning(isTypeAtLimit(item.type) ? 'Límite alcanzado para este tipo de campo' : `Límite de ${MAX_FIELDS} campos alcanzado`); return; }
                        trackRecent(item.type);
                        const nonLockedSections = sections.filter(s => !s.locked);
                        if (nonLockedSections.length === 0) {
                          const newSec: SectionDefinition = { id: suid(), name: 'General', order: 0, fields: [], columns: 2 };
                          const newField = createFieldFromCatalog(item);
                          newSec.fields.push(newField);
                          setSections(prev => { const si = prev.findIndex(s => s.locked); const c = [...prev]; c.splice(si >= 0 ? si : c.length, 0, newSec); return c; });
                          newlyAddedFieldRef.current = { fieldId: newField.id, sectionId: newSec.id };
                          setSelectedFieldId(newField.id);
                          setSelectedSectionId(newSec.id);
                        } else {
                          const target = nonLockedSections[nonLockedSections.length - 1];
                          addFieldToSection(target.id, item);
                        }
                      }}
                      style={{
                        padding: '4px 6px', borderRadius: 6, border: '1px solid #E4E7EC',
                        cursor: typeDisabled ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 5,
                        background: typeDisabled ? '#F9FAFB' : '#fff', height: 40,
                        opacity: typeDisabled ? 0.5 : 1, transition: 'all 0.12s',
                      }}
                      onMouseEnter={e => { if (!typeDisabled) { e.currentTarget.style.background = '#F0F5FF'; e.currentTarget.style.borderColor = '#B4D0FF'; } }}
                      onMouseLeave={e => { e.currentTarget.style.background = typeDisabled ? '#F9FAFB' : '#fff'; e.currentTarget.style.borderColor = '#E4E7EC'; }}
                    >
                      <FieldIcon type={item.type} size={24} iconOverride={item.iconOverride} />
                      <Text style={{ fontSize: 14, color: '#344054', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, lineHeight: 1.2 }}>{item.label}</Text>
                    </div>
                  </Tooltip>
                  );
                })}
              </div>
            ) : (
              <div style={{ padding: '0 16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: effectivePanelWidth >= 320 ? '1fr 1fr' : '1fr', gap: 6 }}>
                  {allPanelItems.map((item, idx) => {
                    const typeDisabled = atLimit || isTypeAtLimit(item.type);
                    const tooltipText = isTypeAtLimit(item.type) ? 'Límite alcanzado para este tipo de campo' : item.label;
                    return (
                    <Tooltip key={`flat-all-${item.type}-${idx}`} title={tooltipText} mouseEnterDelay={0.5}>
                      <div
                        data-testid={`catalog-item-${item.type}-${idx}`}
                        draggable={!typeDisabled}
                        onDragStart={(e) => {
                          if (typeDisabled) { e.preventDefault(); return; }
                          e.dataTransfer.setData('application/json', JSON.stringify(item));
                          e.dataTransfer.effectAllowed = 'copy';
                          trackRecent(item.type);
                        }}
                        onClick={() => {
                          if (typeDisabled) { message.warning(isTypeAtLimit(item.type) ? 'Límite alcanzado para este tipo de campo' : `Límite de ${MAX_FIELDS} campos alcanzado`); return; }
                          trackRecent(item.type);
                          const nonLockedSections = sections.filter(s => !s.locked);
                          if (nonLockedSections.length === 0) {
                            const newSec: SectionDefinition = { id: suid(), name: 'General', order: 0, fields: [], columns: 2 };
                            const newField = createFieldFromCatalog(item);
                            newSec.fields.push(newField);
                            setSections(prev => { const si = prev.findIndex(s => s.locked); const c = [...prev]; c.splice(si >= 0 ? si : c.length, 0, newSec); return c; });
                            newlyAddedFieldRef.current = { fieldId: newField.id, sectionId: newSec.id };
                            setSelectedFieldId(newField.id);
                            setSelectedSectionId(newSec.id);
                          } else {
                            const target = nonLockedSections[nonLockedSections.length - 1];
                            addFieldToSection(target.id, item);
                          }
                        }}
                        style={{
                          padding: '4px 6px', borderRadius: 6, border: '1px solid #E4E7EC',
                          cursor: typeDisabled ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 5,
                          background: typeDisabled ? '#F9FAFB' : '#fff', height: 40,
                          opacity: typeDisabled ? 0.5 : 1, transition: 'all 0.12s',
                        }}
                        onMouseEnter={e => { if (!typeDisabled) { e.currentTarget.style.background = '#F0F5FF'; e.currentTarget.style.borderColor = '#B4D0FF'; } }}
                        onMouseLeave={e => { e.currentTarget.style.background = typeDisabled ? '#F9FAFB' : '#fff'; e.currentTarget.style.borderColor = '#E4E7EC'; }}
                      >
                        <FieldIcon type={item.type} size={24} iconOverride={item.iconOverride} />
                        <Text style={{ fontSize: 13, color: '#344054', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, lineHeight: 1.2 }}>{item.label}</Text>
                      </div>
                    </Tooltip>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div style={{
            flexShrink: 0, borderTop: '1px solid #E4E7EC', background: '#fff',
          }}>
            <div style={{ padding: '12px 16px' }}>
              <div
                data-testid="catalog-item-new-section"
                onClick={addSection}
                style={{
                  padding: '10px 12px', borderRadius: 10, border: '1px dashed #D0D5DD',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
                  background: '#fff', minHeight: 44, transition: 'all 0.12s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#F9FAFB'; e.currentTarget.style.borderColor = '#98A2B3'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#D0D5DD'; }}
              >
                <div style={{
                  width: 28, height: 28, borderRadius: 8, background: '#F2F4F7',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <PlusOutlined style={{ fontSize: 14, color: '#667085' }} />
                </div>
                <Text style={{ fontSize: 13, color: '#344054', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>Nueva sección</Text>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, borderTop: '1px solid #F2F4F7', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
              <div
                data-testid="toggle-unused-fields"
                onClick={() => setUnusedCollapsed(prev => !prev)}
                style={{
                  padding: '10px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
                  userSelect: 'none',
                }}
              >
                <RightOutlined style={{ fontSize: 10, color: '#98A2B3', transition: 'transform 0.2s', transform: unusedCollapsed ? 'rotate(0deg)' : 'rotate(90deg)' }} />
                <Text style={{ fontSize: 13, fontWeight: 600, color: '#344054', flex: 1 }}>
                  Campos sin utilizar {unusedFields.length > 0 && <span style={{ fontWeight: 400, fontSize: 12, color: '#98A2B3' }}>({unusedFields.length})</span>}
                </Text>
              </div>
              {!unusedCollapsed && (() => {
                const noDeps = unusedFields.filter(f => getFieldDeleteBlockReasons(f).length === 0);
                const withDeps = unusedFields.filter(f => getFieldDeleteBlockReasons(f).length > 0);
                const renderUnusedItem = (field: FieldDefinition, hasDeps: boolean) => {
                  const nonLockedSections = sections.filter(s => !s.locked);
                  const deleteBlockReasons = getFieldDeleteBlockReasons(field);
                  const unusedMenuItems = [
                    ...(nonLockedSections.length > 0 ? [{ key: 'restore', label: 'Restaurar' }] : []),
                    { type: 'divider' as const },
                    {
                      key: 'permanent-delete',
                      label: hasDeps ? (
                        <Tooltip title={`No puedes eliminar este campo porque tiene dependencias: ${deleteBlockReasons.join('. ')}`} placement="left">
                          <span>Eliminar definitivamente</span>
                        </Tooltip>
                      ) : 'Eliminar definitivamente',
                      danger: true as const,
                      disabled: hasDeps,
                    },
                  ];
                  return (
                    <div
                      key={field.id}
                      data-testid={`unused-field-${field.id}`}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('application/unused-field', field.id);
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      style={{
                        padding: '10px 12px', borderRadius: 10, border: '1px solid #C8CCD4',
                        cursor: 'grab', display: 'flex', alignItems: 'center', gap: 10,
                        background: '#fff', minHeight: 44,
                      }}
                    >
                      <FieldIcon type={field.type} size={28} />
                      <Text style={{ fontSize: 13, color: '#344054', fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {field.label || field.key || 'Sin nombre'}
                      </Text>
                      {hasDeps ? (
                        <Tooltip title={deleteBlockReasons.join('. ')}>
                          <span style={{ fontSize: 10, color: '#D97706', fontWeight: 600, background: '#FFFBEB', padding: '2px 6px', borderRadius: 4, whiteSpace: 'nowrap' }}>Con dependencias</span>
                        </Tooltip>
                      ) : (
                        <span style={{ fontSize: 10, color: '#52c41a', fontWeight: 600, background: '#F6FFED', padding: '2px 6px', borderRadius: 4, whiteSpace: 'nowrap' }}>Sin uso</span>
                      )}
                      <Dropdown
                        menu={{
                          items: unusedMenuItems,
                          onClick: ({ key, domEvent }) => {
                            domEvent.stopPropagation();
                            if (key === 'restore' && nonLockedSections.length > 0) {
                              restoreFieldFromUnused(field.id, nonLockedSections[0].id);
                            } else if (key === 'permanent-delete') {
                              permanentDeleteField(field.id);
                            }
                          },
                        }}
                        trigger={['click']}
                      >
                        <Button
                          type="text"
                          size="small"
                          icon={<MoreOutlined style={{ fontSize: 12 }} />}
                          onClick={e => e.stopPropagation()}
                          style={{ minWidth: 24, width: 24, height: 24, padding: 0, color: '#667085' }}
                          data-testid={`unused-menu-${field.id}`}
                        />
                      </Dropdown>
                    </div>
                  );
                };
                return (
                  <div style={{ padding: '0 16px 12px', flex: 1, overflowY: 'auto', minHeight: 0 }}>
                    {unusedFields.length === 0 ? (
                      <Text style={{ fontSize: 13, color: '#98A2B3', display: 'block', padding: '4px 0' }}>
                        Los campos removidos aparecerán aquí
                      </Text>
                    ) : (
                      <>
                        {noDeps.length > 0 && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {noDeps.map(f => renderUnusedItem(f, false))}
                          </div>
                        )}
                        {withDeps.length > 0 && (
                          <>
                            <Text style={{ fontSize: 12, fontWeight: 600, color: '#667085', display: 'block', marginTop: noDeps.length > 0 ? 16 : 0, marginBottom: 8 }}>
                              Campos desactivados con dependencias
                            </Text>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                              {withDeps.map(f => renderUnusedItem(f, true))}
                            </div>
                            <Text style={{ fontSize: 11, color: '#98A2B3', display: 'block', marginTop: 8 }}>
                              Los campos con dependencias no se pueden eliminar definitivamente hasta resolverlas.
                            </Text>
                          </>
                        )}
                      </>
                    )}
                  </div>
                );
              })()}
          </div>
        </div>
        )}

        <div style={{
          flex: 1, overflowY: 'auto', padding: 24,
        }}
          onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; }}
          data-testid="builder-canvas"
          onDrop={(e) => {
            e.preventDefault();
            const unusedFieldId = e.dataTransfer.getData('application/unused-field');
            if (unusedFieldId) {
              const nonLockedSections = sections.filter(s => !s.locked);
              if (nonLockedSections.length > 0) {
                restoreFieldFromUnused(unusedFieldId, nonLockedSections[nonLockedSections.length - 1].id);
              }
              return;
            }
            const json = e.dataTransfer.getData('application/json');
            if (!json) return;
            const item = JSON.parse(json) as CatalogItem;
            if (atLimit || isTypeAtLimit(item.type)) {
              message.warning(isTypeAtLimit(item.type) ? 'Límite alcanzado para este tipo de campo' : `Límite de ${MAX_FIELDS} campos alcanzado`);
              return;
            }
            trackRecent(item.type);
            const nonLockedSections = sections.filter(s => !s.locked);
            if (nonLockedSections.length === 0) {
              const newSec: SectionDefinition = { id: suid(), name: 'General', order: 0, fields: [], columns: 2 };
              const newField = createFieldFromCatalog(item);
              newSec.fields.push(newField);
              setSections(prev => {
                const idx = prev.findIndex(s => s.locked);
                if (idx >= 0) {
                  const copy = [...prev];
                  copy.splice(idx, 0, newSec);
                  return copy;
                }
                return [...prev, newSec];
              });
              newlyAddedFieldRef.current = { fieldId: newField.id, sectionId: newSec.id };
              setSelectedFieldId(newField.id);
              setSelectedSectionId(newSec.id);
            } else {
              const targetSection = nonLockedSections[nonLockedSections.length - 1];
              addFieldToSection(targetSection.id, item);
            }
          }}
        >

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <Text strong style={{ fontSize: 16, color: '#1D2939' }}>Formulario de registro</Text>
            <Button onClick={() => setShowPreviewModal(true)}
              style={{ borderRadius: 8, fontSize: 13 }} data-testid="button-preview-form-canvas">
              Previsualizar
            </Button>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
              {visibleSections.map(section => {
                if (!sectionNameInputRefs.current[section.id]) {
                  sectionNameInputRefs.current[section.id] = React.createRef();
                }
                return (
                  <div
                    key={section.id}
                    onDragOver={(e) => {
                      if (section.locked) return;
                      e.preventDefault();
                      e.stopPropagation();
                      e.dataTransfer.dropEffect = 'copy';
                    }}
                    onDrop={(e) => {
                      if (section.locked) return;
                      e.preventDefault();
                      e.stopPropagation();
                      const unusedFieldId = e.dataTransfer.getData('application/unused-field');
                      if (unusedFieldId) {
                        restoreFieldFromUnused(unusedFieldId, section.id);
                        return;
                      }
                      const json = e.dataTransfer.getData('application/json');
                      if (!json) return;
                      const item = JSON.parse(json) as CatalogItem;
                      if (atLimit || isTypeAtLimit(item.type)) {
                        message.warning(isTypeAtLimit(item.type) ? 'Límite alcanzado para este tipo de campo' : `Límite de ${MAX_FIELDS} campos alcanzado`);
                        return;
                      }
                      addFieldToSection(section.id, item);
                    }}
                  >
                    <SortableSection
                      section={section}
                      selectedFieldId={selectedFieldId}
                      allFields={allFields}
                      showErrors={showAllErrors}
                      isTypeAtLimit={isTypeAtLimit}
                      onSelectField={(fieldId, sectionId) => {
                        const sec = sections.find(s => s.id === sectionId);
                        const field = sec?.fields.find(f => f.id === fieldId);
                        if (field?.semiLocked === 'toggle-required-only') return;
                        setSelectedFieldId(fieldId);
                        setSelectedSectionId(sectionId);
                        setSelectedRelatedListId(null);
                      }}
                      onUpdateSectionName={(n) => updateSectionName(section.id, n)}
                      onDeleteSection={() => deleteSection(section.id)}
                      onFieldMenuAction={(fieldId, action) => handleFieldMenuAction(section.id, fieldId, action)}
                      onSectionMenuAction={(action) => handleSectionMenuAction(section.id, action)}
                      sectionNameInputRef={sectionNameInputRefs.current[section.id]}
                    />
                  </div>
                );
              })}
            </SortableContext>
          </DndContext>

          {relatedLists.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <Text strong style={{ fontSize: 14, color: '#1D2939', display: 'block', marginBottom: 8 }}>
                Listas relacionadas
              </Text>
              {relatedLists.map(rl => {
                const srcModule = availableModules.find(m => m.id === rl.sourceModuleId);
                return (
                  <div
                    key={rl.id}
                    data-testid={`related-list-block-${rl.id}`}
                    onClick={() => {
                      setSelectedRelatedListId(rl.id);
                      setSelectedFieldId(null);
                      setSelectedSectionId(null);
                    }}
                    style={{
                      background: '#fff',
                      border: selectedRelatedListId === rl.id ? '2px solid #7C3AED' : '1px solid #E4E7EC',
                      borderRadius: 12,
                      padding: 16,
                      marginBottom: 8,
                      cursor: 'pointer',
                      transition: 'border-color 0.15s',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: 8, background: '#F5F3FF',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
                        }}>🔗</div>
                        <div>
                          <Text strong style={{ fontSize: 13, color: '#1D2939', display: 'block' }}>{rl.title}</Text>
                          <Text style={{ fontSize: 12, color: '#667085' }}>
                            {srcModule ? `Módulo: ${srcModule.moduleName}` : 'Sin módulo seleccionado'}
                          </Text>
                        </div>
                      </div>
                      <Tooltip title="Eliminar">
                        <Button
                          type="text"
                          size="small"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={(e) => { e.stopPropagation(); deleteRelatedList(rl.id); }}
                        />
                      </Tooltip>
                    </div>
                    {rl.displayColumns.length > 0 && (
                      <div style={{ marginTop: 8, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {rl.displayColumns.map(col => (
                          <span key={col} style={{
                            padding: '2px 8px', borderRadius: 4, background: '#F0F5FF',
                            fontSize: 11, color: '#3B82F6',
                          }}>{col}</span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      <Modal
        open={!!(selectedField && selectedSectionId)}
        onCancel={() => clearSelection(true)}
        footer={null}
        width={680}
        destroyOnClose
        closable={false}
        centered
        className="field-settings-modal"
        rootClassName="field-settings-modal"
        styles={{ body: { padding: 0, maxHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }, header: { display: 'none' }, content: { maxWidth: '90vw', borderRadius: 12, overflow: 'hidden', padding: 0 } }}
      >
        {selectedField && selectedSectionId && (
          <FieldSettingsPanel
            field={selectedField}
            allFields={allFields}
            forceShowErrors={showAllErrors}
            uniqueFieldCount={uniqueFieldCount}
            availableModules={availableModules}
            onUpdate={(updates) => updateField(selectedSectionId, selectedField.id, updates)}
            onUpdateSettings={(updates) => updateFieldSettings(selectedSectionId, selectedField.id, updates)}
            onDuplicate={() => duplicateField(selectedSectionId, selectedField.id)}
            onDelete={() => { deleteField(selectedSectionId, selectedField.id); clearSelection(false); }}
            onClose={() => clearSelection(true)}
            onSave={() => clearSelection(false)}
            onOpenIconTransfer={(icons) => {
              setIconTransferTempKeys([...icons]);
              setShowIconTransferModal(true);
            }}
          />
        )}
      </Modal>

      <Modal
        open={!!selectedRelatedList}
        onCancel={clearSelection}
        footer={null}
        width={680}
        destroyOnClose
        closable={false}
        centered
        className="field-settings-modal"
        rootClassName="field-settings-modal"
        styles={{ body: { padding: 0, maxHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }, header: { display: 'none' }, content: { maxWidth: '90vw', borderRadius: 12, overflow: 'hidden', padding: 0 } }}
      >
        {selectedRelatedList && (
          <RelatedListSettingsPanel
            relatedList={selectedRelatedList}
            availableModules={availableModules}
            forceShowErrors={showAllErrors}
            onUpdate={(updates) => updateRelatedList(selectedRelatedList.id, updates)}
            onDelete={() => { deleteRelatedList(selectedRelatedList.id); clearSelection(false); }}
            onClose={clearSelection}
          />
        )}
      </Modal>

      <FieldVisibilityModal
        open={!!permissionsModalField}
        field={permissionsModalField?.field || null}
        onClose={() => setPermissionsModalField(null)}
        onSave={(permissions) => {
          if (permissionsModalField) {
            updateField(permissionsModalField.sectionId, permissionsModalField.field.id, { permissions });
          }
          setPermissionsModalField(null);
        }}
      />

      <Drawer
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        placement="left"
        width="85%"
        title={null}
        styles={{ body: { padding: 0, display: 'flex', flexDirection: 'column', height: '100%' }, header: { display: 'none' } }}
        data-testid="drawer-mobile-campos"
      >
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 0' }}>
          <div style={{ padding: '0 12px 8px', display: 'flex', alignItems: 'center', gap: 6 }}>
            {showCatalogSearch ? (
              <Input
                size="small"
                placeholder="Buscar"
                prefix={<SearchOutlined style={{ color: '#98A2B3' }} />}
                value={catalogSearch}
                onChange={e => setCatalogSearch(e.target.value)}
                onBlur={() => { if (!catalogSearch) setShowCatalogSearch(false); }}
                allowClear
                autoFocus
                style={{ flex: 1, borderRadius: 8, borderColor: '#2F54EB' }}
                data-testid="input-drawer-catalog-search"
              />
            ) : (
              <>
                <Text strong style={{ fontSize: 13, color: '#1D2939', flex: 1 }}>Campos</Text>
                <Tooltip title="Ver límites de campos">
                  <button
                    aria-label="Ver límites de campos"
                    onClick={() => setShowLimitsModal(true)}
                    data-testid="button-drawer-field-limits-info"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', color: '#98A2B3', marginRight: 4 }}
                  >
                    <InfoCircleOutlined style={{ fontSize: 14 }} />
                  </button>
                </Tooltip>
                <button
                  data-testid="button-drawer-toggle-search"
                  onClick={() => setShowCatalogSearch(true)}
                  style={{
                    width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '1px solid #D0D5DD', borderRadius: 8, background: '#fff',
                    cursor: 'pointer', color: '#667085',
                  }}
                >
                  <SearchOutlined style={{ fontSize: 14 }} />
                </button>
              </>
            )}
          </div>
          {catalogSearch.trim() ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, padding: '0 12px' }}>
              {filteredPanelCatalog.map((item, idx) => {
                const typeDisabled = atLimit || isTypeAtLimit(item.type);
                return (
                <Tooltip key={`drawer-flat-${item.type}-${idx}`} title={isTypeAtLimit(item.type) ? 'Límite alcanzado para este tipo de campo' : ''} mouseEnterDelay={0.3}>
                <div
                  data-testid={`drawer-catalog-item-${item.type}-${idx}`}
                  onClick={() => {
                    if (typeDisabled) { message.warning(isTypeAtLimit(item.type) ? 'Límite alcanzado para este tipo de campo' : `Límite de ${MAX_FIELDS} campos alcanzado`); return; }
                    trackRecent(item.type);
                    const nonLockedSections = sections.filter(s => !s.locked);
                    if (nonLockedSections.length === 0) {
                      const newSec: SectionDefinition = { id: suid(), name: 'General', order: 0, fields: [], columns: 2 };
                      const newField = createFieldFromCatalog(item);
                      newSec.fields.push(newField);
                      setSections(prev => { const si = prev.findIndex(s => s.locked); const c = [...prev]; c.splice(si >= 0 ? si : c.length, 0, newSec); return c; });
                      newlyAddedFieldRef.current = { fieldId: newField.id, sectionId: newSec.id };
                      setSelectedFieldId(newField.id);
                      setSelectedSectionId(newSec.id);
                    } else {
                      const target = nonLockedSections[nonLockedSections.length - 1];
                      addFieldToSection(target.id, item);
                    }
                    setMobileDrawerOpen(false);
                  }}
                  style={{
                    padding: '4px 6px', borderRadius: 6, border: '1px solid #E4E7EC',
                    cursor: typeDisabled ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 5,
                    background: typeDisabled ? '#F9FAFB' : '#fff', height: 40, opacity: typeDisabled ? 0.5 : 1,
                  }}
                >
                  <FieldIcon type={item.type} size={24} iconOverride={item.iconOverride} />
                  <Text style={{ fontSize: 14, color: '#344054', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, lineHeight: 1.2 }}>{item.label}</Text>
                </div>
                </Tooltip>
                );
              })}
            </div>
          ) : (
            <div style={{ padding: '0 12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {allPanelItems.map((item, idx) => {
                  const typeDisabled = atLimit || isTypeAtLimit(item.type);
                  return (
                  <Tooltip key={`drawer-flat-all-${item.type}-${idx}`} title={isTypeAtLimit(item.type) ? 'Límite alcanzado para este tipo de campo' : ''} mouseEnterDelay={0.3}>
                  <div
                    data-testid={`drawer-catalog-item-${item.type}-${idx}`}
                    onClick={() => {
                      if (typeDisabled) { message.warning(isTypeAtLimit(item.type) ? 'Límite alcanzado para este tipo de campo' : `Límite de ${MAX_FIELDS} campos alcanzado`); return; }
                      trackRecent(item.type);
                      const nonLockedSections = sections.filter(s => !s.locked);
                      if (nonLockedSections.length === 0) {
                        const newSec: SectionDefinition = { id: suid(), name: 'General', order: 0, fields: [], columns: 2 };
                        const newField = createFieldFromCatalog(item);
                        newSec.fields.push(newField);
                        setSections(prev => { const si = prev.findIndex(s => s.locked); const c = [...prev]; c.splice(si >= 0 ? si : c.length, 0, newSec); return c; });
                        newlyAddedFieldRef.current = { fieldId: newField.id, sectionId: newSec.id };
                        setSelectedFieldId(newField.id);
                        setSelectedSectionId(newSec.id);
                      } else {
                        const target = nonLockedSections[nonLockedSections.length - 1];
                        addFieldToSection(target.id, item);
                      }
                      setMobileDrawerOpen(false);
                    }}
                    style={{
                      padding: '4px 6px', borderRadius: 6, border: '1px solid #E4E7EC',
                      cursor: typeDisabled ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 5,
                      background: typeDisabled ? '#F9FAFB' : '#fff', height: 40, opacity: typeDisabled ? 0.5 : 1,
                    }}
                  >
                    <FieldIcon type={item.type} size={24} iconOverride={item.iconOverride} />
                    <Text style={{ fontSize: 13, color: '#344054', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, lineHeight: 1.2 }}>{item.label}</Text>
                  </div>
                  </Tooltip>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        <div style={{ flexShrink: 0, padding: '12px 16px', borderTop: '1px solid #E4E7EC', background: '#fff' }}>
          <div
            data-testid="drawer-catalog-item-new-section"
            onClick={() => { addSection(); setMobileDrawerOpen(false); }}
            style={{
              padding: '10px 12px', borderRadius: 10, border: '1px dashed #D0D5DD',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
              background: '#fff', minHeight: 44, transition: 'all 0.12s',
            }}
          >
            <div style={{
              width: 28, height: 28, borderRadius: 8, background: '#F2F4F7',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <PlusOutlined style={{ fontSize: 14, color: '#667085' }} />
            </div>
            <Text style={{ fontSize: 13, color: '#344054', fontWeight: 500 }}>Nueva sección</Text>
          </div>
        </div>
        <div style={{ borderTop: '1px solid #E4E7EC', background: '#fff', flexShrink: 0, padding: '12px 16px' }}>
          <Text style={{ fontSize: 14, fontWeight: 600, color: '#344054', display: 'block', marginBottom: 8 }}>
            Campos sin utilizar {unusedFields.length > 0 && <span style={{ fontWeight: 400, fontSize: 13 }}>({unusedFields.length})</span>}
          </Text>
          {unusedFields.length === 0 ? (
            <Text style={{ fontSize: 13, color: '#98A2B3', display: 'block', padding: '4px 0' }}>Los campos removidos aparecerán aquí</Text>
          ) : (() => {
            const drNoDeps = unusedFields.filter(f => getFieldDeleteBlockReasons(f).length === 0);
            const drWithDeps = unusedFields.filter(f => getFieldDeleteBlockReasons(f).length > 0);
            const renderDrawerItem = (field: FieldDefinition, hasDeps: boolean) => {
              const nls = sections.filter(s => !s.locked);
              const reasons = getFieldDeleteBlockReasons(field);
              const menuItems = [
                ...(nls.length > 0 ? [{ key: 'restore', label: 'Restaurar' }] : []),
                { type: 'divider' as const },
                {
                  key: 'permanent-delete',
                  label: hasDeps ? (
                    <Tooltip title={`No puedes eliminar este campo porque tiene dependencias: ${reasons.join('. ')}`} placement="left">
                      <span>Eliminar definitivamente</span>
                    </Tooltip>
                  ) : 'Eliminar definitivamente',
                  danger: true as const,
                  disabled: hasDeps,
                },
              ];
              return (
                <div key={field.id} data-testid={`drawer-unused-field-${field.id}`} style={{
                  padding: '10px 12px', borderRadius: 10, border: '1px solid #C8CCD4',
                  display: 'flex', alignItems: 'center', gap: 10, background: '#fff', minHeight: 44,
                }}>
                  <FieldIcon type={field.type} size={28} />
                  <Text style={{ fontSize: 13, color: '#344054', fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{field.label || field.key || 'Sin nombre'}</Text>
                  {hasDeps ? (
                    <Tooltip title={reasons.join('. ')}>
                      <span style={{ fontSize: 10, color: '#D97706', fontWeight: 600, background: '#FFFBEB', padding: '2px 6px', borderRadius: 4, whiteSpace: 'nowrap' }}>Con dependencias</span>
                    </Tooltip>
                  ) : (
                    <span style={{ fontSize: 10, color: '#52c41a', fontWeight: 600, background: '#F6FFED', padding: '2px 6px', borderRadius: 4, whiteSpace: 'nowrap' }}>Sin uso</span>
                  )}
                  <Dropdown
                    menu={{
                      items: menuItems,
                      onClick: ({ key, domEvent }) => {
                        domEvent.stopPropagation();
                        if (key === 'restore' && nls.length > 0) restoreFieldFromUnused(field.id, nls[0].id);
                        else if (key === 'permanent-delete') permanentDeleteField(field.id);
                      },
                    }}
                    trigger={['click']}
                  >
                    <Button type="text" size="small" icon={<MoreOutlined style={{ fontSize: 12 }} />}
                      onClick={e => e.stopPropagation()}
                      data-testid={`drawer-unused-menu-${field.id}`}
                      style={{ minWidth: 24, width: 24, height: 24, padding: 0, color: '#667085' }} />
                  </Dropdown>
                </div>
              );
            };
            return (
              <div style={{ maxHeight: unusedFields.length > 4 ? 200 : 'auto', overflowY: unusedFields.length > 4 ? 'auto' : 'visible' }}>
                {drNoDeps.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {drNoDeps.map(f => renderDrawerItem(f, false))}
                  </div>
                )}
                {drWithDeps.length > 0 && (
                  <>
                    <Text style={{ fontSize: 12, fontWeight: 600, color: '#667085', display: 'block', marginTop: drNoDeps.length > 0 ? 12 : 0, marginBottom: 6 }}>
                      Campos desactivados con dependencias
                    </Text>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {drWithDeps.map(f => renderDrawerItem(f, true))}
                    </div>
                    <Text style={{ fontSize: 11, color: '#98A2B3', display: 'block', marginTop: 6 }}>
                      Los campos con dependencias no se pueden eliminar definitivamente hasta resolverlas.
                    </Text>
                  </>
                )}
              </div>
            );
          })()}
        </div>
      </Drawer>

      <Modal
        open={showPreviewModal}
        onCancel={() => setShowPreviewModal(false)}
        footer={null}
        width={720}
        title={null}
        closable={false}
        data-testid="modal-preview-form"
        className="field-settings-modal"
        rootClassName="field-settings-modal"
        centered
        styles={{ body: { padding: 0 }, content: { borderRadius: 12, padding: 0 } }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 16px' }}>
          <Text strong style={{ fontSize: 16 }}>Previsualización del formulario</Text>
          <CloseOutlined onClick={() => setShowPreviewModal(false)} style={{ cursor: 'pointer', color: '#98A2B3', fontSize: 14 }} />
        </div>
        <Divider style={{ margin: 0 }} />
        <div style={{ maxHeight: '75vh', overflowY: 'auto', padding: '24px' }}>
        {sections.filter(s => s.id !== 'section_system').map(section => {
          const visibleFields = section.fields.filter(f => {
            if (f.id === 'sys_name_id' && f.settings?.namingMode === 'autonumber') return false;
            return f.label || f.id.startsWith('sys_');
          });
          if (visibleFields.length === 0) return null;
          return (
            <div key={section.id} style={{ marginBottom: 24 }}>
              <Text strong style={{ fontSize: 14, color: '#1D2939', display: 'block', marginBottom: 12 }}>{section.name}</Text>
              <div style={{
                display: 'grid',
                gridTemplateColumns: (section.columns || 2) === 2 ? '1fr 1fr' : '1fr',
                gap: '16px 20px',
              }}>
                {visibleFields.map(field => {
                  const span = field.colSpan === 2 ? '1 / -1' : undefined;
                  const labelNode = (
                    <div style={{ marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Text style={{ fontSize: 13, fontWeight: 500, color: '#344054' }}>{field.id === 'sys_name_id' && field.settings?.nameFieldLabel ? field.settings.nameFieldLabel : (field.label || '(sin nombre)')}</Text>
                      {field.required && <Text style={{ color: '#F04438', fontSize: 13 }}>*</Text>}
                    </div>
                  );
                  const ph = field.settings?.placeholder || '';
                  let inputNode: React.ReactNode = null;
                  switch (field.type) {
                    case 'text':
                    case 'long_number':
                    case 'autonumber_field':
                      inputNode = <Input placeholder={ph} disabled style={{ borderRadius: 8 }} data-testid={`preview-input-${field.key}`} />;
                      break;
                    case 'email':
                      inputNode = <Input placeholder={ph || 'correo@ejemplo.com'} disabled style={{ borderRadius: 8 }} prefix={<Mail size={14} color="#98A2B3" />} data-testid={`preview-email-${field.key}`} />;
                      break;
                    case 'url':
                      inputNode = <Input placeholder={ph || 'https://'} disabled style={{ borderRadius: 8 }} prefix={<Link2 size={14} color="#98A2B3" />} data-testid={`preview-url-${field.key}`} />;
                      break;
                    case 'textarea':
                      inputNode = (
                        <div>
                          {field.settings?.singleLine
                            ? <Input placeholder={ph} disabled style={{ borderRadius: 8 }} data-testid={`preview-textarea-${field.key}`} />
                            : <Input.TextArea placeholder={ph} disabled rows={3} style={{ borderRadius: 8 }} data-testid={`preview-textarea-${field.key}`} />
                          }
                          {field.settings?.showCharCount && (
                            <Text style={{ fontSize: 11, color: '#98A2B3', display: 'block', textAlign: 'right', marginTop: 2 }}>0 / {field.settings?.maxLength ?? 120}</Text>
                          )}
                        </div>
                      );
                      break;
                    case 'number':
                    case 'currency':
                    case 'percentage':
                    case 'measure':
                    case 'distance':
                      inputNode = (
                        <InputNumber
                          placeholder={ph}
                          disabled
                          style={{ width: '100%', borderRadius: 8 }}
                          prefix={field.settings?.prefix || undefined}
                          suffix={field.settings?.suffix || field.settings?.unit || field.settings?.distanceUnit || undefined}
                          data-testid={`preview-number-${field.key}`}
                        />
                      );
                      break;
                    case 'date':
                      inputNode = <Input placeholder="dd/mm/aaaa" disabled style={{ borderRadius: 8 }} suffix={<Calendar size={14} color="#98A2B3" />} data-testid={`preview-date-${field.key}`} />;
                      break;
                    case 'datetime':
                      inputNode = <Input placeholder="dd/mm/aaaa hh:mm" disabled style={{ borderRadius: 8 }} suffix={<Clock size={14} color="#98A2B3" />} data-testid={`preview-datetime-${field.key}`} />;
                      break;
                    case 'checkbox':
                      inputNode = <Checkbox disabled data-testid={`preview-checkbox-${field.key}`} />;
                      break;
                    case 'select':
                    case 'radio':
                      if (field.settings?.render === 'radio') {
                        inputNode = (
                          <Radio.Group disabled data-testid={`preview-radio-${field.key}`}>
                            {(field.options || []).map(opt => <Radio key={opt} value={opt}>{opt}</Radio>)}
                            {(!field.options || field.options.length === 0) && <Text style={{ color: '#98A2B3', fontSize: 12 }}>Sin opciones</Text>}
                          </Radio.Group>
                        );
                      } else {
                        inputNode = <Select placeholder={ph || 'Seleccionar'} disabled style={{ width: '100%' }} options={(field.options || []).map(o => ({ label: o, value: o }))} data-testid={`preview-select-${field.key}`} />;
                      }
                      break;
                    case 'multiselect':
                      inputNode = <Select mode="multiple" placeholder={ph || 'Seleccionar'} disabled style={{ width: '100%' }} options={(field.options || []).map(o => ({ label: o, value: o }))} data-testid={`preview-multiselect-${field.key}`} />;
                      break;
                    case 'phone':
                      inputNode = <Input placeholder={ph || '+52 000 000 0000'} disabled style={{ borderRadius: 8 }} prefix={<Phone size={14} color="#98A2B3" />} data-testid={`preview-phone-${field.key}`} />;
                      break;
                    case 'location':
                      inputNode = <Input placeholder="Ubicación" disabled style={{ borderRadius: 8 }} prefix={<Navigation size={14} color="#98A2B3" />} data-testid={`preview-location-${field.key}`} />;
                      break;
                    case 'file':
                      inputNode = (
                        <div style={{ border: '1px dashed #D0D5DD', borderRadius: 8, padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#98A2B3', fontSize: 13 }} data-testid={`preview-file-${field.key}`}>
                          <Paperclip size={18} style={{ marginBottom: 4 }} />
                          Arrastra un archivo o haz clic para subir
                        </div>
                      );
                      break;
                    case 'image':
                      inputNode = (
                        <div style={{ border: '1px dashed #D0D5DD', borderRadius: 8, padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#98A2B3', fontSize: 13 }} data-testid={`preview-image-${field.key}`}>
                          <ImageIcon size={18} style={{ marginBottom: 4 }} />
                          Arrastra una imagen o haz clic para subir
                        </div>
                      );
                      break;
                    case 'user_ref':
                      inputNode = <Select placeholder="Buscar usuario..." disabled style={{ width: '100%' }} data-testid={`preview-user-${field.key}`} />;
                      break;
                    case 'related_module':
                      inputNode = <Select placeholder="Buscar registro..." disabled style={{ width: '100%' }} data-testid={`preview-related-${field.key}`} />;
                      break;
                    case 'icon_picker': {
                      const previewIcons = (field.options || []).filter(k => ICON_MAP[k]);
                      inputNode = previewIcons.length > 0 ? (
                        <Select
                          disabled
                          placeholder="Seleccionar icono..."
                          style={{ width: '100%' }}
                          data-testid={`preview-icon-picker-${field.key}`}
                          options={previewIcons.map(key => {
                            const iconInfo = ICON_MAP[key];
                            const IC = iconInfo.component;
                            return {
                              label: (
                                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <IC size={16} color="#667085" />
                                  <span>{iconInfo.label}</span>
                                </span>
                              ),
                              value: key,
                            };
                          })}
                        />
                      ) : (
                        <div style={{ border: '1px dashed #D0D5DD', borderRadius: 8, padding: '12px', textAlign: 'center', color: '#98A2B3', fontSize: 13 }}>
                          Sin iconos configurados
                        </div>
                      );
                      break;
                    }
                    default:
                      inputNode = <Input placeholder={ph} disabled style={{ borderRadius: 8 }} data-testid={`preview-default-${field.key}`} />;
                  }
                  return (
                    <div key={field.id} style={{ gridColumn: span }}>
                      {labelNode}
                      {inputNode}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        </div>
      </Modal>

      <Modal
        open={showIconTransferModal}
        onCancel={() => setShowIconTransferModal(false)}
        title={null}
        closable={false}
        width={640}
        centered
        data-testid="modal-icon-transfer"
        styles={{ body: { padding: 0 }, content: { borderRadius: 12, padding: 0 }, footer: { borderTop: 'none' } }}
        footer={[
          <div key="footer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <Text style={{ fontSize: 13, color: '#667085' }}>Iconos seleccionados: {iconTransferTempKeys.length}</Text>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button onClick={() => setShowIconTransferModal(false)}>Cancelar</Button>
              <Button type="primary" style={{ background: '#2F54EB', borderRadius: 8 }} onClick={() => {
                if (selectedField && selectedSectionId) {
                  updateField(selectedSectionId, selectedField.id, { options: [...iconTransferTempKeys] });
                }
                setShowIconTransferModal(false);
              }}>Guardar</Button>
            </div>
          </div>
        ]}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 16px' }}>
          <Text strong style={{ fontSize: 16 }}>Seleccionar iconos</Text>
          <CloseOutlined onClick={() => setShowIconTransferModal(false)} style={{ cursor: 'pointer', color: '#98A2B3', fontSize: 14 }} />
        </div>
        <Divider style={{ margin: 0 }} />
        <div style={{ padding: '16px 24px 0' }}>
          <Text style={{ fontSize: 13, color: '#667085' }}>Selecciona los iconos que estarán disponibles en este campo.</Text>
        </div>
        <div style={{ padding: '16px 24px 0', display: 'flex', justifyContent: 'center' }}>
          <IconTransferPicker
            selectedIcons={iconTransferTempKeys}
            onUpdate={(updates) => {
              if (updates.options) setIconTransferTempKeys(updates.options as string[]);
            }}
          />
        </div>
        <Divider style={{ margin: 0 }} />
      </Modal>

      <Modal
        open={showLimitsModal}
        onCancel={() => setShowLimitsModal(false)}
        footer={[
          <Button key="close" type="primary" onClick={() => setShowLimitsModal(false)} data-testid="button-close-limits">
            Cerrar
          </Button>
        ]}
        title={null}
        closable={false}
        width={560}
        centered
        data-testid="modal-field-limits"
        className="field-settings-modal"
        rootClassName="field-settings-modal"
        styles={{ body: { padding: 0 }, content: { borderRadius: 12, padding: 0 }, footer: { borderTop: '1px solid #F0F0F0', padding: '12px 24px' } }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 12px' }}>
          <Text strong style={{ fontSize: 16 }}>Límites de campos del módulo</Text>
          <CloseOutlined onClick={() => setShowLimitsModal(false)} style={{ cursor: 'pointer', color: '#98A2B3', fontSize: 14 }} />
        </div>
        <Divider style={{ margin: 0 }} />
        <div style={{ padding: '12px 24px 0' }}>
          <Text style={{ fontSize: 13, color: '#667085' }}>
            Los límites aplican por módulo e incluyen campos en uso y campos desactivados (Campos sin utilizar).
          </Text>
        </div>
        <div style={{ padding: '16px 24px 20px', maxHeight: '55vh', overflowY: 'auto' }}>
          <Table
            dataSource={FIELD_LIMITS.map((row, i) => ({ ...row, key: i }))}
            columns={[
              {
                title: 'Tipo de campo',
                dataIndex: 'label',
                key: 'label',
                render: (text: string, record: any) => (
                  <div>
                    <span style={{ fontWeight: 500, color: '#344054' }}>{text}</span>
                    {'notes' in record && record.notes?.map((note: string, j: number) => (
                      <div key={j} style={{ fontSize: 11, color: '#98A2B3', fontStyle: 'italic', marginTop: 2 }}>{note}</div>
                    ))}
                  </div>
                ),
              },
              {
                title: 'Límite',
                dataIndex: 'limit',
                key: 'limit',
                width: 80,
                align: 'center' as const,
                render: (val: number) => <span style={{ color: '#667085' }}>{val}</span>,
              },
              {
                title: 'Usados',
                dataIndex: 'used',
                key: 'used',
                width: 80,
                align: 'center' as const,
                render: (val: number, record: any) => (
                  <span style={{ fontWeight: 500, color: val >= record.limit ? '#F04438' : val > 0 ? '#1867FF' : '#98A2B3' }}>{val}</span>
                ),
              },
            ]}
            pagination={false}
            size="small"
            bordered
            style={{ fontSize: 13 }}
          />
        </div>
      </Modal>

      <Modal
        open={showUnsavedModal}
        title="Cambios sin guardar"
        onCancel={() => { setShowUnsavedModal(false); delete (window as any).__templateBuilderPendingRoute; }}
        footer={[
          <Button key="stay" onClick={() => { setShowUnsavedModal(false); delete (window as any).__templateBuilderPendingRoute; }}>
            Permanecer aquí
          </Button>,
          <Button key="leave" type="primary" danger onClick={() => {
            setShowUnsavedModal(false);
            const pendingRoute = (window as any).__templateBuilderPendingRoute;
            delete (window as any).__templateBuilderPendingRoute;
            delete (window as any).__templateBuilderUnsaved;
            delete (window as any).__templateBuilderShowModal;
            if (pendingRoute) {
              window.location.href = pendingRoute;
            } else {
              onCancel();
            }
          }}>
            Sí, salir de la página
          </Button>,
        ]}
        data-testid="modal-unsaved-changes"
      >
        <Text>Tienes cambios sin guardar. ¿Qué deseas hacer?</Text>
      </Modal>

      <Modal
        open={showSaveModal}
        title={null}
        onCancel={() => setShowSaveModal(false)}
        footer={null}
        width={460}
        closable={false}
        destroyOnClose
        data-testid="modal-save-template"
        styles={{ body: { padding: '24px' } }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <Text strong style={{ fontSize: 16, color: '#1D2939' }}>Guardar plantilla</Text>
          <CloseOutlined onClick={() => setShowSaveModal(false)} style={{ fontSize: 12, color: '#98A2B3', cursor: 'pointer' }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 13, color: '#667085', display: 'block', marginBottom: 4 }}>
            Nombre de la plantilla <span style={{ color: '#F04438' }}>*</span>
          </Text>
          <Input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Ej. Plantilla principal"
            style={{ borderRadius: 8 }}
            data-testid="input-template-name"
            autoFocus
          />
        </div>
        <div style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 13, color: '#667085', display: 'block', marginBottom: 4 }}>Descripción (opcional)</Text>
          <Input.TextArea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Describe el uso de esta plantilla"
            rows={3}
            style={{ borderRadius: 8 }}
            data-testid="input-template-description"
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={() => setShowSaveModal(false)} style={{ borderRadius: 8 }}>Cancelar</Button>
          <Button type="primary" onClick={handleConfirmSave}
            style={{ borderRadius: 8, background: '#2F54EB' }} data-testid="button-confirm-save">
            Guardar
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default TemplateBuilder;
