import React, { useState, useCallback } from 'react';
import { Modal, Button, Upload, Typography, Alert, Table, message, Spin } from 'antd';
import { InboxOutlined, DownloadOutlined, WarningOutlined, CheckCircleOutlined, CloseCircleOutlined, CheckOutlined, LeftOutlined, RightOutlined, PaperClipOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import Papa from 'papaparse';

const { Title, Text } = Typography;
const { Dragger } = Upload;

interface ZoneImportRow {
  rowNumber: number;
  zone_name: string;
  zone_type: string;
  description: string;
  external_id: string;
  color: string;
  center_lat: string;
  center_lng: string;
  radius_m: string;
  polygon_wkt: string;
}

interface NormalizedZoneRow {
  zone_name: string;
  zone_type: 'CIRCULAR' | 'POLIGONAL';
  description: string;
  external_id: string;
  color: string;
  center_lat?: number;
  center_lng?: number;
  radius_m?: number;
  polygon_wkt?: string;
}

interface ValidationResult {
  row: ZoneImportRow;
  isValid: boolean;
  errors: string[];
  warnings: string[];
  normalized?: NormalizedZoneRow;
}

export interface CreatedZone {
  id: string;
  name: string;
  description: string;
  type: 'CIRCULAR' | 'POLIGONAL';
  createdBy: string;
  createdAt: string;
  modifiedBy: string;
  modifiedAt: string;
}

interface ImportZonesModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (createdZones: CreatedZone[]) => void;
}

const HEADER_MAPPING: Record<string, string> = {
  'nombre de zona': 'zone_name',
  'tipo de zona': 'zone_type',
  'descripción': 'description',
  'descripcion': 'description',
  'id externo': 'external_id',
  'color (hex)': 'color',
  'centro (latitud)': 'center_lat',
  'centro (longitud)': 'center_lng',
  'radio (metros)': 'radius_m',
  'polígono (wkt)': 'polygon_wkt',
  'poligono (wkt)': 'polygon_wkt',
};

const normalizeHeader = (header: string): string => {
  const normalized = header.trim().toLowerCase();
  return HEADER_MAPPING[normalized] || normalized;
};

const sanitizeCSVField = (value: string): string => {
  if (typeof value !== 'string') return String(value || '');
  if (/^[=+\-@]/.test(value)) {
    return "'" + value;
  }
  return value;
};

const parseWKTPolygon = (wkt: string): { points: [number, number][]; valid: boolean; error?: string } => {
  const trimmed = wkt.trim();
  
  if (!trimmed.toUpperCase().startsWith('POLYGON((') || !trimmed.endsWith('))')) {
    return { points: [], valid: false, error: 'El formato WKT debe iniciar con POLYGON(( y terminar con ))' };
  }
  
  const coordsStr = trimmed.slice(9, -2);
  const pointStrs = coordsStr.split(',').map(p => p.trim());
  
  if (pointStrs.length < 4) {
    return { points: [], valid: false, error: 'El polígono debe tener al menos 4 puntos (cerrado)' };
  }
  
  const points: [number, number][] = [];
  
  for (const pointStr of pointStrs) {
    const parts = pointStr.split(/\s+/);
    if (parts.length < 2) {
      return { points: [], valid: false, error: `Punto inválido: ${pointStr}` };
    }
    
    const lng = parseFloat(parts[0]);
    const lat = parseFloat(parts[1]);
    
    if (isNaN(lng) || isNaN(lat)) {
      return { points: [], valid: false, error: `Coordenadas no numéricas: ${pointStr}` };
    }
    
    if (lat < -90 || lat > 90) {
      return { points: [], valid: false, error: `Latitud fuera de rango (-90 a 90): ${lat}` };
    }
    
    if (lng < -180 || lng > 180) {
      return { points: [], valid: false, error: `Longitud fuera de rango (-180 a 180): ${lng}` };
    }
    
    points.push([lng, lat]);
  }
  
  return { points, valid: true };
};

const isPolygonClosed = (points: [number, number][]): boolean => {
  if (points.length < 2) return false;
  const first = points[0];
  const last = points[points.length - 1];
  return first[0] === last[0] && first[1] === last[1];
};

