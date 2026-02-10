import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Typography, Button, Input, Modal, message, Divider, Tag, Select, Alert } from 'antd';
import {
  ArrowLeftOutlined, EyeOutlined, SaveOutlined,
  BoldOutlined, ItalicOutlined, UnderlineOutlined,
  LinkOutlined, PictureOutlined, CodeOutlined,
  AlignLeftOutlined, AlignCenterOutlined, AlignRightOutlined,
  OrderedListOutlined, UnorderedListOutlined, UndoOutlined, RedoOutlined,
  PlusOutlined, CloseOutlined, SearchOutlined, MailOutlined,
  UserOutlined, CalendarOutlined
} from '@ant-design/icons';
import {
  Heading, Type, MousePointerClick, Image, Minus, Share2, GripVertical
} from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';

const { Title, Text } = Typography;
const { TextArea } = Input;

const templateVariables = [
  { key: 'companyName', label: 'Nombre de empresa' },
  { key: 'firstName', label: 'Nombre' },
  { key: 'lastName', label: 'Apellido' },
  { key: 'event_message', label: 'Mensaje del evento' },
  { key: 'unit_name', label: 'Nombre de unidad' },
  { key: 'unit_id', label: 'ID de unidad' },
  { key: 'device_name', label: 'Nombre del dispositivo' },
  { key: 'device_id', label: 'ID del dispositivo' },
  { key: 'zone_name', label: 'Nombre de zona' },
  { key: 'zone_id', label: 'ID de zona' },
  { key: 'rule_name', label: 'Nombre de regla' },
  { key: 'severity', label: 'Severidad' },
  { key: 'timestamp', label: 'Fecha y hora' },
  { key: 'context_url', label: 'URL del evento' },
  { key: 'speed', label: 'Velocidad' },
  { key: 'conductor', label: 'Conductor' },
  { key: 'evento', label: 'Evento' },
  { key: 'ubicacion', label: 'Ubicación' },
  { key: 'hora', label: 'Hora' },
  { key: 'fecha', label: 'Fecha' },
  { key: 'velocidad', label: 'Velocidad (alt)' },
];

const draggableComponents = [
  { key: 'header', label: 'Encabezado', icon: <Heading size={16} />, html: '<h2>Encabezado</h2>' },
  { key: 'text', label: 'Bloque de Texto', icon: <Type size={16} />, html: '<p>Texto del bloque aquí...</p>' },
  { key: 'button', label: 'Botón (CTA)', icon: <MousePointerClick size={16} />, html: '<a href="#" style="display:inline-block;background:#1867FF;color:#fff;padding:10px 24px;border-radius:4px;text-decoration:none;font-weight:500;">Acción</a>' },
  { key: 'image', label: 'Imagen', icon: <Image size={16} />, html: '<img src="https://via.placeholder.com/600x200" alt="Imagen" style="max-width:100%;border-radius:8px;" />' },
  { key: 'separator', label: 'Separador', icon: <Minus size={16} />, html: '<hr style="border:none;border-top:1px solid #e4e7ec;margin:16px 0;" />' },
  { key: 'social', label: 'Enlaces Sociales', icon: <Share2 size={16} />, html: '<div style="text-align:center;padding:12px 0;"><a href="#" style="margin:0 8px;color:#667085;">Facebook</a> <a href="#" style="margin:0 8px;color:#667085;">Twitter</a> <a href="#" style="margin:0 8px;color:#667085;">LinkedIn</a></div>' },
];

const previewSampleData: Record<string, string> = {
  companyName: 'Numaris/NEXT', firstName: 'Juan', lastName: 'Pérez',
  event_message: 'Se ha detectado un exceso de velocidad en la unidad TRK-001.',
  unit_name: 'TRK-001', unit_id: 'U-001', device_name: 'GPS Tracker Pro', device_id: 'D-042',
  zone_name: 'Base Central CDMX', zone_id: 'Z-007', rule_name: 'Exceso de velocidad',
  severity: 'Alta', timestamp: new Date().toLocaleString('es-MX'),
  context_url: 'https://app.numaris.io/evento/123', speed: '135 km/h',
  conductor: 'Roberto Hernández', evento: 'Exceso de velocidad',
  ubicacion: 'Av. Insurgentes, CDMX', hora: '14:32', fecha: new Date().toLocaleDateString('es-MX'),
  velocidad: '135 km/h',
};

