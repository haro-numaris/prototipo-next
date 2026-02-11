import React, { useState, useCallback, useEffect } from 'react';
import { Modal, Button, Upload, Typography, Table, message, Spin } from 'antd';
import {
  InboxOutlined, DownloadOutlined, ExclamationCircleOutlined, CheckCircleOutlined,
  CloseCircleOutlined, CheckOutlined, PaperClipOutlined, DeleteOutlined,
} from '@ant-design/icons';
import type { UploadProps } from 'antd';
import Papa from 'papaparse';
import JSZip from 'jszip';
import { useABTest } from '../../lib/abTestContext';

const { Text } = Typography;
const { Dragger } = Upload;

type ImportType = 'units_devices' | 'zones' | null;

interface ImportModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (type: 'Zonas' | 'Unidades y dispositivos', totalRecords: number, importedRecords: number) => void;
}

interface CSVValidationResult {
  rowNumber: number;
  unitName: string;
  imei: string;
  isValid: boolean;
  errors: string[];
}

interface ZoneValidationResult {
  zoneName: string;
  zoneIndex: number;
  isValid: boolean;
  errors: string[];
}

const SUPPORTED_MANUFACTURERS: Record<string, string[]> = {
  'TELTONIKA': ['FMC125', 'FMC130', 'GENERICO', 'GENERIC'],
  'RUPTELA': ['GENERICO', 'GENERIC'],
  'SUNTECH': ['GENERICO', 'GENERIC'],
};

const normalizeText = (text: string): string =>
  text.trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '');

const HEADER_MAPPING: Record<string, string> = {
  'nombre de unidad': 'unit_name', 'nombre de unidad*': 'unit_name',
  'descripción de unidad': 'unit_description', 'descripcion de unidad': 'unit_description',
  'fabricante': 'device_manufacturer', 'fabricante*': 'device_manufacturer',
  'fabricante del dispositivo': 'device_manufacturer', 'fabricante del dispositivo*': 'device_manufacturer',
  'modelo': 'device_model', 'modelo*': 'device_model',
  'modelo del dispositivo': 'device_model', 'modelo del dispositivo*': 'device_model',
  'identificador': 'device_imei', 'identificador*': 'device_imei',
  'identificador del dispositivo': 'device_imei', 'identificador del dispositivo*': 'device_imei',
  'teléfono del dispositivo': 'device_phone', 'telefono del dispositivo': 'device_phone',
  'teléfono de dispositivo': 'device_phone', 'telefono de dispositivo': 'device_phone',
  'contraseña del dispositivo': 'device_password', 'contrasena del dispositivo': 'device_password',
  'contraseña de dispositivo': 'device_password', 'contrasena de dispositivo': 'device_password',
  'unit_name': 'unit_name', 'device_manufacturer': 'device_manufacturer',
  'device_model': 'device_model', 'device_imei': 'device_imei',
  'device_phone': 'device_phone', 'device_password': 'device_password',
};

const sanitizeCSVField = (value: string): string => {
  if (typeof value !== 'string') return String(value || '');
  if (/^[=+\-@]/.test(value)) return "'" + value;
  return value;
};

const REQUIRED_HEADERS = ['unit_name', 'device_manufacturer', 'device_imei'];