const closePolygon = (points: [number, number][]): [number, number][] => {
  if (isPolygonClosed(points)) return points;
  return [...points, points[0]];
};

const pointsToWKT = (points: [number, number][]): string => {
  const coordStr = points.map(([lng, lat]) => `${lng} ${lat}`).join(', ');
  return `POLYGON((${coordStr}))`;
};

const parseCSV = (content: string): { headers: string[]; rows: Record<string, string>[] } => {
  const result = Papa.parse(content, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header: string) => normalizeHeader(header),
  });
  
  if (result.errors.length > 0 || !result.data || result.data.length === 0) {
    return { headers: [], rows: [] };
  }
  
  const headers = result.meta.fields || [];
  const rows = result.data as Record<string, string>[];
  
  return { headers, rows };
};

const validateRow = (
  row: Record<string, string>, 
  rowNumber: number, 
  externalIdSet: Set<string>,
  nameSet: Set<string>
): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  const importRow: ZoneImportRow = {
    rowNumber,
    zone_name: sanitizeCSVField(row['zone_name'] || ''),
    zone_type: sanitizeCSVField(row['zone_type'] || ''),
    description: sanitizeCSVField(row['description'] || ''),
    external_id: sanitizeCSVField(row['external_id'] || ''),
    color: sanitizeCSVField(row['color'] || ''),
    center_lat: sanitizeCSVField(row['center_lat'] || ''),
    center_lng: sanitizeCSVField(row['center_lng'] || ''),
    radius_m: sanitizeCSVField(row['radius_m'] || ''),
    polygon_wkt: row['polygon_wkt'] || '',
  };
  
  if (!importRow.zone_name) {
    errors.push('Nombre de zona es obligatorio');
  } else {
    if (nameSet.has(importRow.zone_name.toLowerCase())) {
      warnings.push('Nombre de zona duplicado en el archivo');
    }
    nameSet.add(importRow.zone_name.toLowerCase());
  }
  
  if (!importRow.zone_type) {
    errors.push('Tipo de zona es obligatorio');
  }
  
  const normalizedType = importRow.zone_type.trim().toUpperCase();
  if (normalizedType !== 'CIRCULAR' && normalizedType !== 'POLIGONAL') {
    if (importRow.zone_type) {
      errors.push(`Tipo de zona inválido: "${importRow.zone_type}". Debe ser CIRCULAR o POLIGONAL`);
    }
  } else if (normalizedType !== importRow.zone_type.trim()) {
    warnings.push(`Tipo de zona normalizado a ${normalizedType}`);
  }
  
  if (importRow.external_id) {
    if (externalIdSet.has(importRow.external_id)) {
      errors.push('ID externo duplicado en archivo');
    }
    externalIdSet.add(importRow.external_id);
  }
  
  let normalized: NormalizedZoneRow | undefined;
  
  if (normalizedType === 'CIRCULAR') {
    if (!importRow.center_lat) {
      errors.push('Centro (latitud) es obligatorio para zonas CIRCULAR');
    }
    if (!importRow.center_lng) {
      errors.push('Centro (longitud) es obligatorio para zonas CIRCULAR');
    }
    if (!importRow.radius_m) {
      errors.push('Radio (metros) es obligatorio para zonas CIRCULAR');
    }
    
    const lat = parseFloat(importRow.center_lat);
    const lng = parseFloat(importRow.center_lng);
    const radius = parseFloat(importRow.radius_m);
    
    if (importRow.center_lat && (isNaN(lat) || lat < -90 || lat > 90)) {
      errors.push('Centro (latitud) debe estar entre -90 y 90');
    }
    
    if (importRow.center_lng && (isNaN(lng) || lng < -180 || lng > 180)) {
      errors.push('Centro (longitud) debe estar entre -180 y 180');
    }
    
    if (importRow.radius_m) {
      if (isNaN(radius) || radius <= 0) {
        errors.push('Radio (metros) debe ser un número mayor a 0');
      } else if (radius > 100000) {
        errors.push('Radio (metros) excede el máximo permitido (100,000m)');
      }
    }
    
    if (errors.length === 0) {
      normalized = {
        zone_name: importRow.zone_name,
        zone_type: 'CIRCULAR',
        description: importRow.description,
        external_id: importRow.external_id,
        color: importRow.color,
        center_lat: lat,
        center_lng: lng,
        radius_m: radius,
      };
    }
  } else if (normalizedType === 'POLIGONAL') {
    if (!importRow.polygon_wkt) {
      errors.push('Polígono (WKT) es obligatorio para zonas POLIGONAL');
    } else {
      const parseResult = parseWKTPolygon(importRow.polygon_wkt);
      
      if (!parseResult.valid) {
        errors.push(parseResult.error || 'WKT inválido');
      } else {
        let points = parseResult.points;
        let finalWKT = importRow.polygon_wkt;
        
        if (!isPolygonClosed(points)) {
          points = closePolygon(points);
          finalWKT = pointsToWKT(points);
          warnings.push('Polígono no estaba cerrado; se cerró automáticamente');
        }
        
        if (errors.length === 0) {
          normalized = {
            zone_name: importRow.zone_name,
            zone_type: 'POLIGONAL',
            description: importRow.description,
            external_id: importRow.external_id,
            color: importRow.color,
            polygon_wkt: finalWKT,
          };
        }
      }
    }
  }
  
  return {
    row: importRow,
    isValid: errors.length === 0,
    errors,
    warnings,
    normalized,
  };
};

