import React, { useState, useCallback } from 'react';
import { Modal, Button, Upload, Typography, Alert, Table, message, Spin } from 'antd';
import { InboxOutlined, DownloadOutlined, WarningOutlined, CheckCircleOutlined, CloseCircleOutlined, CheckOutlined, LeftOutlined, RightOutlined, PaperClipOutlined, DeleteOutlined, ExclamationCircleOutlined, InfoCircleOutlined } from '@ant-design/icons';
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

interface ExistingZone {
  id: string;
  name: string;
}

interface ImportZonesModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (createdZones: CreatedZone[]) => void;
  testFileToLoad?: 'con_errores' | 'sin_errores' | 'erroneo' | null;
  onTestFileLoaded?: () => void;
  existingZones?: ExistingZone[];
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
    return { success: false, zones: [], globalError: 'Error al leer el archivo: verifica que sea el formato correcto.' };
  }
  
  const parseError = doc.querySelector('parsererror');
  if (parseError) {
    return { success: false, zones: [], globalError: 'Error al leer el archivo: verifica que sea el formato correcto.' };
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
      errors.push(`Zona "${zoneName}": Nombre duplicado en el archivo.`);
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
      errors.push(`Zona "${zoneName}": El polígono no está cerrado (el primer y último punto deben ser iguales).`);
    }
  }
  
  if (errors.length === 0) {
    return {
      zoneName,
      zoneIndex: index + 1,
      isValid: true,
      errors,
      warnings,
      zone: {
        ...zone,
        polygon_wkt: pointsToWKT(zone.coordinates),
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
  const headers = ['Zona', 'Nombre', 'Estado', 'Errores'];
  
  const rows = validationResults.map(result => {
    return [
      result.zoneIndex.toString(),
      result.zoneName,
      result.isValid ? 'Válida' : 'Con errores',
      result.errors.join('; '),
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
  const zonesToCreate = zones.map(zone => ({
    name: zone.zone_name,
    description: zone.description || null,
    coordinates: [],
    zoneType: 'polygon',
    radius: null,
    centerLat: null,
    centerLng: null,
    tags: [],
    createdBy: 'sistema@numaris.com',
    modifiedBy: 'sistema@numaris.com',
  }));

  const response = await fetch('/api/zones/bulk', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ zones: zonesToCreate }),
  });

  if (!response.ok) {
    throw new Error('Error al crear zonas');
  }

  const createdApiZones = await response.json();
  
  const now = new Date();
  const dateStr = now.toLocaleDateString('es-MX', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  }) + ', ' + now.toLocaleTimeString('es-MX', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  const createdZones: CreatedZone[] = createdApiZones.map((zone: any) => ({
    id: zone.id,
    name: zone.name,
    description: zone.description || '-',
    type: 'POLIGONAL',
    createdBy: zone.createdBy,
    createdAt: dateStr,
    modifiedBy: zone.modifiedBy,
    modifiedAt: dateStr,
  }));
  
  return { createdCount: zones.length, createdZones };
};

const ImportZonesModal: React.FC<ImportZonesModalProps> = ({ open, onClose, onSuccess, testFileToLoad, onTestFileLoaded, existingZones = [] }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [validationResults, setValidationResults] = useState<ZoneValidationResult[]>([]);
  const [counts, setCounts] = useState({ total: 0, valid: 0, invalid: 0 });
  const [importedCount, setImportedCount] = useState(0);
  const [duplicateZones, setDuplicateZones] = useState<{ name: string; reason: string }[]>([]);
  const [showRequirements, setShowRequirements] = useState(false);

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
    setCounts({ total: 0, valid: 0, invalid: 0 });
    setImportedCount(0);
    setDuplicateZones([]);
    setShowRequirements(false);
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
      
      setCounts({
        total: results.length,
        valid,
        invalid,
      });
      
      // Esperar 3 segundos para mostrar la pantalla de carga
      await new Promise(resolve => setTimeout(resolve, 3000));
      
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
    
    setIsImporting(true);
    
    try {
      // Esperar 3 segundos para mostrar la pantalla de carga
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Detectar zonas duplicadas
      const existingNames = new Set(existingZones.map(z => z.name.toLowerCase().trim()));
      const duplicates: { name: string; reason: string }[] = [];
      const zonesToCreate: typeof validZones = [];
      
      for (const zone of validZones) {
        if (existingNames.has(zone.zone_name.toLowerCase().trim())) {
          duplicates.push({ name: zone.zone_name, reason: 'La zona ya existe en la plataforma' });
        } else {
          zonesToCreate.push(zone);
        }
      }
      
      setDuplicateZones(duplicates);
      
      if (zonesToCreate.length > 0) {
        const result = await executeZonesImport(zonesToCreate);
        setImportedCount(result.createdCount);
        onSuccess(result.createdZones);
      } else {
        setImportedCount(0);
      }
      setCurrentStep(2);
    } catch {
      message.error('Error interno al guardar las zonas en la base de datos. Intenta de nuevo o contacta soporte.');
    } finally {
      setIsImporting(false);
    }
  }, [validationResults, onSuccess, existingZones]);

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
      {fileError && (
        <div style={{ 
          background: 'rgba(255, 77, 79, 0.1)', 
          borderRadius: 8, 
          padding: '12px 16px', 
          border: '1px solid rgba(255, 77, 79, 0.3)', 
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 8
        }}>
          <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: 16 }} />
          <Text style={{ color: '#000' }}>
            {fileError}
          </Text>
        </div>
      )}
      <div style={{
        background: 'rgba(250, 173, 20, 0.1)',
        borderRadius: 8,
        padding: '12px 16px',
        marginBottom: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ExclamationCircleOutlined style={{ color: '#faad14', fontSize: 16 }} />
            <Text style={{ color: '#000' }}>
              Asegúrate de cumplir con los requisitos mínimos para importar tus zonas.
            </Text>
          </div>
          <Button 
            type="link" 
            onClick={() => setShowRequirements(!showRequirements)}
            style={{ padding: 0, height: 'auto', color: '#1867FF' }}
            data-testid="button-toggle-requirements"
          >
            {showRequirements ? 'Ocultar requisitos' : 'Ver requisitos'}
          </Button>
        </div>
        
        {showRequirements && (
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(250, 173, 20, 0.3)' }}>
            <Title level={5} style={{ margin: '0 0 12px 0', fontSize: 14 }}>Requisitos mínimos KML/KMZ</Title>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
              <div>
                <Text strong>Zona</Text>
                <Text style={{ color: '#595959', fontSize: 13, marginLeft: 8 }}>
                  → dentro de {'<Placemark>'}
                </Text>
              </div>
              
              <div>
                <Text strong>Nombre (obligatorio):</Text>
                <Text style={{ color: '#595959', fontSize: 13, marginLeft: 8 }}>
                  {'<name>'} (ej. "Bodega Central")
                </Text>
              </div>
              
              <div>
                <Text strong>Descripción (opcional):</Text>
                <Text style={{ color: '#595959', fontSize: 13, marginLeft: 8 }}>
                  {'<description>'}
                </Text>
              </div>
              
              <div>
                <Text strong>Geometría:</Text>
                <Text style={{ color: '#595959', fontSize: 13, marginLeft: 8 }}>
                  {'<Polygon>'} (recomendado) o {'<LineString>'} (rutas con buffer)
                </Text>
              </div>
              
              <div>
                <Text strong>Coordenadas:</Text>
                <Text style={{ color: '#595959', fontSize: 13, marginLeft: 8 }}>
                  longitud,latitud,0 · Mín 3 pts · Máx 500 · Cerrar (primero = último)
                </Text>
              </div>
              
              <div>
                <Text strong>Color (opcional):</Text>
                <Text style={{ color: '#595959', fontSize: 13, marginLeft: 8 }}>
                  {'<Style><PolyStyle><color>'} (ej. 7f00ff00)
                </Text>
              </div>
            </div>
            
            <Text style={{ color: '#595959', fontSize: 13, fontStyle: 'italic' }}>
              Recomendación: Dibuja en Google Earth → exporta KML → sube.
            </Text>
          </div>
        )}
      </div>
      
      <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 24, border: '1px solid #D9D9D9', marginBottom: 24 }}>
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
      </div>
    </div>
  );

  const renderStep2 = () => {
    const errorRows = validationResults.filter(r => !r.isValid);
    const hasErrors = errorRows.length > 0;
    
    const errorColumns = [
      { title: 'Zona', dataIndex: 'zoneIndex', key: 'zoneIndex', width: 60 },
      { title: 'Nombre', dataIndex: 'zoneName', key: 'zoneName', width: 180, ellipsis: false, render: (name: string) => (
        <span style={{ whiteSpace: 'nowrap' }}>{name}</span>
      )},
      { title: 'Errores', dataIndex: 'errors', key: 'errors', render: (errors: string[]) => (
        <span style={{ whiteSpace: 'nowrap' }}>{errors.join('; ')}</span>
      )},
    ];
    
    return (
      <div style={{ paddingTop: 8 }}>
        <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 20, marginBottom: 16, border: '1px solid #D9D9D9' }}>
          <Text style={{ display: 'block', marginBottom: 16, color: '#595959' }}>Resultado de la validación del archivo</Text>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            <div style={{ padding: 12, background: '#fff', borderRadius: 8, textAlign: 'center', border: '1px solid #F0F0F0' }}>
              <Text style={{ display: 'block', color: '#8c8c8c', fontSize: 12 }}>Total zonas</Text>
              <Title level={4} style={{ margin: 0, color: '#262626' }}>{counts.total}</Title>
            </div>
            <div style={{ padding: 12, background: '#fff', borderRadius: 8, textAlign: 'center', border: '1px solid #F0F0F0' }}>
              <Text style={{ display: 'block', color: '#8c8c8c', fontSize: 12 }}>Válidas</Text>
              <Title level={4} style={{ margin: 0, color: '#52c41a' }}>{counts.valid}</Title>
            </div>
            <div style={{ padding: 12, background: '#fff', borderRadius: 8, textAlign: 'center', border: '1px solid #F0F0F0' }}>
              <Text style={{ display: 'block', color: '#8c8c8c', fontSize: 12 }}>Con errores</Text>
              <Title level={4} style={{ margin: 0, color: '#ff4d4f' }}>{counts.invalid}</Title>
            </div>
          </div>
        </div>
        
        {errorRows.length === 0 && counts.valid > 0 && (
          <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 20, marginBottom: 16, border: '1px solid #D9D9D9' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: "'Source Sans 3', sans-serif", fontWeight: 600, fontSize: 16, lineHeight: '24px', color: '#1F1F1F' }}>
              <CheckCircleOutlined style={{ color: '#52c41a' }} /> No se encontraron errores en el archivo analizado.
            </div>
          </div>
        )}
        
        {errorRows.length > 0 && (
          <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 20, marginBottom: 16, border: '1px solid #D9D9D9' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontFamily: "'Source Sans 3', sans-serif", fontWeight: 600, fontSize: 16, lineHeight: '24px', color: '#1F1F1F' }}>
              <CloseCircleOutlined style={{ color: '#ff4d4f' }} /> Errores encontrados ({errorRows.length})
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
              pagination={false}
              scroll={{ x: 'max-content', y: 200 }}
              bordered
              style={{ background: '#fff', border: '1px solid #F0F0F0', borderRadius: 8, overflow: 'hidden' }}
              className="rounded-table"
            />
          </div>
        )}
        
        {counts.valid === 0 && (
          <Alert
            type="error"
            message="No hay zonas válidas para importar"
            description="Corrige los errores en tu archivo KML y vuelve a intentarlo."
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}
        
        {hasErrors && (
          <Button
            icon={<DownloadOutlined />}
            onClick={() => downloadObservationsCSV(validationResults)}
            data-testid="button-download-observations"
            style={{ marginBottom: 8 }}
          >
            Descargar listado de errores
          </Button>
        )}
      </div>
    );
  };

  const handleDownloadDuplicateZones = () => {
    const headers = ['Zona', 'Razón'];
    const rows = duplicateZones.map(dup => [dup.name, dup.reason].join(','));
    const csvContent = [headers.join(','), ...rows].join('\n');
    
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lista_no_agregados.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderStep3 = () => (
    <div style={{ paddingTop: 8 }}>
      {importedCount > 0 && duplicateZones.length === 0 && (
        <div style={{ background: '#f5f5f5', borderRadius: 8, padding: '24px', border: '1px solid #D9D9D9', textAlign: 'center', marginBottom: 16 }}>
          <CheckCircleOutlined style={{ fontSize: 48, color: '#52c41a', marginBottom: 16 }} />
          <Title level={4} style={{ marginBottom: 8 }}>Importación completada</Title>
          <Text style={{ fontSize: 16 }}>
            Se agregaron <strong>{importedCount} zonas</strong> con éxito.
          </Text>
        </div>
      )}
      
      {importedCount > 0 && duplicateZones.length > 0 && (
        <div style={{ background: '#f5f5f5', borderRadius: 8, padding: '24px', border: '1px solid #D9D9D9', textAlign: 'center', marginBottom: 16 }}>
          <ExclamationCircleOutlined style={{ fontSize: 48, color: '#fa8c16', marginBottom: 16 }} />
          <Title level={4} style={{ marginBottom: 8 }}>Importación parcial completada.</Title>
          <Text style={{ display: 'block', fontSize: 16, marginBottom: 8 }}>
            Algunos elementos ya existen en tu plataforma y no se agregaron para evitar duplicados.
          </Text>
          <Text style={{ display: 'block', fontSize: 16 }}>
            Se importaron correctamente los elementos nuevos.
          </Text>
        </div>
      )}
      
      {importedCount === 0 && duplicateZones.length > 0 && (
        <div style={{ background: '#f5f5f5', borderRadius: 8, padding: '24px', border: '1px solid #D9D9D9', textAlign: 'center', marginBottom: 16 }}>
          <ExclamationCircleOutlined style={{ fontSize: 48, color: '#fa8c16', marginBottom: 16 }} />
          <Title level={4} style={{ marginBottom: 8 }}>Elementos no agregados</Title>
          <Text style={{ fontSize: 16 }}>
            Se encontraron <strong>{duplicateZones.length} zonas</strong> que ya existen en plataforma por lo que no fueron agregadas.
          </Text>
        </div>
      )}
      
      {importedCount === 0 && duplicateZones.length === 0 && (
        <div style={{ background: '#f5f5f5', borderRadius: 8, padding: '48px 24px', border: '1px solid #D9D9D9', textAlign: 'center', marginBottom: 16 }}>
          <InfoCircleOutlined style={{ fontSize: 48, color: '#8c8c8c', marginBottom: 16 }} />
          <Title level={4} style={{ marginBottom: 8 }}>Sin cambios</Title>
          <Text style={{ fontSize: 16 }}>
            No se realizaron cambios en la plataforma.
          </Text>
        </div>
      )}
      
      {duplicateZones.length > 0 && (
        <Button icon={<DownloadOutlined />} onClick={handleDownloadDuplicateZones} style={{ marginBottom: 16 }}>
          Descargar lista de no agregados
        </Button>
      )}
    </div>
  );

  const steps = [
    { title: 'Cargar archivo' },
    { title: 'Validar información' },
    { title: 'Finalizar' },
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
                background: isCompleted ? 'rgba(24, 103, 255, 0.1)' : isCurrent ? '#1867FF' : '#f5f5f5',
                color: isCompleted ? '#1867FF' : isCurrent ? '#fff' : '#8c8c8c',
                border: isCompleted ? '1px solid rgba(24, 103, 255, 0.3)' : isCurrent ? 'none' : '1px solid #d9d9d9',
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
              onClick={handleImport}
              disabled={isDisabled || isImporting}
              loading={isImporting}
              data-testid="button-continue-import"
              style={isDisabled ? { background: '#f5f5f5', borderColor: '#f5f5f5', color: '#8c8c8c' } : {}}
            >
              Importar ({counts.valid})
            </Button>
          </div>
        </div>
      );
    }
    
    return (
      <div style={{ borderTop: '1px solid #e8e8e8', marginLeft: -24, marginRight: -24, paddingLeft: 24, paddingRight: 24, paddingTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button 
            type="primary"
            onClick={handleClose}
            data-testid="button-close-zones"
          >
            Cerrar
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
      maskClosable={true}
      centered
      styles={{ header: { borderBottom: '1px solid #e8e8e8', paddingBottom: 16, marginLeft: -24, marginRight: -24, paddingLeft: 24, paddingRight: 24 } }}
    >
      {renderStepper()}
      
      {currentStep === 0 && !isValidating && renderStep1()}
      {currentStep === 0 && isValidating && (
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center',
          padding: '80px 24px',
          gap: 16
        }}>
          <Spin size="large" />
          <Text style={{ color: '#595959', fontSize: 16 }}>Validando datos...</Text>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Verificando estructura y contenido del archivo
          </Text>
        </div>
      )}
      {currentStep === 1 && !isImporting && renderStep2()}
      {currentStep === 1 && isImporting && (
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center',
          padding: '80px 24px',
          gap: 16
        }}>
          <Spin size="large" />
          <Text style={{ color: '#595959', fontSize: 16 }}>Importando zonas...</Text>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Guardando las zonas en la base de datos
          </Text>
        </div>
      )}
      {currentStep === 2 && renderStep3()}
      
      {!isValidating && !isImporting && renderFooter()}
    </Modal>
  );
};

export default ImportZonesModal;