const categoryOptions = [
  { value: 'alertas_operativas', label: 'Alertas Operativas' },
  { value: 'mantenimiento', label: 'Eventos de Mantenimiento' },
  { value: 'reportes', label: 'Reportes Programados' },
  { value: 'comunicacion_interna', label: 'Comunicación Interna' },
  { value: 'marketing', label: 'Marketing y Branding' },
  { value: 'cliente', label: 'Relación con Cliente' },
];

const FieldLabel: React.FC<{ label: string; required?: boolean }> = ({ label, required }) => (
  <Text strong style={{ display: 'block', marginBottom: 6, fontSize: 13, color: '#344054' }}>
    {label} {required && <span style={{ color: '#ff4d4f' }}>*</span>}
  </Text>
);

const RecipientInput: React.FC<{ value: string[]; onChange: (v: string[]) => void }> = ({ value, onChange }) => {
  const [input, setInput] = useState('');
  const addEmail = () => {
    const trimmed = input.trim();
    if (trimmed && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
      setInput('');
    }
  };
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: value.length > 0 ? 8 : 0 }}>
        {value.map((email, i) => (
          <Tag key={i} closable onClose={() => onChange(value.filter((_, idx) => idx !== i))} style={{ borderRadius: 4 }} data-testid={`tag-recipient-${i}`}>
            {email}
          </Tag>
        ))}
      </div>
      <Input
        placeholder="email@ejemplo.com"
        value={input}
        onChange={e => setInput(e.target.value)}
        onPressEnter={addEmail}
        suffix={<Button type="text" size="small" icon={<PlusOutlined />} onClick={addEmail} data-testid="button-add-recipient" />}
        data-testid="input-recipient"
      />
    </div>
  );
};

