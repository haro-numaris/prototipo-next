import React, { useState, useCallback } from 'react';
import { Modal, Button, Upload, Typography, Alert, Table, message, Spin } from 'antd';
import { InboxOutlined, DownloadOutlined, WarningOutlined, CheckCircleOutlined, CloseCircleOutlined, CheckOutlined, LeftOutlined, RightOutlined, PaperClipOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import JSZip from 'jszip';

const { Title, Text } = Typography;
const { Dragger } = Upload;

interface KMLZone {
  name: string;
  description: string;
  coordinates: [number, number][];
  polygon_wkt: string;
  hasPolygon?: boolean;
}

interface ZoneValidationResult {
  zoneName: string;
  zoneIndex: number;
  isValid: boolean;
  errors: string[];
  warnings: string[];
  zone?: KMLZone;
}

interface NormalizedZoneRow {
  zone_name: string;
  zone_type: 'POLIGONAL';
  description: string;
  external_id: string;
  color: string;
  polygon_wkt: string;
}

export interface CreatedZone {
  id: string;
  name: string;
  description: string;
  type: 'POLIGONAL';
  createdBy: string;
  createdAt: string;
  modifiedBy: string;
  modifiedAt: string;
}

interface ImportZonesModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (createdZones: CreatedZone[]) => void;
  testFileToLoad?: 'con_errores' | 'sin_errores' | 'erroneo' | null;
  onTestFileLoaded?: () => void;
}

const TEMPLATE_ZONE_NAMES = ['zona ejemplo 1', 'zona ejemplo 2', 'example zone', 'zona de ejemplo', 'zona ejemplo'];
const MAX_ZONES_PER_IMPORT = 100;
const MAX_POINTS_PER_ZONE = 500;
const MIN_POINTS_PER_ZONE = 3;
const MAX_FILE_SIZE_MB = 5;

const pointsToWKT = (points: [number, number][]): string => {
  const coordStr = points.map(([lng, lat]) => `${lng} ${lat}`).join(', ');
  return `POLYGON((${coordStr}))`;
};

const isPolygonClosed = (points: [number, number][]): boolean => {
  if (points.length < 2) return false;
  const first = points[0];
  const last = points[points.length - 1];
  const tolerance = 0.000001;
  return Math.abs(first[0] - last[0]) < tolerance && Math.abs(first[1] - last[1]) < tolerance;
};

const closePolygon = (points: [number, number][]): [number, number][] => {
  if (isPolygonClosed(points)) return points;
  return [...points, [...points[0]] as [number, number]];
};

interface ParseKMLResult {
  success: boolean;
  zones: KMLZone[];
  globalError?: string;
}

const extractCoordinatesFromElement = (element: Element): [number, number][] => {
  const coordinates: [number, number][] = [];
  
  const outerBoundary = element.querySelector('outerBoundaryIs');
  let coordsElement: Element | null = null;
  
  if (outerBoundary) {
    const linearRing = outerBoundary.querySelector('LinearRing');
    if (linearRing) {
      coordsElement = linearRing.querySelector('coordinates');
    }
  }
  
  if (!coordsElement) {
    coordsElement = element.querySelector('coordinates');
  }
  
  const coordsText = coordsElement?.textContent?.trim() || '';
  
  if (coordsText) {
    const coordPairs = coordsText.split(/\s+/).filter(c => c.trim());
    for (const pair of coordPairs) {
      const parts = pair.split(',');
      if (parts.length >= 2) {
        const lng = parseFloat(parts[0]);
        const lat = parseFloat(parts[1]);
        if (!isNaN(lng) && !isNaN(lat)) {
          coordinates.push([lng, lat]);
        }
      }
    }
  }
  
  return coordinates;
};