const downloadTemplate = () => {
  const headers = [
    'Nombre de zona',
    'Tipo de zona',
    'Descripción',
    'ID externo',
    'Color (HEX)',
    'Centro (latitud)',
    'Centro (longitud)',
    'Radio (metros)',
    'Polígono (WKT)'
  ];
  
  const exampleRows = [
    ['Zona Centro', 'CIRCULAR', 'Zona céntrica de la ciudad', 'EXT-001', '#FFA500', '20.6736', '-103.3870', '800', ''],
    ['Área Industrial', 'POLIGONAL', 'Polígono del parque industrial', 'EXT-002', '#00FF00', '', '', '', 'POLYGON((-103.29250 20.70610, -103.28710 20.70490, -103.28860 20.70180, -103.29440 20.70280, -103.29250 20.70610))'],
  ];
  
  const csvContent = [
    headers.join(','),
    ...exampleRows.map(row => row.map(cell => {
      if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
        return `"${cell.replace(/"/g, '""')}"`;
      }
      return cell;
    }).join(','))
  ].join('\n');
  
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'plantilla_importar_zonas.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const downloadObservationsCSV = (validationResults: ValidationResult[], originalHeaders: string[]) => {
  const outputHeaders = [...originalHeaders, 'Errores', 'Advertencias'];
  
  const rows = validationResults.map(result => {
    const rowData: string[] = originalHeaders.map(header => {
      const key = normalizeHeader(header);
      const row = result.row as unknown as Record<string, string>;
      return String(row[key] || '');
    });
    
    rowData.push(result.errors.join('; '));
    rowData.push(result.warnings.join('; '));
    
    return rowData.map(cell => {
      if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
        return `"${cell.replace(/"/g, '""')}"`;
      }
      return cell;
    }).join(',');
  });
  
  const csvContent = [outputHeaders.join(','), ...rows].join('\n');
  
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'zonas_con_observaciones.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const executeZonesImport = async (zones: NormalizedZoneRow[]): Promise<{ createdCount: number; createdZones: CreatedZone[] }> => {
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const now = new Date();
  const dateStr = now.toLocaleDateString('es-MX', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  }) + ', ' + now.toLocaleTimeString('es-MX', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  const createdZones: CreatedZone[] = zones.map((zone, index) => ({
    id: `imported-${Date.now()}-${index}`,
    name: zone.zone_name,
    description: zone.description || '-',
    type: zone.zone_type,
    createdBy: 'usuario@numaris.com',
    createdAt: dateStr,
    modifiedBy: 'usuario@numaris.com',
    modifiedAt: dateStr,
  }));
  
  return { createdCount: zones.length, createdZones };
};