const TemplateEditor: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const duplicateId = searchParams.get('duplicate');
  const isEditing = !!id;
  const { currentUser } = useAuth();
  const { templates, fetchTemplates, createTemplate, updateTemplate } = useNotificationsStore();

  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [fromName, setFromName] = useState('');
  const [fromEmail, setFromEmail] = useState('');
  const [recipients, setRecipients] = useState<string[]>([]);
  const [category, setCategory] = useState<string>('alertas_operativas');
  const [bodyContent, setBodyContent] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [varSearch, setVarSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const editorRef = useRef<HTMLDivElement>(null);
  const [showVarDropdown, setShowVarDropdown] = useState(false);
  const [varDropdownPos, setVarDropdownPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    fetchTemplates();
  }, []);

  useEffect(() => {
    const sourceId = isEditing ? id : duplicateId;
    if (sourceId && templates.length > 0) {
      const t = templates.find((t: any) => t.id === sourceId);
      if (t) {
        setName(isEditing ? t.name : `${t.name} (copia)`);
        setSubject(t.subjectTemplate || t.subject || '');
        setFromName(t.fromName || '');
        setFromEmail(t.fromEmail || '');
        setRecipients(Array.isArray((t as any).recipients) ? (t as any).recipients : []);
        setCategory((t as any).category || 'alertas_operativas');
        const body = t.bodyTemplate || t.body || '';
        setBodyContent(body);
        if (editorRef.current) editorRef.current.innerHTML = body;
      }
    }
  }, [templates, id, duplicateId]);

  const execCommand = (cmd: string, value?: string) => {
    document.execCommand(cmd, false, value);
    editorRef.current?.focus();
    syncBody();
  };

  const syncBody = () => {
    if (editorRef.current) setBodyContent(editorRef.current.innerHTML);
  };

  const insertVariable = (varKey: string) => {
    const tag = `{{${varKey}}}`;
    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand('insertHTML', false, `<span style="background:#f9f0ff;color:#722ed1;border:1px solid #d3adf7;border-radius:3px;padding:1px 6px;font-size:12px;" contenteditable="false">${tag}</span>&nbsp;`);
      syncBody();
    }
    setShowVarDropdown(false);
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === '#') {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        const editorRect = editorRef.current?.getBoundingClientRect();
        if (editorRect) {
          setVarDropdownPos({ top: rect.bottom - editorRect.top + 4, left: rect.left - editorRect.left });
          setShowVarDropdown(true);
        }
      }
      e.preventDefault();
    } else if (e.key === 'Escape') {
      setShowVarDropdown(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const html = e.dataTransfer.getData('text/html') || e.dataTransfer.getData('text/plain');
    if (html && editorRef.current) {
      editorRef.current.focus();
      document.execCommand('insertHTML', false, html);
      syncBody();
    }
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleDragStart = (e: React.DragEvent, html: string) => {
    e.dataTransfer.setData('text/html', html);
    e.dataTransfer.setData('text/plain', html);
  };

  const handleSave = async () => {
    if (!name.trim()) { message.error('El nombre es requerido'); return; }
    if (!subject.trim()) { message.error('El asunto es requerido'); return; }
    if (!fromEmail.trim()) { message.error('El email del remitente es requerido'); return; }

    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        channel: 'email',
        appliesTo: 'sistema',
        category,
        subject: subject.trim(),
        subjectTemplate: subject.trim(),
        body: bodyContent,
        bodyTemplate: bodyContent,
        fromName: fromName.trim(),
        fromEmail: fromEmail.trim(),
        recipients,
        updatedBy: currentUser?.name || '',
        ...(!isEditing ? { createdBy: currentUser?.name || '' } : {}),
      };

      if (isEditing) {
        await updateTemplate(id!, payload);
        message.success('Plantilla actualizada');
      } else {
        await createTemplate(payload);
        message.success('Plantilla guardada');
      }
      navigate('/usuarios/plantillas-notificacion');
    } catch {
      message.error('Error al guardar la plantilla');
    } finally {
      setLoading(false);
    }
  };

  const renderPreviewText = (text: string) => {
    if (!text) return '';
    let result = text;
    for (const [key, value] of Object.entries(previewSampleData)) {
      result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
    }
    return result;
  };

  const filteredVars = templateVariables.filter(v =>
    !varSearch || v.key.toLowerCase().includes(varSearch.toLowerCase()) || v.label.toLowerCase().includes(varSearch.toLowerCase())
  );

  const ToolbarButton: React.FC<{ icon: React.ReactNode; onClick: () => void; title: string; testId: string }> = ({ icon, onClick, title, testId }) => (
    <Button type="text" size="small" icon={icon} onClick={onClick} title={title} style={{ minWidth: 28, padding: '2px 4px' }} data-testid={testId} />
  );

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#fff' }}>
      <div style={{ background: '#fff', padding: '12px 24px', borderBottom: '1px solid #E4E7EC', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ArrowLeftOutlined style={{ fontSize: 14, cursor: 'pointer' }} onClick={() => navigate('/usuarios/plantillas-notificacion')} data-testid="button-back" />
          <Title level={5} style={{ margin: 0, fontWeight: 600 }}>{isEditing ? 'Editar Plantilla' : 'Crear Plantilla'}</Title>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button icon={<EyeOutlined />} onClick={() => setPreviewOpen(true)} data-testid="button-preview">Vista Previa</Button>
          <Button onClick={() => navigate('/usuarios/plantillas-notificacion')} data-testid="button-cancel">Cancelar</Button>
          <Button type="primary" icon={<SaveOutlined />} onClick={handleSave} loading={loading} data-testid="button-save">Guardar</Button>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left Panel - Configuration */}
        <div style={{ width: 300, borderRight: '1px solid #E4E7EC', overflow: 'auto', padding: 20, flexShrink: 0 }}>
          <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 16, color: '#1D2939' }}>Configuración</Text>

          <div style={{ marginBottom: 16 }}>
            <FieldLabel label="Nombre de la Plantilla" required />
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="Ej: Alerta de velocidad" data-testid="input-name" />
          </div>

          <div style={{ marginBottom: 16 }}>
            <FieldLabel label="Categoría" />
            <Select value={category} onChange={setCategory} style={{ width: '100%' }} options={categoryOptions} data-testid="select-category" />
          </div>

          <div style={{ marginBottom: 16 }}>
            <FieldLabel label="Asunto del Email" required />
            <Input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Asunto con {{variables}}" maxLength={60} data-testid="input-subject" />
            <Text style={{ color: '#8c8c8c', fontSize: 11, float: 'right' }}>{subject.length}/60</Text>
          </div>

          <Divider style={{ margin: '12px 0' }} />

          <div style={{ marginBottom: 16 }}>
            <FieldLabel label="Nombre del remitente" />
            <Input value={fromName} onChange={e => setFromName(e.target.value)} placeholder="Numaris Alertas" data-testid="input-from-name" />
          </div>

          <div style={{ marginBottom: 16 }}>
            <FieldLabel label="Email del remitente" required />
            <Input value={fromEmail} onChange={e => setFromEmail(e.target.value)} placeholder="alertas@numaris.io" data-testid="input-from-email" />
          </div>

          <Divider style={{ margin: '12px 0' }} />

          <div style={{ marginBottom: 16 }}>
            <FieldLabel label="Destinatarios" />
            <RecipientInput value={recipients} onChange={setRecipients} />
          </div>
        </div>

        {/* Center Panel - Editor */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '8px 16px', borderBottom: '1px solid #E4E7EC', display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', background: '#FAFAFA' }}>
            <ToolbarButton icon={<BoldOutlined />} onClick={() => execCommand('bold')} title="Negrita" testId="btn-bold" />
            <ToolbarButton icon={<ItalicOutlined />} onClick={() => execCommand('italic')} title="Cursiva" testId="btn-italic" />
            <ToolbarButton icon={<UnderlineOutlined />} onClick={() => execCommand('underline')} title="Subrayado" testId="btn-underline" />
            <Divider type="vertical" style={{ margin: '0 4px', height: 20 }} />
            <ToolbarButton icon={<LinkOutlined />} onClick={() => { const url = prompt('URL:'); if (url) execCommand('createLink', url); }} title="Enlace" testId="btn-link" />
            <ToolbarButton icon={<PictureOutlined />} onClick={() => { const url = prompt('URL de imagen:'); if (url) execCommand('insertImage', url); }} title="Imagen" testId="btn-image" />
            <ToolbarButton icon={<CodeOutlined />} onClick={() => execCommand('formatBlock', 'pre')} title="Código" testId="btn-code" />
            <Divider type="vertical" style={{ margin: '0 4px', height: 20 }} />
            <ToolbarButton icon={<AlignLeftOutlined />} onClick={() => execCommand('justifyLeft')} title="Izquierda" testId="btn-align-left" />
            <ToolbarButton icon={<AlignCenterOutlined />} onClick={() => execCommand('justifyCenter')} title="Centro" testId="btn-align-center" />
            <ToolbarButton icon={<AlignRightOutlined />} onClick={() => execCommand('justifyRight')} title="Derecha" testId="btn-align-right" />
            <Divider type="vertical" style={{ margin: '0 4px', height: 20 }} />
            <ToolbarButton icon={<UnorderedListOutlined />} onClick={() => execCommand('insertUnorderedList')} title="Lista" testId="btn-ul" />
            <ToolbarButton icon={<OrderedListOutlined />} onClick={() => execCommand('insertOrderedList')} title="Lista numerada" testId="btn-ol" />
            <Divider type="vertical" style={{ margin: '0 4px', height: 20 }} />
            <ToolbarButton icon={<UndoOutlined />} onClick={() => execCommand('undo')} title="Deshacer" testId="btn-undo" />
            <ToolbarButton icon={<RedoOutlined />} onClick={() => execCommand('redo')} title="Rehacer" testId="btn-redo" />
          </div>

          <div style={{ flex: 1, overflow: 'auto', padding: 24, background: '#f9fafb', position: 'relative' }}>
            <div style={{ maxWidth: 680, margin: '0 auto', background: '#fff', border: '1px solid #E4E7EC', borderRadius: 8, minHeight: 400 }}>
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={syncBody}
                onKeyDown={handleEditorKeyDown}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => setShowVarDropdown(false)}
                style={{ padding: 24, minHeight: 400, outline: 'none', fontSize: 14, lineHeight: 1.8, color: '#344054' }}
                data-testid="editor-content"
              />
            </div>

            {showVarDropdown && (
              <div style={{
                position: 'absolute',
                top: varDropdownPos.top + 24,
                left: varDropdownPos.left + 24,
                background: '#fff',
                border: '1px solid #E4E7EC',
                borderRadius: 8,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                width: 240,
                maxHeight: 240,
                overflow: 'auto',
                zIndex: 10,
              }}
              data-testid="dropdown-variables"
              >
                <div style={{ padding: 8, borderBottom: '1px solid #f0f0f0' }}>
                  <Input size="small" placeholder="Buscar variable..." prefix={<SearchOutlined />} onChange={e => setVarSearch(e.target.value)} data-testid="input-var-search-dropdown" />
                </div>
                {filteredVars.map(v => (
                  <div
                    key={v.key}
                    onClick={() => insertVariable(v.key)}
                    style={{ padding: '8px 12px', cursor: 'pointer', fontSize: 13, display: 'flex', justifyContent: 'space-between' }}
                    className="sidebar-item-hover"
                    data-testid={`var-option-${v.key}`}
                  >
                    <span style={{ color: '#722ed1' }}>{`{{${v.key}}}`}</span>
                    <span style={{ color: '#8c8c8c', fontSize: 11 }}>{v.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Components & Variables */}
        <div style={{ width: 260, borderLeft: '1px solid #E4E7EC', overflow: 'auto', padding: 16, flexShrink: 0 }}>
          <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 12, color: '#1D2939' }}>Componentes</Text>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 20 }}>
            {draggableComponents.map(comp => (
              <div
                key={comp.key}
                draggable
                onDragStart={(e) => handleDragStart(e, comp.html)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 12px', border: '1px solid #E4E7EC', borderRadius: 8,
                  cursor: 'grab', background: '#fff', fontSize: 13, color: '#344054',
                  transition: 'border-color 0.2s',
                }}
                data-testid={`drag-component-${comp.key}`}
              >
                <GripVertical size={14} style={{ color: '#bfbfbf', flexShrink: 0 }} />
                <span style={{ color: '#667085' }}>{comp.icon}</span>
                {comp.label}
              </div>
            ))}
          </div>

          <Divider style={{ margin: '8px 0 12px' }} />

          <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 8, color: '#1D2939' }}>Variables Disponibles</Text>
          <Input
            size="small"
            placeholder="Buscar variable..."
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            value={varSearch}
            onChange={e => setVarSearch(e.target.value)}
            style={{ marginBottom: 8 }}
            data-testid="input-var-search"
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {filteredVars.map(v => (
              <div
                key={v.key}
                draggable
                onDragStart={(e) => handleDragStart(e, `<span style="background:#f9f0ff;color:#722ed1;border:1px solid #d3adf7;border-radius:3px;padding:1px 6px;font-size:12px;" contenteditable="false">{{${v.key}}}</span>&nbsp;`)}
                onClick={() => insertVariable(v.key)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
                  padding: '6px 10px', border: '1px solid #E4E7EC', borderRadius: 6,
                  cursor: 'grab', background: '#fff', fontSize: 12,
                }}
                data-testid={`drag-var-${v.key}`}
              >
                <span style={{ color: '#722ed1', fontFamily: 'monospace' }}>{`{{${v.key}}}`}</span>
                <GripVertical size={12} style={{ color: '#d9d9d9', flexShrink: 0 }} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      <Modal
        title="Vista Previa"
        open={previewOpen}
        onCancel={() => setPreviewOpen(false)}
        footer={<Button onClick={() => setPreviewOpen(false)} data-testid="button-close-preview">Cerrar</Button>}
        width={640}
        data-testid="modal-preview"
      >
        <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 24 }}>
          <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #e4e7ec', overflow: 'hidden' }}>
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <MailOutlined style={{ color: '#667085' }} />
                <Text strong style={{ color: '#1D2939' }}>{fromName || 'Numaris/NEXT'}</Text>
                <Text style={{ color: '#8c8c8c' }}>&lt;{fromEmail || 'alertas@numaris.io'}&gt;</Text>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <CalendarOutlined style={{ color: '#8c8c8c' }} />
                <Text style={{ color: '#8c8c8c', fontSize: 12 }}>{new Date().toLocaleString('es-MX')}</Text>
              </div>
              <div style={{ marginTop: 8 }}>
                <Text strong style={{ fontSize: 15 }}>{renderPreviewText(subject) || 'Sin asunto'}</Text>
              </div>
            </div>
            <div
              style={{ padding: 24, fontSize: 14, lineHeight: 1.8, color: '#344054' }}
              dangerouslySetInnerHTML={{ __html: renderPreviewText(bodyContent) }}
            />
            <div style={{ padding: '12px 24px', borderTop: '1px solid #f0f0f0', background: '#fafafa' }}>
              <Text style={{ color: '#8c8c8c', fontSize: 11 }}>
                Este email fue enviado por {fromName || 'Numaris/NEXT'} ({fromEmail || 'alertas@numaris.io'})
              </Text>
            </div>
          </div>
        </div>
        <Alert type="info" showIcon style={{ marginTop: 16 }} message="Los valores mostrados son datos de ejemplo para previsualización." />
      </Modal>
    </div>
  );
};

export default TemplateEditor;