const parseKMLContent = (content: string): ParseKMLResult => {
  const parser = new DOMParser();
  let doc: Document;
  
  try {
    doc = parser.parseFromString(content, 'text/xml');
  } catch {
    return { success: false, zones: [], globalError: 'Error al leer el archivo: Está mal formado o corrupto (problema de sintaxis XML).' };
  }
  
  const parseError = doc.querySelector('parsererror');
  if (parseError) {
    return { success: false, zones: [], globalError: 'Error al leer el archivo: Está mal formado o corrupto (problema de sintaxis XML).' };
  }
  
  const kmlElement = doc.querySelector('kml');
  if (!kmlElement) {
    return { success: false, zones: [], globalError: 'El archivo no es un KML válido (falta la estructura principal <kml> o namespace incorrecto).' };
  }
  
  const placemarks = doc.querySelectorAll('Placemark');
  if (placemarks.length === 0) {
    return { success: false, zones: [], globalError: 'El archivo está vacío o no contiene ninguna zona (<Placemark>).' };
  }
  
  const zones: KMLZone[] = [];
  
  placemarks.forEach((placemark) => {
    const nameElement = placemark.querySelector('name');
    const descElement = placemark.querySelector('description');
    
    const name = nameElement?.textContent?.trim() || '';
    const description = descElement?.textContent?.trim() || '';
    
    const polygonElement = placemark.querySelector('Polygon');
    const multiGeometry = placemark.querySelector('MultiGeometry');
    
    let coordinates: [number, number][] = [];
    let hasPolygon = false;
    
    if (polygonElement) {
      hasPolygon = true;
      coordinates = extractCoordinatesFromElement(polygonElement);
    } else if (multiGeometry) {
      const polygonInMulti = multiGeometry.querySelector('Polygon');
      if (polygonInMulti) {
        hasPolygon = true;
        coordinates = extractCoordinatesFromElement(polygonInMulti);
      }
    }
    
    zones.push({
      name,
      description,
      coordinates,
      polygon_wkt: coordinates.length > 0 ? pointsToWKT(coordinates) : '',
      hasPolygon,
    } as KMLZone & { hasPolygon: boolean });
  });
  
  return { success: true, zones };
};

const validateZone = (zone: KMLZone, index: number, nameSet: Set<string>): ZoneValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  const zoneName = zone.name || `Zona ${index + 1}`;
  
  if (!zone.name || zone.name.trim() === '') {
    errors.push(`Zona "${zoneName}": Falta el nombre (<name>) o está vacío.`);
  } else {
    if (TEMPLATE_ZONE_NAMES.includes(zone.name.toLowerCase().trim())) {
      errors.push(`Zona "${zoneName}": Parece ser el ejemplo de la plantilla. Por favor bórralo o renómbralo antes de importar.`);
    }
    
    if (nameSet.has(zone.name.toLowerCase())) {
      warnings.push(`Zona "${zoneName}": Nombre duplicado en el archivo.`);
    }
    nameSet.add(zone.name.toLowerCase());
  }
  
  if (!zone.hasPolygon) {
    errors.push(`Zona "${zoneName}": No es un polígono válido (falta <Polygon> o <LinearRing>).`);
  } else if (zone.coordinates.length === 0) {
    errors.push(`Zona "${zoneName}": No hay coordenadas o están vacías.`);
  } else {
    if (zone.coordinates.length < MIN_POINTS_PER_ZONE) {
      errors.push(`Zona "${zoneName}": Muy pocos puntos. Mínimo requerido: ${MIN_POINTS_PER_ZONE} puntos por zona.`);
    }
    
    if (zone.coordinates.length > MAX_POINTS_PER_ZONE) {
      errors.push(`Zona "${zoneName}": Demasiados puntos (${zone.coordinates.length}). Máximo permitido por zona: ${MAX_POINTS_PER_ZONE}.`);
    }
    
    for (let i = 0; i < zone.coordinates.length; i++) {
      const [lng, lat] = zone.coordinates[i];
      
      if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        errors.push(`Zona "${zoneName}": Coordenada fuera de rango (latitud debe estar entre -90 y 90, longitud entre -180 y 180).`);
        break;
      }
    }
    
    if (!isPolygonClosed(zone.coordinates) && zone.coordinates.length >= MIN_POINTS_PER_ZONE) {
      warnings.push(`Zona "${zoneName}": El polígono no está cerrado (el primer y último punto deben ser iguales). Se cerrará automáticamente.`);
    }
  }
  
  if (errors.length === 0) {
    let finalCoordinates = zone.coordinates;
    if (!isPolygonClosed(finalCoordinates)) {
      finalCoordinates = closePolygon(finalCoordinates);
    }
    
    return {
      zoneName,
      zoneIndex: index + 1,
      isValid: true,
      errors,
      warnings,
      zone: {
        ...zone,
        coordinates: finalCoordinates,
        polygon_wkt: pointsToWKT(finalCoordinates),
      },
    };
  }
  
  return {
    zoneName,
    zoneIndex: index + 1,
    isValid: false,
    errors,
    warnings,
  };
};