const parseAndValidateCSV = (content: string): { structureError: boolean; results: CSVValidationResult[] } => {
  const parsed = Papa.parse(content, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h: string) => HEADER_MAPPING[h.trim().toLowerCase()] || h.trim().toLowerCase(),
  });

  if (!parsed.data || parsed.data.length === 0) {
    return { structureError: true, results: [] };
  }

  const headers = parsed.meta.fields || [];
  const missingRequired = REQUIRED_HEADERS.filter(h => !headers.includes(h));
  if (missingRequired.length > 0) {
    return { structureError: true, results: [] };
  }

  const imeiSet = new Set<string>();
  const results: CSVValidationResult[] = (parsed.data as Record<string, string>[]).map((row, i) => {
    const errors: string[] = [];
    const unitName = sanitizeCSVField(row['unit_name'] || '');
    const manufacturer = sanitizeCSVField(row['device_manufacturer'] || '');
    const model = sanitizeCSVField(row['device_model'] || '');
    const imei = sanitizeCSVField(row['device_imei'] || '');

    if (!unitName) errors.push('Nombre de unidad es obligatorio');
    if (!manufacturer) errors.push('Fabricante es obligatorio');
    else if (!SUPPORTED_MANUFACTURERS[normalizeText(manufacturer)]) errors.push(`Fabricante "${manufacturer}" no soportado`);

    if (!model) errors.push('Modelo es obligatorio');
    else if (manufacturer) {
      const nm = normalizeText(manufacturer);
      if (SUPPORTED_MANUFACTURERS[nm]) {
        if (nm === 'TELTONIKA') {
          const nModel = normalizeText(model).replace(/-/g, '');
          if (!['FMC125', 'FMC130', 'GENERICO', 'GENERIC'].includes(nModel)) {
            errors.push(`Modelo "${model}" no reconocido para Teltonika`);
          }
        } else {
          const nModel = normalizeText(model);
          if (!['GENERICO', 'GENERIC'].includes(nModel)) {
            errors.push(`Modelo "${model}" no reconocido para ${nm}`);
          }
        }
      }
    }

    if (!imei) errors.push('Identificador es obligatorio');
    else if (!/^\d{15}$/.test(imei)) errors.push('Identificador debe ser exactamente 15 dígitos');
    else if (imeiSet.has(imei)) errors.push('Identificador duplicado en el archivo');
    else imeiSet.add(imei);

    return { rowNumber: i + 1, unitName, imei, isValid: errors.length === 0, errors };
  });

  return { structureError: false, results };
};

const parseKMLContent = (content: string): { globalError?: string; zones: { name: string; pointCount: number; hasPolygon: boolean; coordinates: [number, number][] }[] } => {
  const parser = new DOMParser();
  let doc: Document;
  try { doc = parser.parseFromString(content, 'text/xml'); } catch {
    return { globalError: 'Error al leer el archivo.', zones: [] };
  }
  if (doc.querySelector('parsererror')) return { globalError: 'Error al leer el archivo.', zones: [] };
  if (!doc.querySelector('kml')) return { globalError: 'El archivo no es un KML válido.', zones: [] };

  const placemarks = doc.querySelectorAll('Placemark');
  if (placemarks.length === 0) return { globalError: 'El archivo no contiene zonas.', zones: [] };

  const zones: { name: string; pointCount: number; hasPolygon: boolean; coordinates: [number, number][] }[] = [];
  placemarks.forEach(pm => {
    const name = pm.querySelector('name')?.textContent?.trim() || '';
    const polygon = pm.querySelector('Polygon');
    const multi = pm.querySelector('MultiGeometry');
    let coords: [number, number][] = [];
    let hasPolygon = false;

    const extractCoords = (el: Element): [number, number][] => {
      const outer = el.querySelector('outerBoundaryIs');
      let ce = outer?.querySelector('LinearRing')?.querySelector('coordinates') || el.querySelector('coordinates');
      const text = ce?.textContent?.trim() || '';
      return text.split(/\s+/).filter(Boolean).map(p => {
        const [lng, lat] = p.split(',').map(Number);
        return [lng, lat] as [number, number];
      }).filter(([lng, lat]) => !isNaN(lng) && !isNaN(lat));
    };

    if (polygon) { hasPolygon = true; coords = extractCoords(polygon); }
    else if (multi) {
      const mp = multi.querySelector('Polygon');
      if (mp) { hasPolygon = true; coords = extractCoords(mp); }
    }

    zones.push({ name, pointCount: coords.length, hasPolygon, coordinates: coords });
  });

  return { zones };
};