const ImportZonesModal: React.FC<ImportZonesModalProps> = ({ open, onClose, onSuccess }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [validationResults, setValidationResults] = useState<ValidationResult[]>([]);
  const [originalHeaders, setOriginalHeaders] = useState<string[]>([]);
  const [counts, setCounts] = useState({ total: 0, valid: 0, invalid: 0, warnings: 0 });

  const resetState = useCallback(() => {
    setCurrentStep(0);
    setFile(null);
    setFileError(null);
    setIsValidating(false);
    setIsImporting(false);
    setValidationResults([]);
    setOriginalHeaders([]);
    setCounts({ total: 0, valid: 0, invalid: 0, warnings: 0 });
  }, []);

  const handleClose = useCallback(() => {
    resetState();
    onClose();
  }, [resetState, onClose]);

  const handleFileUpload = useCallback((uploadedFile: File) => {
    setFileError(null);
    
    if (!uploadedFile.name.endsWith('.csv')) {
      setFileError('El archivo debe tener extensión .csv');
      return;
    }
    
    if (uploadedFile.size === 0) {
      setFileError('El archivo está vacío');
      return;
    }
    
    if (uploadedFile.size > 5 * 1024 * 1024) {
      setFileError('El archivo excede el tamaño máximo permitido (5MB)');
      return;
    }
    
    setFile(uploadedFile);
  }, []);

  const validateFile = useCallback(async () => {
    if (!file) return;
    
    setIsValidating(true);
    
    try {
      const content = await file.text();
      
      const rawResult = Papa.parse(content, {
        header: true,
        skipEmptyLines: true,
      });
      
      const rawHeaders = rawResult.meta.fields || [];
      setOriginalHeaders(rawHeaders);
      
      const normalizedHeaders = rawHeaders.map(h => normalizeHeader(h));
      const requiredHeaders = ['zone_name', 'zone_type'];
      const missingHeaders: string[] = [];
      
      for (const required of requiredHeaders) {
        if (!normalizedHeaders.includes(required)) {
          const displayName = required === 'zone_name' ? 'Nombre de zona' : 'Tipo de zona';
          missingHeaders.push(displayName);
        }
      }
      
      if (missingHeaders.length > 0) {
        setFileError(`Faltan columnas obligatorias: ${missingHeaders.join(', ')}`);
        setIsValidating(false);
        return;
      }
      
      const { rows } = parseCSV(content);
      
      if (rows.length === 0) {
        setFileError('El archivo no contiene datos válidos');
        setIsValidating(false);
        return;
      }
      
      const externalIdSet = new Set<string>();
      const nameSet = new Set<string>();
      
      const results = rows.map((row, index) => 
        validateRow(row, index + 2, externalIdSet, nameSet)
      );
      
      setValidationResults(results);
      
      const valid = results.filter(r => r.isValid).length;
      const invalid = results.filter(r => !r.isValid).length;
      const withWarnings = results.filter(r => r.warnings.length > 0).length;
      
      setCounts({
        total: results.length,
        valid,
        invalid,
        warnings: withWarnings,
      });
      
      setCurrentStep(1);
    } catch {
      setFileError('Error al procesar el archivo CSV');
    } finally {
      setIsValidating(false);
    }
  }, [file]);

  const handleImport = useCallback(async () => {
    const validRows = validationResults
      .filter(r => r.isValid && r.normalized)
      .map(r => r.normalized!);
    
    if (validRows.length === 0) return;
    
    setIsImporting(true);
    
    try {
      const result = await executeZonesImport(validRows);
      
      message.success(`Se han generado ${result.createdCount} nuevas zonas.`);
      
      const hasWarnings = validationResults.some(r => r.isValid && r.warnings.length > 0);
      if (hasWarnings) {
        message.info('Algunas zonas se importaron con advertencias; revisa observaciones.', 5);
      }
      
      onSuccess(result.createdZones);
      handleClose();
    } catch {
      message.error('Error al crear las zonas. Por favor intente nuevamente.');
    } finally {
      setIsImporting(false);
    }
  }, [validationResults, onSuccess, handleClose]);

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: false,
    accept: '.csv',
    showUploadList: false,
    beforeUpload: (file) => {
      handleFileUpload(file);
      return false;
    },
  };

  const renderStep1 = () => (
    <div style={{ padding: '16px 0' }}>
      <div style={{
        background: 'rgba(250, 173, 20, 0.1)',
        borderRadius: 8,
        padding: '12px 16px',
        marginBottom: 16,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ExclamationCircleOutlined style={{ color: '#faad14', fontSize: 16 }} />
          <Text style={{ color: '#000' }}>
            Usa la plantilla para evitar errores de captura (encabezados y formato).
          </Text>
        </div>
        <Button 
          type="link" 
          icon={<DownloadOutlined />}
          onClick={downloadTemplate}
          style={{ padding: 0, height: 'auto', color: '#1867FF' }}
          data-testid="button-download-template-banner"
        >
          Descargar plantilla
        </Button>
      </div>
      
      <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 24, border: '1px solid #D9D9D9' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 4, marginBottom: 12 }}>
          <Text style={{ color: '#ff4d4f' }}>*</Text>
          <Text style={{ color: '#595959' }}>Selecciona el archivo CSV a importar</Text>
        </div>
        
        {!file ? (
          <Dragger {...uploadProps} style={{ background: 'transparent' }}>
            <p className="ant-upload-drag-icon" style={{ marginBottom: 8 }}>
              <InboxOutlined className="upload-icon" style={{ color: '#595959', fontSize: 40 }} />
            </p>
            <p className="ant-upload-text" style={{ fontSize: 16, fontWeight: 500, margin: 0 }}>Haz clic o arrastra el archivo aquí.</p>
            <p className="ant-upload-hint" style={{ color: '#d9d9d9', margin: 0 }}>Asegúrate que sea en formato CSV, máx. 5 MB y sin cambios en los encabezados.</p>
          </Dragger>
        ) : (
          <div style={{ 
            padding: '12px 16px', 
            background: '#fff', 
            borderRadius: 6,
            border: '1px solid #F0F0F0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <PaperClipOutlined style={{ color: '#8c8c8c' }} />
              <Text>{file.name}</Text>
            </div>
            <Button 
              type="link" 
              danger 
              icon={<DeleteOutlined />}
              onClick={() => setFile(null)}
              data-testid="button-remove-file"
            >
              Quitar
            </Button>
          </div>
        )}
        
        {fileError && (
          <Alert
            type="error"
            message={fileError}
            showIcon
            style={{ marginTop: 16 }}
          />
        )}
      </div>
      
      <Alert
        type="info"
        message="Para POLIGONAL, WKT usa orden LONGITUD LATITUD (lng lat). Radio en metros."
        style={{ marginTop: 16 }}
      />
      
      <div style={{ marginTop: 24 }}>
        <Button 
          icon={<DownloadOutlined />}
          onClick={downloadTemplate}
          data-testid="button-download-template"
        >
          Descargar plantilla CSV
        </Button>
      </div>
    </div>
  );

  const renderStep2 = () => {
    const errorRows = validationResults.filter(r => r.errors.length > 0);
    const warningRows = validationResults.filter(r => r.warnings.length > 0 && r.isValid);
    
    const errorColumns = [
      { title: 'Fila', dataIndex: 'rowNumber', key: 'rowNumber', width: 60 },
      { title: 'Nombre', dataIndex: 'zoneName', key: 'zoneName', width: 150 },
      { title: 'Errores', dataIndex: 'errors', key: 'errors', render: (errors: string[]) => (
        <span style={{ color: '#ff4d4f' }}>{errors.join('; ')}</span>
      )},
    ];
    
    const warningColumns = [
      { title: 'Fila', dataIndex: 'rowNumber', key: 'rowNumber', width: 60 },
      { title: 'Nombre', dataIndex: 'zoneName', key: 'zoneName', width: 150 },
      { title: 'Advertencias', dataIndex: 'warnings', key: 'warnings', render: (warnings: string[]) => (
        <span style={{ color: '#faad14' }}>{warnings.join('; ')}</span>
      )},
    ];
    
    return (
      <div style={{ padding: '24px 0' }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(4, 1fr)', 
          gap: 16, 
          marginBottom: 24 
        }}>
          <div style={{ background: '#f5f5f5', padding: 16, borderRadius: 8, textAlign: 'center' }}>
            <Text style={{ fontSize: 24, fontWeight: 600, display: 'block' }}>{counts.total}</Text>
            <Text style={{ color: '#8c8c8c' }}>Total filas</Text>
          </div>
          <div style={{ background: '#f6ffed', padding: 16, borderRadius: 8, textAlign: 'center' }}>
            <Text style={{ fontSize: 24, fontWeight: 600, display: 'block', color: '#52c41a' }}>{counts.valid}</Text>
            <Text style={{ color: '#8c8c8c' }}>Válidas</Text>
          </div>
          <div style={{ background: '#fff2f0', padding: 16, borderRadius: 8, textAlign: 'center' }}>
            <Text style={{ fontSize: 24, fontWeight: 600, display: 'block', color: '#ff4d4f' }}>{counts.invalid}</Text>
            <Text style={{ color: '#8c8c8c' }}>Con errores</Text>
          </div>
          <div style={{ background: '#fffbe6', padding: 16, borderRadius: 8, textAlign: 'center' }}>
            <Text style={{ fontSize: 24, fontWeight: 600, display: 'block', color: '#faad14' }}>{counts.warnings}</Text>
            <Text style={{ color: '#8c8c8c' }}>Con advertencias</Text>
          </div>
        </div>
        
        {errorRows.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
              <Text strong>Errores ({errorRows.length} filas)</Text>
            </div>
            <Table
              size="small"
              columns={errorColumns}
              dataSource={errorRows.map(r => ({
                key: r.row.rowNumber,
                rowNumber: r.row.rowNumber,
                zoneName: r.row.zone_name || '-',
                errors: r.errors,
              }))}
              pagination={{ pageSize: 5 }}
              scroll={{ x: true }}
            />
          </div>
        )}
        
        {warningRows.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <WarningOutlined style={{ color: '#faad14' }} />
              <Text strong>Advertencias ({warningRows.length} filas)</Text>
            </div>
            <Table
              size="small"
              columns={warningColumns}
              dataSource={warningRows.map(r => ({
                key: r.row.rowNumber,
                rowNumber: r.row.rowNumber,
                zoneName: r.row.zone_name || '-',
                warnings: r.warnings,
              }))}
              pagination={{ pageSize: 5 }}
              scroll={{ x: true }}
            />
          </div>
        )}
        
        {counts.valid === 0 && (
          <Alert
            type="error"
            message="No hay filas válidas para importar"
            description="Corrige los errores en tu archivo CSV y vuelve a intentarlo."
            showIcon
            style={{ marginBottom: 24 }}
          />
        )}
        
        <Button
          icon={<DownloadOutlined />}
          onClick={() => downloadObservationsCSV(validationResults, originalHeaders)}
          data-testid="button-download-observations"
        >
          Descargar CSV con observaciones
        </Button>
      </div>
    );
  };

  const renderStep3 = () => (
    <div style={{ padding: '48px 24px', textAlign: 'center' }}>
      {isImporting ? (
        <>
          <Spin size="large" />
          <Title level={4} style={{ marginTop: 24 }}>Creando zonas...</Title>
          <Text style={{ color: '#8c8c8c' }}>Por favor espera mientras se crean las zonas</Text>
        </>
      ) : (
        <>
          <CheckCircleOutlined style={{ fontSize: 64, color: '#52c41a' }} />
          <Title level={4} style={{ marginTop: 24 }}>Listo para importar</Title>
          <Text style={{ fontSize: 18 }}>
            Se crearán <strong>{counts.valid}</strong> zonas.
          </Text>
          {counts.warnings > 0 && (
            <Text style={{ display: 'block', marginTop: 8, color: '#faad14' }}>
              {counts.warnings} zonas tienen advertencias pero se importarán correctamente.
            </Text>
          )}
        </>
      )}
    </div>
  );

  const steps = [
    { title: 'Cargar CSV' },
    { title: 'Comprobar' },
    { title: 'Confirmar' },
  ];

  const renderStepper = () => (
    <div style={{ display: 'flex', justifyContent: 'space-around', paddingTop: 16, marginBottom: 8 }}>
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isCurrent = index === currentStep;
        
        return (
          <div key={step.title} style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center',
            flex: 1,
            position: 'relative',
            paddingBottom: 12
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isCompleted ? '#1867FF' : isCurrent ? '#1867FF' : '#f5f5f5',
                color: isCompleted || isCurrent ? '#fff' : '#8c8c8c',
                border: isCompleted || isCurrent ? 'none' : '1px solid #d9d9d9',
                fontWeight: isCompleted || isCurrent ? 600 : 400,
                fontSize: 14,
              }}>
                {isCompleted ? <CheckOutlined /> : index + 1}
              </div>
              <Text style={{ 
                fontWeight: isCurrent ? 600 : 400,
                color: isCompleted || isCurrent ? '#1867FF' : '#8c8c8c'
              }}>
                {step.title}
              </Text>
            </div>
            {isCurrent && (
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: 3,
                background: '#1867FF'
              }} />
            )}
          </div>
        );
      })}
    </div>
  );

  const renderFooter = () => {
    if (currentStep === 0) {
      const isDisabled = !file || isValidating;
      return (
        <div style={{ borderTop: '1px solid #e8e8e8', marginLeft: -24, marginRight: -24, paddingLeft: 24, paddingRight: 24, paddingTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button onClick={handleClose}>Cancelar</Button>
            <Button 
              type="primary"
              icon={<RightOutlined />}
              iconPosition="end"
              onClick={validateFile}
              disabled={isDisabled}
              loading={isValidating}
              data-testid="button-next-step"
              style={isDisabled && !isValidating ? { background: '#f5f5f5', borderColor: '#f5f5f5', color: '#8c8c8c' } : {}}
            >
              Validar CSV
            </Button>
          </div>
        </div>
      );
    }
    
    if (currentStep === 1) {
      const isDisabled = counts.valid === 0;
      return (
        <div style={{ borderTop: '1px solid #e8e8e8', marginLeft: -24, marginRight: -24, paddingLeft: 24, paddingRight: 24, paddingTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button 
              icon={<LeftOutlined />}
              onClick={() => setCurrentStep(0)}
            >
              Anterior
            </Button>
            <Button 
              type="primary"
              icon={<RightOutlined />}
              iconPosition="end"
              onClick={() => setCurrentStep(2)}
              disabled={isDisabled}
              data-testid="button-continue-import"
              style={isDisabled ? { background: '#f5f5f5', borderColor: '#f5f5f5', color: '#8c8c8c' } : {}}
            >
              Continuar e importar válidas
            </Button>
          </div>
        </div>
      );
    }
    
    return (
      <div style={{ borderTop: '1px solid #e8e8e8', marginLeft: -24, marginRight: -24, paddingLeft: 24, paddingRight: 24, paddingTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button 
            icon={<LeftOutlined />}
            onClick={() => setCurrentStep(1)}
            disabled={isImporting}
          >
            Anterior
          </Button>
          <Button 
            type="primary"
            onClick={handleImport}
            loading={isImporting}
            disabled={isImporting}
            data-testid="button-create-zones"
          >
            Crear
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Modal
      title={<Title level={4} style={{ margin: 0 }}>Importar zonas (CSV)</Title>}
      open={open}
      onCancel={handleClose}
      footer={null}
      width={720}
      destroyOnClose
      maskClosable={false}
      styles={{ header: { borderBottom: '1px solid #e8e8e8', paddingBottom: 16, marginLeft: -24, marginRight: -24, paddingLeft: 24, paddingRight: 24 } }}
    >
      {renderStepper()}
      
      {currentStep === 0 && renderStep1()}
      {currentStep === 1 && renderStep2()}
      {currentStep === 2 && renderStep3()}
      
      {renderFooter()}
    </Modal>
  );
};

export default ImportZonesModal;
