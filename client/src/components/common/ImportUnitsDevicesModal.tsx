import React, { useState, useCallback } from 'react';
import { Modal, Button, Upload, Typography, Steps, Alert, Table, message, Spin, Checkbox } from 'antd';
import { InboxOutlined, DownloadOutlined, ExclamationCircleOutlined, CheckCircleOutlined, CloseCircleOutlined, CheckOutlined, PaperClipOutlined, DeleteOutlined, InfoCircleOutlined, WarningOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import Papa from 'papaparse';

const { Title, Text } = Typography;
const { Dragger } = Upload;

interface ImportRow {
  rowNumber: number;
  unit_name: string;
  unit_description: string;
  unit_plates: string;
  unit_vin: string;
  device_manufacturer: string;
  device_model: string;
  device_imei: string;
  device_description: string;
  device_phone: string;
  device_password: string;
  device_odometer_km: string;
}

interface ValidationResult {
  row: ImportRow;
  isValid: boolean;
  errors: string[];
  warnings: string[];
  normalizedManufacturer: string;
  normalizedModel: string;
}

interface ImportUnitsDevicesModalProps {
  open: boolean;
  onClose: () => void;
  origin: 'units' | 'devices';
  onSuccess: () => void;
  testFileToLoad?: 'con_errores' | 'sin_errores' | 'erroneo' | null;
  onTestFileLoaded?: () => void;
}

const SUPPORTED_MANUFACTURERS: Record<string, string[]> = {
  'TELTONIKA': ['FMC125', 'FMC130', 'GENERICO', 'GENERIC'],
  'RUPTELA': ['GENERICO', 'GENERIC'],
  'SUNTECH': ['GENERICO', 'GENERIC'],
};

const normalizeText = (text: string): string => {
  return text
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '');
};

const normalizeTeltonikModel = (model: string): string | null => {
  const normalized = normalizeText(model);
  if (['FMC125', 'FMC-125'].includes(normalized) || normalized.replace(/-/g, '') === 'FMC125') {
    return 'FMC125';
  }
  if (['FMC130', 'FMC-130'].includes(normalized) || normalized.replace(/-/g, '') === 'FMC130') {
    return 'FMC130';
  }
  return null;
};

const sanitizeCSVField = (value: string): string => {
  if (typeof value !== 'string') return String(value || '');
  if (/^[=+\-@]/.test(value)) {
    return "'" + value;
  }
  return value;
};

const HEADER_MAPPING: Record<string, string> = {
  'nombre de unidad': 'unit_name',
  'nombre de unidad*': 'unit_name',
  'descripción de unidad': 'unit_description',
  'descripcion de unidad': 'unit_description',
  'placas': 'unit_plates',
  'vin': 'unit_vin',
  'fabricante': 'device_manufacturer',
  'fabricante*': 'device_manufacturer',
  'fabricante del dispositivo': 'device_manufacturer',
  'fabricante del dispositivo*': 'device_manufacturer',
  'modelo': 'device_model',
  'modelo*': 'device_model',
  'modelo del dispositivo': 'device_model',
  'modelo del dispositivo*': 'device_model',
  'identificador': 'device_imei',
  'identificador*': 'device_imei',
  'identificador del dispositivo': 'device_imei',
  'identificador del dispositivo*': 'device_imei',
  'descripción de dispositivo': 'device_description',
  'descripcion de dispositivo': 'device_description',
  'teléfono de dispositivo': 'device_phone',
  'telefono de dispositivo': 'device_phone',
  'contraseña de dispositivo': 'device_password',
  'contrasena de dispositivo': 'device_password',
  'odómetro de dispositivo (km)': 'device_odometer_km',
  'odometro de dispositivo (km)': 'device_odometer_km',
  'unit_name': 'unit_name',
  'unit_description': 'unit_description',
  'unit_plates': 'unit_plates',
  'unit_vin': 'unit_vin',
  'device_manufacturer': 'device_manufacturer',
  'device_model': 'device_model',
  'device_imei': 'device_imei',
  'device_description': 'device_description',
  'device_phone': 'device_phone',
  'device_password': 'device_password',
  'device_odometer_km': 'device_odometer_km',
};