const validateZones = (zones: { name: string; pointCount: number; hasPolygon: boolean; coordinates: [number, number][] }[]): ZoneValidationResult[] => {
  const nameSet = new Set<string>();
  return zones.map((z, i) => {
    const errors: string[] = [];
    const zoneName = z.name || `Zona ${i + 1}`;

    if (!z.name) errors.push('Falta el nombre');
    else {
      if (nameSet.has(z.name.toLowerCase())) errors.push('Nombre duplicado');
      nameSet.add(z.name.toLowerCase());
    }

    if (!z.hasPolygon) errors.push('No es un polígono válido');
    else if (z.pointCount < 3) errors.push(`Muy pocos puntos (${z.pointCount}), mínimo 3`);
    else if (z.pointCount > 500) errors.push(`Demasiados puntos (${z.pointCount}), máximo 500`);
    else {
      for (const [lng, lat] of z.coordinates) {
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) { errors.push('Coordenada fuera de rango'); break; }
      }
      if (z.coordinates.length >= 3) {
        const f = z.coordinates[0]; const l = z.coordinates[z.coordinates.length - 1];
        if (Math.abs(f[0] - l[0]) > 0.000001 || Math.abs(f[1] - l[1]) > 0.000001) errors.push('Polígono no está cerrado');
      }
    }
    return { zoneName, zoneIndex: i + 1, isValid: errors.length === 0, errors };
  });
};

const generateTemplateCSV = (): string => {
  const headers = ['Nombre de unidad*', 'Descripción de unidad', 'Fabricante del dispositivo*', 'Modelo del dispositivo*', 'Identificador del dispositivo*', 'Teléfono del dispositivo', 'Contraseña del dispositivo'];
  const example = ['Unidad Ejemplo', 'Descripción', 'Teltonika', 'FMC125', '123456789012345', '+52 555 123 4567', 'password123'];
  return headers.join(',') + '\n' + example.join(',');
};

const StepIndicator: React.FC<{ steps: string[]; current: number }> = ({ steps, current }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, padding: '16px 24px', borderBottom: '1px solid #e8e8e8' }}>
    {steps.map((label, i) => {
      const isCompleted = i < current;
      const isCurrent = i === current;
      return (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 600,
            background: isCompleted ? 'rgba(24,103,255,0.1)' : isCurrent ? '#1867FF' : '#f5f5f5',
            border: isCompleted ? '1px solid rgba(24,103,255,0.3)' : isCurrent ? 'none' : '1px solid #d9d9d9',
            color: isCompleted ? '#1867FF' : isCurrent ? '#fff' : '#8c8c8c',
            position: 'relative',
          }}>
            {isCompleted ? <CheckOutlined style={{ fontSize: 12 }} /> : i + 1}
            {isCurrent && <div style={{ position: 'absolute', bottom: -4, left: 4, right: 4, height: 3, background: '#1867FF', borderRadius: 2 }} />}
          </div>
          <Text style={{ fontSize: 13, color: isCurrent ? '#1D2939' : '#8c8c8c', fontWeight: isCurrent ? 600 : 400 }}>{label}</Text>
          {i < steps.length - 1 && <div style={{ width: 40, height: 1, background: '#e8e8e8' }} />}
        </div>
      );
    })}
  </div>
);