const downloadTemplate = () => {
  const link = document.createElement('a');
  link.href = '/templates/plantilla_zonas.kml';
  link.download = 'plantilla_zonas.kml';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const downloadObservationsCSV = (validationResults: ZoneValidationResult[]) => {
  const headers = ['Zona', 'Nombre', 'Estado', 'Errores', 'Advertencias'];
  
  const rows = validationResults.map(result => {
    return [
      result.zoneIndex.toString(),
      result.zoneName,
      result.isValid ? 'Válida' : 'Con errores',
      result.errors.join('; '),
      result.warnings.join('; '),
    ].map(cell => {
      if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
        return `"${cell.replace(/"/g, '""')}"`;
      }
      return cell;
    }).join(',');
  });
  
  const csvContent = [headers.join(','), ...rows].join('\n');
  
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
    type: 'POLIGONAL',
    createdBy: 'sistema@numaris.com',
    createdAt: dateStr,
    modifiedBy: 'sistema@numaris.com',
    modifiedAt: dateStr,
  }));
  
  return { createdCount: zones.length, createdZones };
};

const ImportZonesModal: React.FC<ImportZonesModalProps> = ({ open, onClose, onSuccess, testFileToLoad, onTestFileLoaded }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [validationResults, setValidationResults] = useState<ZoneValidationResult[]>([]);
  const [counts, setCounts] = useState({ total: 0, valid: 0, invalid: 0, warnings: 0 });

  React.useEffect(() => {
    if (testFileToLoad && open) {
      const loadTestFile = async () => {
        try {
          const fileName = testFileToLoad === 'con_errores' 
            ? 'zonas_con_errores.kml' 
            : testFileToLoad === 'sin_errores' 
              ? 'zonas_sin_errores.kml' 
              : 'zonas_formato_erroneo.txt';
          const response = await fetch(`/test-files/${fileName}`);
          const text = await response.text();
          const mimeType = testFileToLoad === 'erroneo' ? 'text/plain' : 'application/vnd.google-earth.kml+xml';
          const blob = new Blob([text], { type: mimeType });
          const testFile = new File([blob], fileName, { type: mimeType });
          setFile(testFile);
          setFileError(null);
          onTestFileLoaded?.();
        } catch (error) {
          console.error('Error loading test file:', error);
        }
      };
      loadTestFile();
    }
  }, [testFileToLoad, open, onTestFileLoaded]);

  const resetState = useCallback(() => {
    setCurrentStep(0);
    setFile(null);
    setFileError(null);
    setIsValidating(false);
    setIsImporting(false);
    setValidationResults([]);
    setCounts({ total: 0, valid: 0, invalid: 0, warnings: 0 });
  }, []);

  const handleClose = useCallback(() => {
    resetState();
    onClose();
  }, [resetState, onClose]);

  const handleFileUpload = useCallback((uploadedFile: File) => {
    setFileError(null);
    
    const fileName = uploadedFile.name.toLowerCase();
    if (!fileName.endsWith('.kml') && !fileName.endsWith('.kmz')) {
      setFileError('El archivo debe tener extensión .kml o .kmz');
      return;
    }
    
    if (uploadedFile.size === 0) {
      setFileError('El archivo está vacío o no contiene ninguna zona (<Placemark>).');
      return;
    }
    
    if (uploadedFile.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setFileError(`El archivo es demasiado grande. Tamaño máximo permitido: ${MAX_FILE_SIZE_MB} MB.`);
      return;
    }
    
    setFile(uploadedFile);
  }, []);

  const validateFile = useCallback(async () => {
    if (!file) return;
    
    setIsValidating(true);
    setFileError(null);
    
    try {
      let kmlContent: string;
      
      if (file.name.toLowerCase().endsWith('.kmz')) {
        try {
          const zip = await JSZip.loadAsync(file);
          const kmlFile = Object.keys(zip.files).find(name => name.toLowerCase().endsWith('.kml'));
          
          if (!kmlFile) {
            setFileError('No se pudo procesar el archivo KMZ (no contiene archivo KML). Intenta guardarlo como KML sin comprimir.');
            setIsValidating(false);
            return;
          }
          
          kmlContent = await zip.files[kmlFile].async('text');
        } catch {
          setFileError('No se pudo procesar el archivo KMZ (descompresión fallida). Intenta guardarlo como KML sin comprimir.');
          setIsValidating(false);
          return;
        }
      } else {
        kmlContent = await file.text();
      }
      
      const parseResult = parseKMLContent(kmlContent);
      
      if (!parseResult.success) {
        setFileError(parseResult.globalError || 'Error al procesar el archivo.');
        setIsValidating(false);
        return;
      }
      
      if (parseResult.zones.length === 0) {
        setFileError('No se encontraron zonas válidas en el archivo. Asegúrate de incluir al menos un <Placemark> con <Polygon>.');
        setIsValidating(false);
        return;
      }
      
      if (parseResult.zones.length > MAX_ZONES_PER_IMPORT) {
        setFileError(`Límite excedido: El archivo tiene ${parseResult.zones.length} zonas. Máximo permitido por importación: ${MAX_ZONES_PER_IMPORT}.`);
        setIsValidating(false);
        return;
      }
      
      const nameSet = new Set<string>();
      const results = parseResult.zones.map((zone, index) => validateZone(zone, index, nameSet));
      
      setValidationResults(results);
      
      const valid = results.filter(r => r.isValid).length;
      const invalid = results.filter(r => !r.isValid).length;
      const withWarnings = results.filter(r => r.warnings.length > 0 && r.isValid).length;
      
      setCounts({
        total: results.length,
        valid,
        invalid,
        warnings: withWarnings,
      });
      
      setCurrentStep(1);
    } catch {
      setFileError('Error interno al procesar el archivo. Intenta de nuevo o contacta soporte.');
    } finally {
      setIsValidating(false);
    }
  }, [file]);

  const handleImport = useCallback(async () => {
    const validZones = validationResults
      .filter(r => r.isValid && r.zone)
      .map(r => ({
        zone_name: r.zone!.name,
        zone_type: 'POLIGONAL' as const,
        description: r.zone!.description,
        external_id: '',
        color: '#3388ff',
        polygon_wkt: r.zone!.polygon_wkt,
      }));
    
    if (validZones.length === 0) return;
    
    setIsImporting(true);
    
    try {
      const result = await executeZonesImport(validZones);
      
      message.success(`¡Listo! Tus ${result.createdCount} zonas ya están disponibles en el mapa.`);
      
      const hasWarnings = validationResults.some(r => r.isValid && r.warnings.length > 0);
      if (hasWarnings) {
        message.info('Algunas zonas se importaron con advertencias; revisa observaciones.', 5);
      }
      
      onSuccess(result.createdZones);
      handleClose();
    } catch {
      message.error('Error interno al guardar las zonas en la base de datos. Intenta de nuevo o contacta soporte.');
    } finally {
      setIsImporting(false);
    }
  }, [validationResults, onSuccess, handleClose]);

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: false,
    accept: '.kml,.kmz',
    showUploadList: false,
    beforeUpload: (file) => {
      handleFileUpload(file);
      return false;
    },
  };

  const renderStep1 = () => (
    <div style={{ paddingTop: 8 }}>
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
            Usa la plantilla para evitar errores de captura.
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
      
      <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 24, border: '1px solid #D9D9D9', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 4, marginBottom: 12 }}>
          <Text style={{ color: '#ff4d4f' }}>*</Text>
          <Text style={{ color: '#595959' }}>Selecciona el archivo KML o KMZ a importar</Text>
        </div>
        
        {!file ? (
          <Dragger {...uploadProps} style={{ background: 'transparent' }}>
            <p className="ant-upload-drag-icon" style={{ marginBottom: 8 }}>
              <InboxOutlined className="upload-icon" style={{ color: '#595959', fontSize: 40 }} />
            </p>
            <p className="ant-upload-text" style={{ fontSize: 16, fontWeight: 500, margin: 0 }}>Haz click o arrastra el archivo KML o KMZ aquí.</p>
            <p className="ant-upload-hint" style={{ color: '#d9d9d9', margin: 0 }}>Asegúrate que sea en formato KML o KMZ, basado en la plantilla proporcionada.</p>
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
              onClick={() => setFile(null)}
              data-testid="button-remove-file"
            >
              Quitar <DeleteOutlined />
            </Button>
          </div>
        )}
        
        {fileError && (
          <div style={{ 
            background: 'rgba(255, 77, 79, 0.1)', 
            borderRadius: 8, 
            padding: '12px 16px', 
            border: '1px solid rgba(255, 77, 79, 0.3)', 
            marginTop: 16,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8
          }}>
            <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: 16, marginTop: 2 }} />
            <Text style={{ color: '#000' }}>{fileError}</Text>
          </div>
        )}
      </div>
    </div>
  );

  const renderStep2 = () => {
    const errorRows = validationResults.filter(r => !r.isValid);
    const warningRows = validationResults.filter(r => r.warnings.length > 0 && r.isValid);
    const hasIssues = errorRows.length > 0 || warningRows.length > 0;
    
    const errorColumns = [
      { title: 'Zona', dataIndex: 'zoneIndex', key: 'zoneIndex', width: 60 },
      { title: 'Nombre', dataIndex: 'zoneName', key: 'zoneName', width: 150 },
      { title: 'Errores', dataIndex: 'errors', key: 'errors', render: (errors: string[]) => (
        <span style={{ color: '#ff4d4f' }}>{errors.join('; ')}</span>
      )},
    ];
    
    const warningColumns = [
      { title: 'Zona', dataIndex: 'zoneIndex', key: 'zoneIndex', width: 60 },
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
          <div style={{ background: '#f5f5f5', padding: 16, borderRadius: 8, textAlign: 'center', border: '1px solid #F0F0F0' }}>
            <Text style={{ fontSize: 24, fontWeight: 600, display: 'block' }}>{counts.total}</Text>
            <Text style={{ color: '#8c8c8c' }}>Total zonas</Text>
          </div>
          <div style={{ background: '#f6ffed', padding: 16, borderRadius: 8, textAlign: 'center', border: '1px solid #F0F0F0' }}>
            <Text style={{ fontSize: 24, fontWeight: 600, display: 'block', color: '#52c41a' }}>{counts.valid}</Text>
            <Text style={{ color: '#8c8c8c' }}>Válidas</Text>
          </div>
          <div style={{ background: '#fff2f0', padding: 16, borderRadius: 8, textAlign: 'center', border: '1px solid #F0F0F0' }}>
            <Text style={{ fontSize: 24, fontWeight: 600, display: 'block', color: '#ff4d4f' }}>{counts.invalid}</Text>
            <Text style={{ color: '#8c8c8c' }}>Con errores</Text>
          </div>
          <div style={{ background: '#fffbe6', padding: 16, borderRadius: 8, textAlign: 'center', border: '1px solid #F0F0F0' }}>
            <Text style={{ fontSize: 24, fontWeight: 600, display: 'block', color: '#faad14' }}>{counts.warnings}</Text>
            <Text style={{ color: '#8c8c8c' }}>Con advertencias</Text>
          </div>
        </div>
        
        {errorRows.length === 0 && counts.valid > 0 && (
          <div style={{ 
            background: '#f6ffed', 
            borderRadius: 8, 
            padding: '16px 20px', 
            marginBottom: 24,
            display: 'flex',
            alignItems: 'center',
            gap: 12
          }}>
            <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 24 }} />
            <Text style={{ color: '#000', fontSize: 16 }}>No se encontraron errores en el archivo analizado.</Text>
          </div>
        )}
        
        {errorRows.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
              <Text strong>Errores ({errorRows.length} zonas)</Text>
            </div>
            <Table
              size="small"
              columns={errorColumns}
              dataSource={errorRows.map(r => ({
                key: r.zoneIndex,
                zoneIndex: r.zoneIndex,
                zoneName: r.zoneName,
                errors: r.errors,
              }))}
              pagination={{ pageSize: 5 }}
              scroll={{ x: true }}
              style={{ border: '1px solid #F0F0F0', borderRadius: 8 }}
            />
          </div>
        )}
        
        {warningRows.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <WarningOutlined style={{ color: '#faad14' }} />
              <Text strong>Advertencias ({warningRows.length} zonas)</Text>
            </div>
            <Table
              size="small"
              columns={warningColumns}
              dataSource={warningRows.map(r => ({
                key: r.zoneIndex,
                zoneIndex: r.zoneIndex,
                zoneName: r.zoneName,
                warnings: r.warnings,
              }))}
              pagination={{ pageSize: 5 }}
              scroll={{ x: true }}
              style={{ border: '1px solid #F0F0F0', borderRadius: 8 }}
            />
          </div>
        )}
        
        {counts.valid === 0 && (
          <Alert
            type="error"
            message="No hay zonas válidas para importar"
            description="Corrige los errores en tu archivo KML y vuelve a intentarlo."
            showIcon
            style={{ marginBottom: 24 }}
          />
        )}
        
        {hasIssues && (
          <Button
            icon={<DownloadOutlined />}
            onClick={() => downloadObservationsCSV(validationResults)}
            data-testid="button-download-observations"
          >
            Descargar observaciones
          </Button>
        )}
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
    { title: 'Cargar archivo' },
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
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={handleClose}>Cancelar</Button>
            <Button 
              type="primary"
              onClick={validateFile}
              disabled={isDisabled}
              loading={isValidating}
              data-testid="button-next-step"
              style={isDisabled && !isValidating ? { background: '#f5f5f5', borderColor: '#f5f5f5', color: '#bfbfbf' } : {}}
            >
              Validar archivo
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
      title={<Title level={4} style={{ margin: 0 }}>Importar zonas</Title>}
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
