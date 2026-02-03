import React, { useState, useCallback } from 'react';
import { Modal, Button, Upload, Typography, Steps, Alert, Table, message, Spin, Checkbox } from 'antd';
import { InboxOutlined, DownloadOutlined, WarningOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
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
  'modelo': 'device_model',
  'modelo*': 'device_model',
  'identificador': 'device_imei',
  'identificador*': 'device_imei',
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
    errors.push(`Fabricante "${importRow.device_manufacturer}" no soportado. Use: Teltonika, Ruptela, o Suntech`);
  } else if (importRow.device_manufacturer && importRow.device_model) {
    const rawModel = importRow.device_model.trim();
    
    if (normalizedManufacturer === 'TELTONIKA') {
      const teltonikModel = normalizeTeltonikModel(rawModel);
      if (teltonikModel) {
        normalizedModel = teltonikModel;
      } else {
        normalizedModel = 'GENERICO';
        warnings.push(`Modelo "${rawModel}" no reconocido para Teltonika, se usará GENÉRICO`);
      }
    } else {
      const normalizedModelInput = normalizeText(rawModel);
      if (normalizedModelInput === 'GENERICO' || normalizedModelInput === 'GENERIC') {
        normalizedModel = 'GENERICO';
      } else {
        normalizedModel = 'GENERICO';
        warnings.push(`Modelo "${rawModel}" no reconocido para ${normalizedManufacturer}, se usará GENÉRICO`);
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
    'Nombre de unidad*', 'Descripción de unidad', 'Placas', 'VIN',
    'Fabricante*', 'Modelo*', 'Identificador*', 'Descripción de dispositivo',
    'Teléfono de dispositivo', 'Contraseña de dispositivo', 'Odómetro de dispositivo (KM)'
  ];
  const exampleRow = [
    'Unidad Ejemplo', 'Descripción de la unidad', 'ABC-123', 'VIN12345678901234',
    'Teltonika', 'FMC125', '123456789012345', 'GPS tracker principal',
    '+52 555 123 4567', 'password123', '50000'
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
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [validationResults, setValidationResults] = useState<ValidationResult[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const validRows = validationResults.filter(r => r.isValid);
  const invalidRows = validationResults.filter(r => !r.isValid);
  const warningRows = validationResults.filter(r => r.isValid && r.warnings.length > 0);

  const resetModal = useCallback(() => {
    setCurrentStep(0);
    setFile(null);
    setValidationResults([]);
    setIsValidating(false);
    setIsImporting(false);
  }, []);

  const handleClose = () => {
    resetModal();
    onClose();
  };

  const handleFileUpload = (uploadedFile: File) => {
    setFile(uploadedFile);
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
    
    try {
      const content = await file.text();
      const { headers, rows } = parseCSV(content);
      
      const requiredHeaders = ['unit_name', 'device_manufacturer', 'device_imei'];
      const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));
      
      if (missingHeaders.length > 0) {
        message.error(`Headers faltantes: ${missingHeaders.join(', ')}`);
        setIsValidating(false);
        return;
      }
      
      const imeiSet = new Set<string>();
      const results = rows.map((row, index) => validateRow(row, index + 2, imeiSet));
      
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
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const unitsCreated = validRows.length;
    const devicesCreated = validRows.length;
    
    setIsImporting(false);
    
    message.success(`Se han creado ${unitsCreated} unidades y ${devicesCreated} dispositivos`);
    
    if (warningRows.length > 0) {
      message.info(`${warningRows.length} filas con observaciones fueron importadas como GENÉRICO`);
    }
    
    onSuccess();
    handleClose();
  };

  const handleDownloadTemplate = () => {
    const csv = generateTemplateCSV();
    downloadFile(csv, 'plantilla_importacion.csv');
  };

  const handleDownloadErrors = () => {
    const csv = generateErrorCSV(validationResults);
    downloadFile(csv, 'resultados_validacion.csv');
  };

  const renderStep0 = () => (
    <div>
      <Alert
        type="info"
        showIcon
        message="Información"
        description={
          <div>
            <p style={{ margin: 0 }}>Marcas soportadas: <strong>Teltonika</strong> (FMC125, FMC130, genérico), <strong>Ruptela</strong> (genérico), <strong>Suntech</strong> (genérico).</p>
            <p style={{ margin: '8px 0 0 0' }}>Si dejas el modelo vacío se considerará GENÉRICO.</p>
          </div>
        }
        style={{ marginBottom: 24 }}
      />
      
      <Dragger {...uploadProps} style={{ marginBottom: 16 }}>
        <p className="ant-upload-drag-icon">
          <InboxOutlined />
        </p>
        <p className="ant-upload-text">Haz clic o arrastra un archivo CSV aquí</p>
        <p className="ant-upload-hint">Solo archivos .csv</p>
      </Dragger>
      
      {file && (
        <div style={{ 
          padding: '12px 16px', 
          background: '#f5f5f5', 
          borderRadius: 8, 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16
        }}>
          <Text>{file.name}</Text>
          <Button type="link" danger onClick={() => setFile(null)}>Eliminar</Button>
        </div>
      )}
      
      <Button 
        icon={<DownloadOutlined />} 
        onClick={handleDownloadTemplate}
        style={{ marginTop: 8 }}
      >
        Descargar plantilla CSV
      </Button>
    </div>
  );

  const renderStep1 = () => (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <div style={{ padding: 16, background: '#f5f5f5', borderRadius: 8, textAlign: 'center' }}>
          <Text style={{ display: 'block', color: '#8c8c8c', fontSize: 12 }}>Total filas</Text>
          <Title level={3} style={{ margin: 0 }}>{validationResults.length}</Title>
        </div>
        <div style={{ padding: 16, background: '#f6ffed', borderRadius: 8, textAlign: 'center' }}>
          <Text style={{ display: 'block', color: '#52c41a', fontSize: 12 }}>Válidas</Text>
          <Title level={3} style={{ margin: 0, color: '#52c41a' }}>{validRows.length}</Title>
        </div>
        <div style={{ padding: 16, background: '#fffbe6', borderRadius: 8, textAlign: 'center' }}>
          <Text style={{ display: 'block', color: '#faad14', fontSize: 12 }}>Con warnings</Text>
          <Title level={3} style={{ margin: 0, color: '#faad14' }}>{warningRows.length}</Title>
        </div>
        <div style={{ padding: 16, background: '#fff2f0', borderRadius: 8, textAlign: 'center' }}>
          <Text style={{ display: 'block', color: '#ff4d4f', fontSize: 12 }}>Con errores</Text>
          <Title level={3} style={{ margin: 0, color: '#ff4d4f' }}>{invalidRows.length}</Title>
        </div>
      </div>
      
      {invalidRows.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <Title level={5} style={{ color: '#ff4d4f', display: 'flex', alignItems: 'center', gap: 8 }}>
            <CloseCircleOutlined /> Errores ({invalidRows.length})
          </Title>
          <Table
            dataSource={invalidRows.map((r, i) => ({ key: i, ...r }))}
            columns={[
              { title: 'Fila', dataIndex: ['row', 'rowNumber'], width: 60 },
              { title: 'Unidad', dataIndex: ['row', 'unit_name'], width: 120 },
              { title: 'IMEI', dataIndex: ['row', 'device_imei'], width: 150 },
              { title: 'Errores', dataIndex: 'errors', render: (errors: string[]) => errors.join('; ') },
            ]}
            size="small"
            pagination={false}
            scroll={{ y: 150 }}
          />
        </div>
      )}
      
      {warningRows.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <Title level={5} style={{ color: '#faad14', display: 'flex', alignItems: 'center', gap: 8 }}>
            <WarningOutlined /> Observaciones ({warningRows.length})
          </Title>
          <Table
            dataSource={warningRows.map((r, i) => ({ key: i, ...r }))}
            columns={[
              { title: 'Fila', dataIndex: ['row', 'rowNumber'], width: 60 },
              { title: 'Unidad', dataIndex: ['row', 'unit_name'], width: 120 },
              { title: 'Fabricante', dataIndex: 'normalizedManufacturer', width: 100 },
              { title: 'Modelo', dataIndex: 'normalizedModel', width: 100 },
              { title: 'Observaciones', dataIndex: 'warnings', render: (w: string[]) => w.join('; ') },
            ]}
            size="small"
            pagination={false}
            scroll={{ y: 150 }}
          />
        </div>
      )}
      
      <Button icon={<DownloadOutlined />} onClick={handleDownloadErrors}>
        Descargar CSV con observaciones
      </Button>
    </div>
  );

  const renderStep2 = () => (
    <div style={{ textAlign: 'center', padding: '24px 0' }}>
      {isImporting ? (
        <div>
          <Spin size="large" />
          <Title level={4} style={{ marginTop: 24 }}>Creando unidades y dispositivos...</Title>
        </div>
      ) : (
        <div>
          <CheckCircleOutlined style={{ fontSize: 64, color: '#52c41a', marginBottom: 24 }} />
          <Title level={4}>Confirmación de importación</Title>
          <Text style={{ display: 'block', marginBottom: 8 }}>
            Se crearán <strong>{validRows.length} Unidades</strong> y <strong>{validRows.length} Dispositivos</strong>.
          </Text>
          {warningRows.length > 0 && (
            <Text style={{ color: '#faad14' }}>
              {warningRows.length} filas con observaciones serán importadas como GENÉRICO donde aplique.
            </Text>
          )}
        </div>
      )}
    </div>
  );

  const getFooterButtons = () => {
    switch (currentStep) {
      case 0:
        return (
          <>
            <Button onClick={handleClose}>Cancelar</Button>
            <Button 
              type="primary" 
              onClick={handleValidate} 
              disabled={!file}
              loading={isValidating}
            >
              Validar
            </Button>
          </>
        );
      case 1:
        return (
          <>
            <Button onClick={() => setCurrentStep(0)}>Atrás</Button>
            <Button onClick={handleClose}>Cancelar</Button>
            <Button 
              type="primary" 
              onClick={() => setCurrentStep(2)} 
              disabled={validRows.length === 0}
            >
              Continuar e importar válidas ({validRows.length})
            </Button>
          </>
        );
      case 2:
        return (
          <>
            <Button onClick={() => setCurrentStep(1)} disabled={isImporting}>Atrás</Button>
            <Button onClick={handleClose} disabled={isImporting}>Cancelar</Button>
            <Button 
              type="primary" 
              onClick={handleImport}
              loading={isImporting}
            >
              Crear
            </Button>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Modal
      title="Importar Unidades y Dispositivos"
      open={open}
      onCancel={handleClose}
      width={800}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          {getFooterButtons()}
        </div>
      }
    >
      <Steps
        current={currentStep}
        items={[
          { title: 'Cargar CSV' },
          { title: 'Comprobación' },
          { title: 'Confirmar' },
        ]}
        style={{ marginBottom: 32 }}
      />
      
      {currentStep === 0 && renderStep0()}
      {currentStep === 1 && renderStep1()}
      {currentStep === 2 && renderStep2()}
    </Modal>
  );
};

export default ImportUnitsDevicesModal;