const normalizeHeader = (header: string): string => {
  const normalized = header.trim().toLowerCase();
  return HEADER_MAPPING[normalized] || normalized;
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

const validateRow = (row: Record<string, string>, rowNumber: number, imeiSet: Set<string>): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  const importRow: ImportRow = {
    rowNumber,
    unit_name: sanitizeCSVField(row['unit_name'] || ''),
    unit_description: sanitizeCSVField(row['unit_description'] || ''),
    unit_plates: sanitizeCSVField(row['unit_plates'] || ''),
    unit_vin: sanitizeCSVField(row['unit_vin'] || ''),
    device_manufacturer: sanitizeCSVField(row['device_manufacturer'] || ''),
    device_model: sanitizeCSVField(row['device_model'] || ''),
    device_imei: sanitizeCSVField(row['device_imei'] || ''),
    device_description: sanitizeCSVField(row['device_description'] || ''),
    device_phone: sanitizeCSVField(row['device_phone'] || ''),
    device_password: row['device_password'] || '',
    device_odometer_km: sanitizeCSVField(row['device_odometer_km'] || ''),
  };
  
  if (!importRow.unit_name) {
    errors.push('Nombre de unidad es obligatorio');
  }
  
  if (!importRow.device_manufacturer) {
    errors.push('Fabricante es obligatorio');
  }
  
  if (!importRow.device_model) {
    errors.push('Modelo es obligatorio');
  }
  
  if (!importRow.device_imei) {
    errors.push('Identificador es obligatorio');
  } else if (!/^\d{15}$/.test(importRow.device_imei)) {
    errors.push('Identificador debe ser exactamente 15 dígitos');
  } else if (imeiSet.has(importRow.device_imei)) {
    errors.push('Identificador duplicado en el archivo');
  } else {
    imeiSet.add(importRow.device_imei);
  }
  
  if (importRow.device_odometer_km && isNaN(Number(importRow.device_odometer_km))) {
    errors.push('Odómetro debe ser un número');
  } else if (importRow.device_odometer_km && Number(importRow.device_odometer_km) < 0) {
    errors.push('Odómetro debe ser >= 0');
  }
  
  const normalizedManufacturer = normalizeText(importRow.device_manufacturer);
  let normalizedModel = 'GENERICO';
  
  if (importRow.device_manufacturer && !SUPPORTED_MANUFACTURERS[normalizedManufacturer]) {
    errors.push(`Fabricante "${importRow.device_manufacturer}" no soportado.`);
  } else if (importRow.device_manufacturer && importRow.device_model) {
    const rawModel = importRow.device_model.trim();
    
    if (normalizedManufacturer === 'TELTONIKA') {
      const teltonikModel = normalizeTeltonikModel(rawModel);
      if (teltonikModel) {
        normalizedModel = teltonikModel;
      } else {
        errors.push(`Modelo "${rawModel}" no reconocido para Teltonika.`);
      }
    } else {
      const normalizedModelInput = normalizeText(rawModel);
      if (normalizedModelInput === 'GENERICO' || normalizedModelInput === 'GENERIC') {
        normalizedModel = 'GENERICO';
      } else {
        errors.push(`Modelo "${rawModel}" no reconocido para ${normalizedManufacturer}.`);
      }
    }
  }
  
  return {
    row: importRow,
    isValid: errors.length === 0,
    errors,
    warnings,
    normalizedManufacturer,
    normalizedModel,
  };
};

const generateTemplateCSV = (): string => {
  const headers = [
    'Nombre de unidad*', 'Descripción de unidad', 'Placas', 'VIN', 'Color', 'Año', 'Marca', 'Modelo de unidad', 'No. Motor', 'No. Económico',
    'Fabricante del dispositivo*', 'Modelo del dispositivo*', 'Identificador del dispositivo*', 'Descripción de dispositivo',
    'Teléfono de dispositivo', 'Contraseña de dispositivo'
  ];
  const exampleRow = [
    'Unidad Ejemplo', 'Descripción de la unidad', 'ABC-123', 'VIN12345678901234', 'Blanco', '2024', 'Toyota', 'Hilux', 'MOT123456', 'ECO-001',
    'Teltonika', 'FMC125', '123456789012345', 'GPS tracker principal',
    '+52 555 123 4567', 'password123'
  ];
  return headers.join(',') + '\n' + exampleRow.join(',');
};

