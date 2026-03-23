import React, { useState } from 'react';
import { Typography, Button, Select, Input, Space, message } from 'antd';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSupportSessionsStore, TicketPriority } from '../../lib/supportSessionsStore';

const { Text } = Typography;
const { TextArea } = Input;

const CATEGORIES = [
  { value: 'Incidencia', label: 'Incidencia' },
  { value: 'Configuración', label: 'Configuración' },
  { value: 'Datos', label: 'Datos' },
  { value: 'Reportes', label: 'Reportes' },
  { value: 'Otro', label: 'Otro' },
];

const PRIORITIES = [
  { value: 'low', label: 'Baja' },
  { value: 'medium', label: 'Media' },
  { value: 'high', label: 'Alta' },
  { value: 'critical', label: 'Crítica' },
];

const NewTicket: React.FC = () => {
  const navigate = useNavigate();
  const { addSession } = useSupportSessionsStore();

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<string>('');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [description, setDescription] = useState('');

  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const handleCreate = () => {
    const newErrors: Record<string, boolean> = {};
    if (!subject.trim()) newErrors.subject = true;
    if (!category) newErrors.category = true;
    if (!description.trim()) newErrors.description = true;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const sessionId = addSession({
      subject: subject.trim(),
      status: 'open',
      priority,
      category,
      description: description.trim(),
      profileId: 'user-1',
      profileName: 'Carlos Mendoza',
      accessRules: { allowed: [], restricted: [] },
      createdBy: 'Carlos Mendoza',
    });

    message.success('Ticket creado exitosamente');
    navigate(`/usuarios/soporte/${sessionId}`);
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ 
        padding: '16px 24px', 
        background: '#fff',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button
            type="text"
            onClick={() => navigate('/usuarios/soporte')}
            style={{ padding: '4px 8px', display: 'flex', alignItems: 'center' }}
            data-testid="button-back"
          >
            <ArrowLeft size={18} color="#595959" />
          </Button>
          <div>
            <Text style={{ fontSize: 18, fontWeight: 600, color: '#1a1a1a', display: 'block' }}>
              Nuevo ticket de soporte
            </Text>
            <Text style={{ fontSize: 14, color: '#595959' }}>
              Abre un ticket para comunicarte con soporte y dar seguimiento al caso.
            </Text>
          </div>
        </div>
        <Space size={16}>
          <Button onClick={() => navigate(-1)} data-testid="button-cancel">Cancelar</Button>
          <Button
            type="primary"
            onClick={handleCreate}
            style={{ background: '#2f54eb', borderColor: '#2f54eb' }}
            data-testid="button-create-ticket"
          >
            Crear ticket
          </Button>
        </Space>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <div style={{
            background: '#fff',
            border: '1px solid #f0f0f0',
            borderRadius: 10,
            padding: '24px',
          }}>
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', marginBottom: 6, display: 'block' }}>
                <span style={{ color: '#ff4d4f' }}>* </span>Asunto
              </label>
              <Input
                placeholder="Ej: Problema con reporte de combustible"
                value={subject}
                onChange={(e) => { setSubject(e.target.value); setErrors(prev => ({ ...prev, subject: false })); }}
                maxLength={120}
                status={errors.subject ? 'error' : undefined}
                style={{ fontSize: 14 }}
                data-testid="input-subject"
              />
              {errors.subject && <Text style={{ color: '#ff4d4f', fontSize: 14 }}>Este campo es obligatorio</Text>}
            </div>

            <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', marginBottom: 6, display: 'block' }}>
                  <span style={{ color: '#ff4d4f' }}>* </span>Categoría
                </label>
                <Select
                  style={{ width: '100%' }}
                  placeholder="Seleccionar categoría..."
                  value={category || undefined}
                  onChange={(val) => { setCategory(val); setErrors(prev => ({ ...prev, category: false })); }}
                  options={CATEGORIES}
                  status={errors.category ? 'error' : undefined}
                  data-testid="select-category"
                />
                {errors.category && <Text style={{ color: '#ff4d4f', fontSize: 14 }}>Este campo es obligatorio</Text>}
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', marginBottom: 6, display: 'block' }}>
                  Prioridad
                </label>
                <Select
                  style={{ width: '100%' }}
                  value={priority}
                  onChange={setPriority}
                  options={PRIORITIES}
                  data-testid="select-priority"
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', marginBottom: 6, display: 'block' }}>
                <span style={{ color: '#ff4d4f' }}>* </span>Descripción
              </label>
              <TextArea
                placeholder="Describe el problema o solicitud de soporte..."
                value={description}
                onChange={(e) => { setDescription(e.target.value); setErrors(prev => ({ ...prev, description: false })); }}
                autoSize={{ minRows: 4, maxRows: 8 }}
                maxLength={500}
                status={errors.description ? 'error' : undefined}
                style={{ fontSize: 14 }}
                data-testid="input-description"
              />
              <div style={{ textAlign: 'right', marginTop: 4 }}>
                <Text style={{ fontSize: 14, color: '#8c8c8c' }}>{description.length} / 500</Text>
              </div>
              {errors.description && <Text style={{ color: '#ff4d4f', fontSize: 14 }}>Este campo es obligatorio</Text>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewTicket;