const ImportModal: React.FC<ImportModalProps> = ({ open, onClose, onSuccess }) => {
  const { flow } = useABTest();
  const isFlowC = flow === 'C';
  const steps = isFlowC ? ['Seleccionar tipo', 'Cargar archivo', 'Confirmar'] : ['Cargar archivo', 'Confirmar'];

  const [currentStep, setCurrentStep] = useState(isFlowC ? 0 : 0);
  const [importType, setImportType] = useState<ImportType>(isFlowC ? null : 'units_devices');
  const [file, setFile] = useState<File | null>(null);
  const [structureError, setStructureError] = useState(false);
  const [csvResults, setCsvResults] = useState<CSVValidationResult[]>([]);
  const [zoneResults, setZoneResults] = useState<ZoneValidationResult[]>([]);
  const [kmlGlobalError, setKmlGlobalError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [showKmlReqs, setShowKmlReqs] = useState(false);
  const [testFileType, setTestFileType] = useState<string | null>(null);

  const uploadStepIndex = isFlowC ? 1 : 0;
  const confirmStepIndex = isFlowC ? 2 : 1;

  const resetModal = useCallback(() => {
    setCurrentStep(isFlowC ? 0 : 0);
    setImportType(isFlowC ? null : 'units_devices');
    setFile(null);
    setStructureError(false);
    setCsvResults([]);
    setZoneResults([]);
    setKmlGlobalError(null);
    setIsValidating(false);
    setIsImporting(false);
    setShowKmlReqs(false);
    setTestFileType(null);
  }, [isFlowC]);

  useEffect(() => { if (open) resetModal(); }, [open, resetModal]);

  const validCount = importType === 'units_devices' ? csvResults.filter(r => r.isValid).length : zoneResults.filter(r => r.isValid).length;
  const errorCount = importType === 'units_devices' ? csvResults.filter(r => !r.isValid).length : zoneResults.filter(r => !r.isValid).length;
  const totalCount = importType === 'units_devices' ? csvResults.length : zoneResults.length;

  const loadTestFile = async (fileName: string) => {
    try {
      const response = await fetch(`/test-files/${fileName}`);
      const text = await response.text();
      const blob = new Blob([text], { type: fileName.endsWith('.csv') ? 'text/csv' : 'application/xml' });
      const tf = new File([blob], fileName);
      setFile(tf);
      setStructureError(false);
      setKmlGlobalError(null);
    } catch { message.error('Error al cargar archivo de prueba'); }
  };

  const handleFileUpload = (f: File) => {
    if (importType === 'units_devices') {
      if (!f.name.toLowerCase().endsWith('.csv')) { message.error('Solo se aceptan archivos CSV'); return false; }
    } else {
      if (!f.name.toLowerCase().endsWith('.kml') && !f.name.toLowerCase().endsWith('.kmz')) { message.error('Solo se aceptan archivos KML/KMZ'); return false; }
    }
    if (f.size > 5 * 1024 * 1024) { message.error('El archivo excede 5 MB'); return false; }
    if (f.size === 0) { message.error('El archivo está vacío'); return false; }
    setFile(f);
    setStructureError(false);
    setKmlGlobalError(null);
    return false;
  };

  const handleValidate = async () => {
    if (!file) return;
    setIsValidating(true);
    setCsvResults([]);
    setZoneResults([]);

    const minDelay = new Promise(r => setTimeout(r, 3000));

    if (importType === 'units_devices') {
      const text = await file.text();
      const { structureError: se, results } = parseAndValidateCSV(text);
      await minDelay;
      if (se) { setStructureError(true); setIsValidating(false); return; }
      setCsvResults(results);
    } else {
      let content = '';
      if (file.name.toLowerCase().endsWith('.kmz')) {
        try {
          const zip = await JSZip.loadAsync(file);
          const kmlFile = Object.values(zip.files).find(f => f.name.endsWith('.kml'));
          if (kmlFile) content = await kmlFile.async('text');
          else { setKmlGlobalError('No se encontró archivo KML dentro del KMZ'); setIsValidating(false); return; }
        } catch { setKmlGlobalError('Error al descomprimir KMZ'); setIsValidating(false); return; }
      } else {
        content = await file.text();
      }
      const parsed = parseKMLContent(content);
      await minDelay;
      if (parsed.globalError) { setKmlGlobalError(parsed.globalError); setStructureError(true); setIsValidating(false); return; }
      if (parsed.zones.length > 100) { setKmlGlobalError('Máximo 100 zonas por importación'); setIsValidating(false); return; }
      const validated = validateZones(parsed.zones);
      setZoneResults(validated);
    }

    setIsValidating(false);
    setCurrentStep(confirmStepIndex);
  };

  const handleImport = () => {
    setIsImporting(true);
    setTimeout(() => {
      setIsImporting(false);
      const type = importType === 'zones' ? 'Zonas' : 'Unidades y dispositivos';
      onSuccess(type as any, totalCount, validCount);
    }, 3000);
  };

  const downloadErrors = () => {
    if (importType === 'units_devices') {
      const rows = csvResults.filter(r => !r.isValid);
      const csv = ['Unidad,Identificador de dispositivo,Error',
        ...rows.map(r => `"${r.unitName}","${r.imei}","${r.errors.join('; ')}"`)].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'errores_importacion.csv'; a.click();
      URL.revokeObjectURL(url);
    } else {
      const rows = zoneResults.filter(r => !r.isValid);
      const csv = ['Zona,Nombre,Estado,Errores',
        ...rows.map(r => `"${r.zoneIndex}","${r.zoneName}","Error","${r.errors.join('; ')}"`)].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'errores_zonas.csv'; a.click();
      URL.revokeObjectURL(url);
    }
  };

  const canGoBack = currentStep > 0 && !isImporting && !isValidating;
  const showFooter = !(isFlowC && currentStep === 0);

  const getPrimaryLabel = () => {
    if (currentStep === uploadStepIndex) return 'Validar archivo';
    if (currentStep === confirmStepIndex) return `Importar (${validCount})`;
    return 'Siguiente';
  };

  const isPrimaryDisabled = () => {
    if (currentStep === uploadStepIndex) return !file || structureError;
    if (currentStep === confirmStepIndex) return validCount === 0 || isImporting;
    return false;
  };

  const handlePrimary = () => {
    if (currentStep === uploadStepIndex) handleValidate();
    else if (currentStep === confirmStepIndex) handleImport();
  };

  const renderTypeSelection = () => (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div
          data-testid="card-type-units"
          onClick={() => { setImportType('units_devices'); setCurrentStep(1); }}
          style={{
            padding: 24, borderRadius: 12, cursor: 'pointer', transition: '0.2s',
            border: importType === 'units_devices' ? '2px solid #1867FF' : '1px solid #d9d9d9',
            background: importType === 'units_devices' ? 'rgba(24,103,255,0.04)' : '#fff',
            textAlign: 'center',
          }}
        >
          <div style={{ width: 56, height: 56, borderRadius: 12, background: '#FED7AA', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="3" width="15" height="13" rx="2" ry="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
          </div>
          <Text strong style={{ display: 'block', fontSize: 15 }}>Unidades y Dispositivos</Text>
          <Text style={{ color: '#8c8c8c', fontSize: 13 }}>Importa registros desde un archivo CSV.</Text>
        </div>
        <div
          data-testid="card-type-zones"
          onClick={() => { setImportType('zones'); setCurrentStep(1); }}
          style={{
            padding: 24, borderRadius: 12, cursor: 'pointer', transition: '0.2s',
            border: importType === 'zones' ? '2px solid #1867FF' : '1px solid #d9d9d9',
            background: importType === 'zones' ? 'rgba(24,103,255,0.04)' : '#fff',
            textAlign: 'center',
          }}
        >
          <div style={{ width: 56, height: 56, borderRadius: 12, background: '#BAE6FD', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
          </div>
          <Text strong style={{ display: 'block', fontSize: 15 }}>Zonas</Text>
          <Text style={{ color: '#8c8c8c', fontSize: 13 }}>Importa geocercas desde un archivo KML/KMZ.</Text>
        </div>
      </div>
    </div>
  );

  const renderFileUpload = () => (
    <div style={{ padding: 24 }}>
      {structureError && (
        <div style={{ padding: 12, background: 'rgba(255,77,79,0.08)', border: '1px solid rgba(255,77,79,0.3)', borderRadius: 8, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
          <Text style={{ color: '#ff4d4f', fontSize: 13 }}>
            Estructura de archivo no válida. Verifica que el archivo tenga los encabezados correctos.
          </Text>
        </div>
      )}
      {kmlGlobalError && (
        <div style={{ padding: 12, background: 'rgba(255,77,79,0.08)', border: '1px solid rgba(255,77,79,0.3)', borderRadius: 8, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
          <Text style={{ color: '#ff4d4f', fontSize: 13 }}>{kmlGlobalError}</Text>
        </div>
      )}

      {importType === 'units_devices' && (
        <div style={{ padding: 12, background: 'rgba(250,173,20,0.1)', border: '1px solid rgba(250,173,20,0.3)', borderRadius: 8, marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ExclamationCircleOutlined style={{ color: '#faad14' }} />
            <Text style={{ fontSize: 13 }}>Usa la plantilla para evitar errores de captura.</Text>
          </div>
          <a
            href="#"
            data-testid="link-download-template"
            style={{ color: '#1867FF', fontSize: 13, whiteSpace: 'nowrap' }}
            onClick={e => {
              e.preventDefault();
              const csv = generateTemplateCSV();
              const blob = new Blob([csv], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url; a.download = 'plantilla_importacion.csv'; a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Descargar plantilla
          </a>
        </div>
      )}

      {importType === 'zones' && (
        <div style={{ padding: 12, background: 'rgba(250,173,20,0.1)', border: '1px solid rgba(250,173,20,0.3)', borderRadius: 8, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ExclamationCircleOutlined style={{ color: '#faad14' }} />
              <Text style={{ fontSize: 13 }}>Asegúrate de cumplir con los requisitos mínimos del archivo.</Text>
            </div>
            <a
              href="#"
              style={{ color: '#1867FF', fontSize: 13, whiteSpace: 'nowrap' }}
              onClick={e => { e.preventDefault(); setShowKmlReqs(!showKmlReqs); }}
            >
              {showKmlReqs ? 'Ocultar requisitos' : 'Ver requisitos'}
            </a>
          </div>
          {showKmlReqs && (
            <div style={{ marginTop: 12, padding: 12, background: '#fafafa', borderRadius: 8, fontSize: 12, color: '#595959', lineHeight: '20px' }}>
              <ul style={{ margin: 0, paddingLeft: 16 }}>
                <li>Formato KML o KMZ</li>
                <li>Cada zona debe tener un nombre único</li>
                <li>Debe contener polígonos (Polygon o MultiGeometry)</li>
                <li>Mínimo 3 puntos, máximo 500 puntos por zona</li>
                <li>Máximo 100 zonas por importación</li>
                <li>Tamaño máximo: 5 MB</li>
                <li>Polígonos deben estar cerrados</li>
              </ul>
            </div>
          )}
        </div>
      )}

      {!file ? (
        <div style={{ background: '#f5f5f5', border: '1px solid #D9D9D9', borderRadius: 8 }}>
          <Dragger
            accept={importType === 'units_devices' ? '.csv' : '.kml,.kmz'}
            showUploadList={false}
            beforeUpload={handleFileUpload}
            data-testid="upload-dragger"
            style={{ background: 'transparent', border: 'none' }}
          >
            <p><InboxOutlined style={{ fontSize: 40, color: '#8c8c8c' }} /></p>
            <p style={{ color: '#3F3F3F', fontSize: 14 }}>
              Haz click o arrastra el archivo {importType === 'units_devices' ? 'CSV' : 'KML/KMZ'} aquí.
            </p>
            <p style={{ color: '#8c8c8c', fontSize: 12 }}>
              {importType === 'units_devices'
                ? 'Asegúrate que sea en formato CSV, máx. 5 MB.'
                : 'Formatos aceptados: .kml, .kmz. Máx. 5 MB.'}
            </p>
          </Dragger>
        </div>
      ) : (
        <div style={{ padding: 12, background: '#fff', border: '1px solid #F0F0F0', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <PaperClipOutlined style={{ color: '#8c8c8c' }} />
            <Text style={{ fontSize: 13 }}>{file.name}</Text>
          </div>
          <Button
            type="text"
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => { setFile(null); setStructureError(false); setKmlGlobalError(null); }}
            data-testid="button-remove-file"
          >
            Quitar
          </Button>
        </div>
      )}
    </div>
  );

  const renderValidating = () => (
    <div style={{ padding: '80px 24px', textAlign: 'center' }}>
      <Spin size="large" />
      <Text strong style={{ display: 'block', marginTop: 16, fontSize: 16 }}>Validando datos...</Text>
      <Text style={{ color: '#8c8c8c', display: 'block', marginTop: 4 }}>Verificando estructura y contenido del archivo</Text>
    </div>
  );

  const renderImporting = () => (
    <div style={{ padding: '80px 24px', textAlign: 'center' }}>
      <Spin size="large" />
      <Text strong style={{ display: 'block', marginTop: 16, fontSize: 16 }}>
        Importando {importType === 'zones' ? 'zonas' : 'unidades y dispositivos'}...
      </Text>
      <Text style={{ color: '#8c8c8c', display: 'block', marginTop: 4 }}>Guardando los registros en la base de datos</Text>
    </div>
  );

  const renderConfirm = () => (
    <div style={{ padding: 24 }}>
      <div style={{ background: '#f5f5f5', border: '1px solid #D9D9D9', borderRadius: 8, padding: 16, marginBottom: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          <div style={{ background: '#fff', border: '1px solid #F0F0F0', borderRadius: 8, padding: 16, textAlign: 'center' }}>
            <Text style={{ color: '#262626', fontSize: 24, fontWeight: 700, display: 'block' }}>{totalCount}</Text>
            <Text style={{ color: '#8c8c8c', fontSize: 12 }}>Total {importType === 'zones' ? 'zonas' : 'filas'}</Text>
          </div>
          <div style={{ background: '#fff', border: '1px solid #F0F0F0', borderRadius: 8, padding: 16, textAlign: 'center' }}>
            <Text style={{ color: '#52c41a', fontSize: 24, fontWeight: 700, display: 'block' }}>{validCount}</Text>
            <Text style={{ color: '#8c8c8c', fontSize: 12 }}>Válidas</Text>
          </div>
          <div style={{ background: '#fff', border: '1px solid #F0F0F0', borderRadius: 8, padding: 16, textAlign: 'center' }}>
            <Text style={{ color: '#ff4d4f', fontSize: 24, fontWeight: 700, display: 'block' }}>{errorCount}</Text>
            <Text style={{ color: '#8c8c8c', fontSize: 12 }}>Con errores</Text>
          </div>
        </div>
      </div>

      {errorCount === 0 ? (
        <div style={{ padding: 16, background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
          <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 20 }} />
          <Text style={{ fontWeight: 600, fontSize: 16 }}>No se encontraron errores en el archivo analizado.</Text>
        </div>
      ) : (
        <>
          <div style={{ padding: 12, background: '#fff1f0', border: '1px solid #ffa39e', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: 16 }} />
            <Text style={{ fontWeight: 600, color: '#ff4d4f' }}>Errores encontrados ({errorCount})</Text>
          </div>

          {importType === 'units_devices' ? (
            <Table
              size="small"
              bordered
              scroll={{ y: 200 }}
              pagination={false}
              dataSource={csvResults.filter(r => !r.isValid)}
              rowKey="rowNumber"
              columns={[
                { title: 'Fila', dataIndex: 'rowNumber', width: 50 },
                { title: 'Unidad', dataIndex: 'unitName', width: 100, ellipsis: true },
                { title: 'Identificador', dataIndex: 'imei', width: 130, ellipsis: true },
                { title: 'Errores', dataIndex: 'errors', width: 300, ellipsis: true, render: (e: string[]) => e.join('; ') },
              ]}
              data-testid="table-csv-errors"
            />
          ) : (
            <Table
              size="small"
              bordered
              scroll={{ y: 200 }}
              pagination={false}
              dataSource={zoneResults.filter(r => !r.isValid)}
              rowKey="zoneIndex"
              columns={[
                { title: 'Zona', dataIndex: 'zoneIndex', width: 60 },
                { title: 'Nombre', dataIndex: 'zoneName', width: 180, ellipsis: true },
                { title: 'Errores', dataIndex: 'errors', render: (e: string[]) => e.join('; ') },
              ]}
              data-testid="table-zone-errors"
            />
          )}

          <Button
            icon={<DownloadOutlined />}
            onClick={downloadErrors}
            style={{ marginTop: 12 }}
            data-testid="button-download-errors"
          >
            Descargar listado de errores
          </Button>
        </>
      )}
    </div>
  );

  const renderContent = () => {
    if (isValidating) return renderValidating();
    if (isImporting) return renderImporting();
    if (isFlowC && currentStep === 0) return renderTypeSelection();
    if (currentStep === uploadStepIndex) return renderFileUpload();
    if (currentStep === confirmStepIndex) return renderConfirm();
    return null;
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      width={720}
      centered
      destroyOnClose
      title={null}
      footer={null}
      closable={false}
      styles={{ body: { padding: 0 } }}
    >
      <StepIndicator steps={steps} current={currentStep} />
      {renderContent()}
      {showFooter && !isValidating && !isImporting && (
        <div style={{ padding: '12px 24px', borderTop: '1px solid #e8e8e8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            {canGoBack && (
              <Button onClick={() => setCurrentStep(currentStep - 1)} data-testid="button-prev">
                Anterior
              </Button>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button onClick={onClose} data-testid="button-cancel">Cancelar</Button>
            <Button
              type="primary"
              disabled={isPrimaryDisabled()}
              onClick={handlePrimary}
              data-testid="button-primary"
              style={isPrimaryDisabled() ? { background: '#f5f5f5', borderColor: '#f5f5f5', color: '#8c8c8c' } : {}}
            >
              {getPrimaryLabel()}
            </Button>
          </div>
        </div>
      )}

      <div style={{
        position: 'fixed', bottom: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 2000,
        display: open ? 'flex' : 'none', gap: 8,
        background: '#1F1F1F', borderRadius: 8, padding: '8px 12px',
      }}>
        {(importType === 'units_devices' || !isFlowC) && currentStep === uploadStepIndex && (
          <>
            <Button size="small" style={{ background: 'transparent', color: '#fff', border: '1px solid #555' }} onClick={() => loadTestFile('archivo_sin_errores.csv')}>CSV sin errores</Button>
            <Button size="small" style={{ background: 'transparent', color: '#fff', border: '1px solid #555' }} onClick={() => loadTestFile('archivo_con_errores.csv')}>CSV con errores</Button>
            <Button size="small" style={{ background: 'transparent', color: '#fff', border: '1px solid #555' }} onClick={() => loadTestFile('archivo_erroneo.csv')}>CSV erróneo</Button>
          </>
        )}
        {importType === 'zones' && isFlowC && currentStep === uploadStepIndex && (
          <>
            <Button size="small" style={{ background: 'transparent', color: '#fff', border: '1px solid #555' }} onClick={() => loadTestFile('zonas_sin_errores.kml')}>KML sin errores</Button>
            <Button size="small" style={{ background: 'transparent', color: '#fff', border: '1px solid #555' }} onClick={() => loadTestFile('zonas_con_errores.kml')}>KML con errores</Button>
            <Button size="small" style={{ background: 'transparent', color: '#fff', border: '1px solid #555' }} onClick={() => loadTestFile('zonas_formato_erroneo.txt')}>KML erróneo</Button>
          </>
        )}
      </div>
    </Modal>
  );
};

export default ImportModal;