const generateErrorCSV = (results: ValidationResult[]): string => {
  const headers = [
    'Fila', 'Nombre de unidad', 'Descripción de unidad', 'Placas', 'VIN',
    'Fabricante', 'Modelo', 'Identificador', 'Descripción de dispositivo',
    'Teléfono de dispositivo', 'Odómetro (KM)', 'Errores', 'Advertencias'
  ];
  
  const rows = results.map(r => [
    r.row.rowNumber,
    r.row.unit_name,
    r.row.unit_description,
    r.row.unit_plates,
    r.row.unit_vin,
    r.row.device_manufacturer,
    r.row.device_model,
    r.row.device_imei,
    r.row.device_description,
    r.row.device_phone,
    r.row.device_odometer_km,
    r.errors.join('; '),
    r.warnings.join('; ')
  ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
  
  return headers.join(',') + '\n' + rows.join('\n');
};

const downloadFile = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

const ImportUnitsDevicesModal: React.FC<ImportUnitsDevicesModalProps> = ({
  open,
  onClose,
  origin,
  onSuccess,
  testFileToLoad,
  onTestFileLoaded,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [validationResults, setValidationResults] = useState<ValidationResult[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [structureError, setStructureError] = useState(false);
  const [importCompleted, setImportCompleted] = useState(false);
  const [importedUnitsCount, setImportedUnitsCount] = useState(0);
  const [importedDevicesCount, setImportedDevicesCount] = useState(0);
  const [duplicateUnits, setDuplicateUnits] = useState<{ name: string; reason: string }[]>([]);
  const [duplicateDevices, setDuplicateDevices] = useState<{ identifier: string; reason: string }[]>([]);

  const validRows = validationResults.filter(r => r.isValid);
  const invalidRows = validationResults.filter(r => !r.isValid);

  React.useEffect(() => {
    if (testFileToLoad && open) {
      const loadTestFile = async () => {
        try {
          const fileName = testFileToLoad === 'con_errores' ? 'archivo_con_errores.csv' : testFileToLoad === 'sin_errores' ? 'archivo_sin_errores.csv' : 'archivo_erroneo.csv';
          const response = await fetch(`/test-files/${fileName}`);
          const text = await response.text();
          const blob = new Blob([text], { type: 'text/csv' });
          const testFile = new File([blob], fileName, { type: 'text/csv' });
          setFile(testFile);
          setStructureError(false);
          onTestFileLoaded?.();
        } catch (error) {
          message.error('Error al cargar archivo de prueba');
        }
      };
      loadTestFile();
    }
  }, [testFileToLoad, open, onTestFileLoaded]);

  const resetModal = useCallback(() => {
    setCurrentStep(0);
    setFile(null);
    setValidationResults([]);
    setIsValidating(false);
    setIsImporting(false);
    setStructureError(false);
    setImportCompleted(false);
    setImportedUnitsCount(0);
    setImportedDevicesCount(0);
    setDuplicateUnits([]);
    setDuplicateDevices([]);
  }, []);

  const handleClose = () => {
    resetModal();
    onClose();
  };

  const handleFileUpload = (uploadedFile: File) => {
    setFile(uploadedFile);
    setStructureError(false);
  };

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: false,
    accept: '.csv',
    beforeUpload: (uploadedFile) => {
      if (!uploadedFile.name.endsWith('.csv')) {
        message.error('Solo se permiten archivos CSV');
        return false;
      }
      handleFileUpload(uploadedFile);
      return false;
    },
    showUploadList: false,
  };

  const handleValidate = async () => {
    if (!file) return;
    
    setIsValidating(true);
    const startTime = Date.now();
    
    try {
      const content = await file.text();
      const { headers, rows } = parseCSV(content);
      
      const requiredHeaders = ['unit_name', 'device_manufacturer', 'device_imei'];
      const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));
      
      if (missingHeaders.length > 0) {
        const elapsed = Date.now() - startTime;
        const minDuration = 5000;
        if (elapsed < minDuration) {
          await new Promise(resolve => setTimeout(resolve, minDuration - elapsed));
        }
        setFile(null);
        setStructureError(true);
        setIsValidating(false);
        return;
      }
      
      const imeiSet = new Set<string>();
      const results = rows.map((row, index) => validateRow(row, index + 2, imeiSet));
      
      const elapsed = Date.now() - startTime;
      const minDuration = 5000;
      if (elapsed < minDuration) {
        await new Promise(resolve => setTimeout(resolve, minDuration - elapsed));
      }
      
      setValidationResults(results);
      setCurrentStep(1);
    } catch (error) {
      message.error('Error al procesar el archivo CSV');
    } finally {
      setIsValidating(false);
    }
  };

  const handleImport = async () => {
    setIsImporting(true);
    
    try {
      const rowsToImport = validRows;
      const currentUser = 'sistema@numaris.com';
      
      // Step 1: Check which units already exist
      const unitNames = rowsToImport.map(r => r.row.unit_name);
      const checkUnitsResponse = await fetch('/api/units/check-duplicates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ names: unitNames }),
      });
      
      const existingUnits = await checkUnitsResponse.json();
      const existingUnitNames = new Set(existingUnits.duplicates || []);
      
      // Filter out rows where unit already exists - don't create device or unit
      const rowsWithNewUnits = rowsToImport.filter(result => !existingUnitNames.has(result.row.unit_name));
      const rowsWithDuplicateUnits = rowsToImport.filter(result => existingUnitNames.has(result.row.unit_name));
      
      // Save duplicate units info
      if (rowsWithDuplicateUnits.length > 0) {
        setDuplicateUnits(rowsWithDuplicateUnits.map(r => ({ 
          name: r.row.unit_name, 
          reason: 'La unidad ya existe en la plataforma' 
        })));
      }
      
      // Step 2: Create devices only for rows with new units
      const devicesData = rowsWithNewUnits.map(result => ({
        identifier: result.row.device_imei,
        name: result.row.device_description || null,
        description: result.row.device_description || null,
        manufacturer: result.normalizedManufacturer || 'GENERICO',
        model: result.normalizedModel || 'GENERICO',
        phone: result.row.device_phone || null,
        password: result.row.device_password || null,
        status: 'active',
        createdBy: currentUser,
        modifiedBy: currentUser,
      }));
      
      let createdDevicesCount = 0;
      let deviceMap = new Map<string, string>();
      let duplicateDeviceIdentifiers = new Set<string>();
      
      if (devicesData.length > 0) {
        const devicesResponse = await fetch('/api/devices/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(devicesData),
        });
        
        if (!devicesResponse.ok) {
          const errorData = await devicesResponse.json().catch(() => ({}));
          throw new Error(errorData.message || 'Error al crear dispositivos');
        }
        
        const createdDevices = await devicesResponse.json();
        createdDevicesCount = createdDevices.created || 0;
        
        // Save duplicate devices info
        if (createdDevices.duplicateDetails && createdDevices.duplicateDetails.length > 0) {
          setDuplicateDevices(createdDevices.duplicateDetails);
          duplicateDeviceIdentifiers = new Set(createdDevices.duplicateDetails.map((d: any) => d.identifier));
        }
        
        // Build a map of created devices by identifier
        createdDevices.devices?.forEach((device: any) => {
          deviceMap.set(device.identifier, device.id);
        });
      }
      
      // Step 3: Create units only for rows where device was successfully created
      const unitsToCreate = rowsWithNewUnits.filter(result => !duplicateDeviceIdentifiers.has(result.row.device_imei));
      
      const unitsData = unitsToCreate.map((result) => ({
        name: result.row.unit_name,
        description: result.row.unit_description || null,
        type: 'vehicle',
        plates: result.row.unit_plates || null,
        vin: result.row.unit_vin || null,
        deviceId: deviceMap.get(result.row.device_imei) || null,
        createdBy: currentUser,
        modifiedBy: currentUser,
      }));
      
      let createdUnitsCount = 0;
      
      if (unitsData.length > 0) {
        const unitsResponse = await fetch('/api/units/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(unitsData),
        });
        
        if (!unitsResponse.ok) {
          const errorData = await unitsResponse.json().catch(() => ({}));
          throw new Error(errorData.message || 'Error al crear unidades');
        }
        
        const createdUnits = await unitsResponse.json();
        createdUnitsCount = createdUnits.created || 0;
      }
      
      setImportedUnitsCount(createdUnitsCount);
      setImportedDevicesCount(createdDevicesCount);
      setImportCompleted(true);
      onSuccess();
    } catch (error: any) {
      message.error(error.message || 'Error al importar datos');
    } finally {
      setIsImporting(false);
    }
  };

  const handleDownloadTemplate = () => {
    const csv = generateTemplateCSV();
    downloadFile(csv, 'plantilla_importar_unidades_dispositivos.csv');
  };

  const handleDownloadErrors = () => {
    const csv = generateErrorCSV(validationResults);
    downloadFile(csv, 'resultados_validacion.csv');
  };

  const renderStep0 = () => (
    <div style={{ paddingTop: 8 }}>
      {structureError && (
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
            Estructura de archivo no válida, revisa que las columnas correspondan con la información solicitada.
          </Text>
        </div>
      )}
      <div style={{ 
        background: 'rgba(250, 173, 20, 0.1)', 
        borderRadius: 8, 
        padding: '8px 16px', 
        border: '1px solid rgba(250, 173, 20, 0.3)', 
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
          style={{ padding: 0, color: '#1867FF', fontWeight: 500 }}
          onClick={handleDownloadTemplate}
        >
          Descargar plantilla <DownloadOutlined />
        </Button>
      </div>
      
      <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 20, marginBottom: 24, border: '1px solid #D9D9D9' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 4, marginBottom: 12 }}>
          <Text style={{ color: '#ff4d4f' }}>*</Text>
          <Text style={{ color: '#595959' }}>Selecciona el archivo CSV a importar</Text>
        </div>
        
        {!file ? (
          <Dragger {...uploadProps} style={{ background: 'transparent' }}>
            <p className="ant-upload-drag-icon" style={{ marginBottom: 8 }}>
              <InboxOutlined className="upload-icon" style={{ color: '#595959', fontSize: 40 }} />
            </p>
            <p className="ant-upload-text" style={{ fontSize: 16, fontWeight: 500, margin: 0 }}>Haz click o arrastra el archivo CSV aquí.</p>
            <p className="ant-upload-hint" style={{ color: '#d9d9d9', margin: 0 }}>Asegúrate que sea en formato CSV, máx. 5 MB y sin cambios en los encabezados.</p>
          </Dragger>
        ) : (
          <div style={{ 
            padding: '12px 16px', 
            background: '#fff', 
            borderRadius: 8, 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            border: '1px solid #F0F0F0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <PaperClipOutlined style={{ color: '#8c8c8c' }} />
              <Text>{file.name}</Text>
            </div>
            <Button type="link" danger onClick={() => setFile(null)} style={{ paddingRight: 0 }}>Quitar <DeleteOutlined /></Button>
          </div>
        )}
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div style={{ paddingTop: 8 }}>
      <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 20, marginBottom: 16, border: '1px solid #D9D9D9' }}>
        <Text style={{ display: 'block', marginBottom: 16, color: '#595959' }}>Resultado de la validación del archivo</Text>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <div style={{ padding: 12, background: '#fff', borderRadius: 8, textAlign: 'center', border: '1px solid #F0F0F0' }}>
            <Text style={{ display: 'block', color: '#8c8c8c', fontSize: 12 }}>Total filas</Text>
            <Title level={4} style={{ margin: 0, color: '#262626' }}>{validationResults.length}</Title>
          </div>
          <div style={{ padding: 12, background: '#fff', borderRadius: 8, textAlign: 'center', border: '1px solid #F0F0F0' }}>
            <Text style={{ display: 'block', color: '#8c8c8c', fontSize: 12 }}>Válidas</Text>
            <Title level={4} style={{ margin: 0, color: '#52c41a' }}>{validRows.length}</Title>
          </div>
          <div style={{ padding: 12, background: '#fff', borderRadius: 8, textAlign: 'center', border: '1px solid #F0F0F0' }}>
            <Text style={{ display: 'block', color: '#8c8c8c', fontSize: 12 }}>Con errores</Text>
            <Title level={4} style={{ margin: 0, color: '#ff4d4f' }}>{invalidRows.length}</Title>
          </div>
        </div>
      </div>
      
      {invalidRows.length === 0 && (
        <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 20, marginBottom: 16, border: '1px solid #D9D9D9' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: "'Source Sans 3', sans-serif", fontWeight: 600, fontSize: 16, lineHeight: '24px', color: '#1F1F1F' }}>
            <CheckCircleOutlined style={{ color: '#52c41a' }} /> No se encontraron errores en el archivo analizado.
          </div>
        </div>
      )}
      
      {invalidRows.length > 0 && (
        <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 20, marginBottom: 16, border: '1px solid #D9D9D9' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontFamily: "'Source Sans 3', sans-serif", fontWeight: 600, fontSize: 16, lineHeight: '24px', color: '#1F1F1F' }}>
            <CloseCircleOutlined style={{ color: '#ff4d4f' }} /> Errores encontrados ({invalidRows.length})
          </div>
          <Table
            dataSource={invalidRows.map((r, i) => ({ key: i, ...r }))}
            columns={[
              { title: 'Fila', dataIndex: ['row', 'rowNumber'], width: 50 },
              { title: 'Unidad', dataIndex: ['row', 'unit_name'], width: 100 },
              { title: 'Identificador', dataIndex: ['row', 'device_imei'], width: 130 },
              { title: 'Errores', dataIndex: 'errors', width: 300, ellipsis: true, render: (errors: string[]) => <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block', maxWidth: 280 }}>{errors.join('; ')}</span> },
            ]}
            size="small"
            pagination={false}
            scroll={{ x: 600, y: 200 }}
            bordered
            style={{ background: '#fff', border: '1px solid #F0F0F0', borderRadius: 8, overflow: 'hidden' }}
            className="rounded-table import-errors-table"
          />
        </div>
      )}
      
      {invalidRows.length > 0 && (
        <Button icon={<DownloadOutlined />} onClick={handleDownloadErrors} style={{ marginBottom: 8 }}>
          Descargar listado de errores
        </Button>
      )}
    </div>
  );

  const totalDuplicates = duplicateUnits.length + duplicateDevices.length;
  
  const handleDownloadDuplicates = () => {
    const headers = ['Tipo', 'Nombre/Identificador', 'Razón'];
    const rows: string[][] = [];
    
    duplicateUnits.forEach(dup => {
      rows.push(['Unidad', dup.name, dup.reason]);
    });
    
    duplicateDevices.forEach(dup => {
      rows.push(['Dispositivo', dup.identifier, dup.reason]);
    });
    
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    downloadFile(csvContent, 'lista_no_agregados.csv');
  };
  
  const renderStep2 = () => (
    <div style={{ paddingTop: 8 }}>
      {isImporting ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Spin size="large" />
          <Title level={4} style={{ marginTop: 24 }}>Importando unidades y dispositivos...</Title>
          <Text style={{ color: '#8c8c8c' }}>Por favor espere mientras se procesan los datos.</Text>
        </div>
      ) : importCompleted ? (
        <>
          {(importedUnitsCount > 0 || importedDevicesCount > 0) && totalDuplicates === 0 && (
            <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 24, textAlign: 'center', border: '1px solid #D9D9D9', marginBottom: 16 }}>
              <CheckCircleOutlined style={{ fontSize: 48, color: '#52c41a', marginBottom: 16 }} />
              <Title level={4} style={{ marginBottom: 8 }}>Importación completada</Title>
              <Text style={{ display: 'block' }}>
                Se agregaron <strong>{importedUnitsCount} unidades</strong> con dispositivo asignado a plataforma.
              </Text>
            </div>
          )}
          
          {(importedUnitsCount > 0 || importedDevicesCount > 0) && totalDuplicates > 0 && (
            <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 24, textAlign: 'center', border: '1px solid #D9D9D9', marginBottom: 16 }}>
              <ExclamationCircleOutlined style={{ fontSize: 48, color: '#fa8c16', marginBottom: 16 }} />
              <Title level={4} style={{ marginBottom: 8 }}>Importación parcial completada.</Title>
              <Text style={{ display: 'block', marginBottom: 8 }}>
                Algunos elementos ya existen en tu plataforma y no se agregaron para evitar duplicados.
              </Text>
              <Text style={{ display: 'block' }}>
                Se importaron correctamente los elementos nuevos.
              </Text>
            </div>
          )}
          
          {importedUnitsCount === 0 && importedDevicesCount === 0 && totalDuplicates > 0 && (
            <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 24, textAlign: 'center', border: '1px solid #D9D9D9', marginBottom: 16 }}>
              <ExclamationCircleOutlined style={{ fontSize: 48, color: '#fa8c16', marginBottom: 16 }} />
              <Title level={4} style={{ marginBottom: 8 }}>Elementos no agregados</Title>
              <Text style={{ display: 'block' }}>
                Se encontraron <strong>{duplicateUnits.length} unidades</strong> que ya existen en plataforma por lo que no fueron agregadas.
              </Text>
            </div>
          )}
          
          {importedUnitsCount === 0 && importedDevicesCount === 0 && totalDuplicates === 0 && (
            <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 24, textAlign: 'center', border: '1px solid #D9D9D9', marginBottom: 16 }}>
              <InfoCircleOutlined style={{ fontSize: 48, color: '#8c8c8c', marginBottom: 16 }} />
              <Title level={4} style={{ marginBottom: 8 }}>Sin cambios</Title>
              <Text style={{ display: 'block' }}>
                No se realizaron cambios en la plataforma.
              </Text>
            </div>
          )}
          
          {totalDuplicates > 0 && (
            <Button icon={<DownloadOutlined />} onClick={handleDownloadDuplicates} style={{ marginBottom: 16 }}>
              Descargar lista de no agregados
            </Button>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Spin size="large" />
          <Title level={4} style={{ marginTop: 24 }}>Preparando importación...</Title>
        </div>
      )}
    </div>
  );

  const canGoBack = currentStep > 0;
  const canGoNext = (currentStep === 0 && file) || (currentStep === 1 && validRows.length > 0);

  const handleNext = async () => {
    if (currentStep === 0) {
      await handleValidate();
    } else if (currentStep === 1) {
      setCurrentStep(2);
      setTimeout(() => handleImport(), 100);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const getNextButtonText = () => {
    if (currentStep === 0) return 'Validar CSV';
    if (currentStep === 1) return `Importar (${validRows.length})`;
    return 'Crear';
  };

  return (
    <Modal
      title="Importar unidades y dispositivos"
      open={open}
      onCancel={handleClose}
      centered
      width={700}
      styles={{ header: { borderBottom: '1px solid #e8e8e8', paddingBottom: 16, marginLeft: -24, marginRight: -24, paddingLeft: 24, paddingRight: 24 } }}
      footer={
        <div style={{ borderTop: '1px solid #e8e8e8', marginLeft: -24, marginRight: -24, paddingLeft: 24, paddingRight: 24, paddingTop: 16 }}>
          {currentStep === 2 && importCompleted ? (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="primary" onClick={handleClose}>
                Cerrar
              </Button>
            </div>
          ) : currentStep === 2 ? (
            <div style={{ textAlign: 'center' }}>
              <Text style={{ color: '#8c8c8c' }}>Importación en progreso...</Text>
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                {canGoBack && (
                  <Button onClick={handleBack} disabled={isImporting || isValidating}>
                    Anterior
                  </Button>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button onClick={handleClose} disabled={isImporting}>Cancelar</Button>
                <Button 
                  type="primary" 
                  onClick={handleNext}
                  disabled={!canGoNext}
                  loading={isValidating || isImporting}
                  style={!canGoNext ? { background: '#f5f5f5', borderColor: '#f5f5f5', color: '#8c8c8c' } : {}}
                >
                  {getNextButtonText()}
                </Button>
              </div>
            </div>
          )}
        </div>
      }
    >
      <div style={{ display: 'flex', justifyContent: 'space-around', paddingTop: 16, marginBottom: 8 }}>
        {[
          { num: 1, title: 'Cargar archivo' },
          { num: 2, title: 'Validar información' },
          { num: 3, title: 'Finalizar' },
        ].map((step, index) => (
          <div key={step.num} style={{ 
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
                fontSize: 14,
                fontWeight: currentStep >= index ? 600 : 400,
                background: currentStep === index ? '#1867FF' : currentStep > index ? '#E6F4FF' : '#f5f5f5',
                color: currentStep === index ? '#fff' : currentStep > index ? '#69B1FF' : '#8c8c8c',
                border: currentStep === index ? 'none' : currentStep > index ? '1px solid #91CAFF' : '1px solid #d9d9d9'
              }}>
                {currentStep > index ? <CheckOutlined /> : step.num}
              </div>
              <Text style={{ 
                color: currentStep === index ? '#1867FF' : currentStep > index ? '#1867FF' : '#8c8c8c',
                fontWeight: currentStep === index ? 600 : 400
              }}>
                {step.title}
              </Text>
            </div>
            {currentStep === index && (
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
        ))}
      </div>
      
      {currentStep === 0 && !isValidating && renderStep0()}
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
      {currentStep === 1 && renderStep1()}
      {currentStep === 2 && renderStep2()}
    </Modal>
  );
};

export default ImportUnitsDevicesModal;
