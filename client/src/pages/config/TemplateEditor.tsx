import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Typography, Button, Input, Modal, message, Divider, Tag, Tooltip } from 'antd';
import {
  ArrowLeftOutlined, EyeOutlined, SaveOutlined,
  BoldOutlined, ItalicOutlined, UnderlineOutlined,
  LinkOutlined, PictureOutlined, CodeOutlined,
  AlignLeftOutlined, AlignCenterOutlined, AlignRightOutlined,
  OrderedListOutlined, UnorderedListOutlined, UndoOutlined, RedoOutlined,
  SearchOutlined, MailOutlined, CalendarOutlined, PlusOutlined,
  WarningOutlined
} from '@ant-design/icons';
import {
  Heading, Type, MousePointerClick, Image, Minus, Share2, GripVertical,
  AlertTriangle, Wrench, Calendar, Users, Package, Megaphone, ChevronDown, ChevronRight
} from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';
import { useUsersStore } from '../../lib/usersStore';

const { Title, Text } = Typography;

const templateVariables = [
  { key: 'companyName', label: 'Nombre de la compañía' },
  { key: 'firstName', label: 'Nombre' },
  { key: 'lastName', label: 'Apellido' },
  { key: 'event.url', label: 'URL del evento' },
  { key: 'event.url_web', label: 'URL pública del evento' },
  { key: 'location.url_gmaps', label: 'URL de ubicación en Google Maps' },
  { key: 'event.time_local', label: 'Hora local del evento' },
  { key: 'unit.name', label: 'Nombre de la unidad' },
  { key: 'unidad', label: 'ID de Unidad' },
  { key: 'evento', label: 'Nombre del evento' },
  { key: 'ubicacion', label: 'Ubicación' },
  { key: 'hora', label: 'Hora' },
  { key: 'fecha', label: 'Fecha' },
  { key: 'velocidad', label: 'Velocidad' },
  { key: 'conductor', label: 'Conductor' },
];

const varSpan = (key: string) => {
  const v = templateVariables.find(tv => tv.key === key);
  const label = v ? v.label : key;
  return `<span style="background:#f3e8ff;color:#7c3aed;padding:2px 6px;border-radius:4px;font-weight:500;" contenteditable="false" data-var="${key}" title="{{${key}}}">${label}</span>`;
};

const convertOldVarSpans = (html: string) => {
  return html.replace(/<span[^>]*contenteditable="false"[^>]*>\{\{(\w[\w.]*)\}\}<\/span>/g, (match, key) => {
    if (match.includes('data-var=')) return match;
    return varSpan(key);
  });
};

const draggableComponents = [
  { key: 'header', label: 'Encabezado', icon: <Heading size={16} />, html: '<h2 style="margin:0 0 8px;font-size:20px;color:#1D2939;">Encabezado Principal</h2>' },
  { key: 'text', label: 'Bloque de Texto', icon: <Type size={16} />, html: `<p style="margin:8px 0;color:#344054;">Hola ${varSpan('firstName')}, te informamos que la ${varSpan('unidad')} ha registrado un ${varSpan('evento')} el ${varSpan('fecha')} a las ${varSpan('hora')} en ${varSpan('ubicacion')}. La velocidad registrada fue de ${varSpan('velocidad')}.</p>` },
  { key: 'button', label: 'Botón (CTA)', icon: <MousePointerClick size={16} />, html: '<a href="#" style="display:inline-block;background:#1867FF;color:#fff;padding:10px 24px;border-radius:6px;text-decoration:none;font-weight:500;margin:8px 0;">Texto del Botón</a>' },
  { key: 'image', label: 'Imagen', icon: <Image size={16} />, html: '<div style="border:2px dashed #d9d9d9;border-radius:8px;padding:24px;text-align:center;margin:8px 0;color:#8c8c8c;">📷 Haz clic para cargar una imagen</div>' },
  { key: 'separator', label: 'Separador', icon: <Minus size={16} />, html: '<hr style="border:none;border-top:1px solid #e4e7ec;margin:16px 0;" />' },
  { key: 'social', label: 'Enlaces Sociales', icon: <Share2 size={16} />, html: '<div style="text-align:center;padding:12px 0;"><a href="#" style="margin:0 8px;color:#667085;text-decoration:none;">Facebook</a> <a href="#" style="margin:0 8px;color:#667085;text-decoration:none;">Twitter</a> <a href="#" style="margin:0 8px;color:#667085;text-decoration:none;">LinkedIn</a> <a href="#" style="margin:0 8px;color:#667085;text-decoration:none;">Instagram</a></div>' },
];

const previewSampleData: Record<string, string> = {
  companyName: 'Numaris Logistics', firstName: 'Juan', lastName: 'Pérez',
  'event.url': 'https://app.numaris.com/event/123', 'event.url_web': 'https://app.numaris.com/event/123',
  'location.url_gmaps': 'https://maps.google.com/?q=-34.603,-58.381', 'event.time_local': '14:30',
  'unit.name': 'Unidad ABC-123', unidad: 'Unidad ABC-123', evento: 'Exceso de velocidad',
  ubicacion: 'Av. Corrientes 1234, Buenos Aires', hora: '14:30', fecha: '15/01/2025',
  velocidad: '85 km/h', conductor: 'Carlos Martínez',
};

const defaultNewContent = `<p>¡Bienvenido a ${varSpan('companyName')}!</p><p>Hola ${varSpan('firstName')},</p><br/><p>¡Nos complace tenerte a bordo! Tu cuenta ha sido creada exitosamente y estás listo para comenzar.</p><br/><p><strong>¿Qué sigue?</strong></p><p>Explora tu panel de control<br/>Completa la configuración de tu perfil<br/>Revisa nuestra guía de inicio<br/>Si tienes alguna pregunta, no dudes en contactar a nuestro equipo de soporte.</p><br/><p>Saludos cordiales,<br/>El equipo de ${varSpan('companyName')}</p>`;

interface PredefinedTemplate {
  name: string;
  subject: string;
  description: string;
  body: string;
}

const predefinedTemplates: { category: string; icon: React.ReactNode; templates: PredefinedTemplate[] }[] = [
  {
    category: 'Alertas Operativas',
    icon: <AlertTriangle size={14} />,
    templates: [
      {
        name: 'Exceso de velocidad',
        subject: '[ALERTA] Exceso de velocidad - {{unidad}}',
        description: 'Alerta con datos de unidad, velocidad, ubicación',
        body: `<p>Estimado supervisor,</p><p>Se ha detectado un exceso de velocidad en el vehículo ${varSpan('unidad')}.</p><p>Detalles del evento:</p><ul><li>Vehículo: ${varSpan('unidad')}</li><li>Velocidad registrada: ${varSpan('velocidad')}</li><li>Ubicación: ${varSpan('ubicacion')}</li><li>Fecha y hora: ${varSpan('fecha')} ${varSpan('hora')}</li><li>Conductor: ${varSpan('conductor')}</li></ul><p>Por favor, tome las medidas necesarias.</p><p>Saludos cordiales,<br/>Sistema de Monitoreo ${varSpan('companyName')}</p>`,
      },
      {
        name: 'Entrada/Salida de zona',
        subject: '[GEOCERCA] {{evento}} - {{unidad}}',
        description: 'Notificación de geocerca con ubicación y hora',
        body: `<p>Se ha detectado un evento de geocerca:</p><ul><li>Unidad: ${varSpan('unidad')}</li><li>Evento: ${varSpan('evento')}</li><li>Ubicación: ${varSpan('ubicacion')}</li><li>Hora: ${varSpan('hora')}</li></ul>`,
      },
      {
        name: 'Desconexión de unidad',
        subject: '[ALERTA] Pérdida de señal - {{unidad}}',
        description: 'Alerta de pérdida de señal GPS',
        body: `<p>Se ha perdido la señal GPS de la unidad ${varSpan('unidad')}.</p><p>Última ubicación conocida: ${varSpan('ubicacion')}</p><p>Hora de desconexión: ${varSpan('hora')}</p>`,
      },
    ],
  },
  {
    category: 'Eventos de Mantenimiento',
    icon: <Wrench size={14} />,
    templates: [
      {
        name: 'Próximo servicio',
        subject: '[MANTENIMIENTO] Servicio programado - {{unidad}}',
        description: 'Recordatorio de mantenimiento programado',
        body: `<p>Recordatorio: La unidad ${varSpan('unidad')} tiene un servicio de mantenimiento programado.</p><p>Por favor, coordine con el taller para su atención.</p>`,
      },
      {
        name: 'Alerta de kilometraje',
        subject: '[MANTENIMIENTO] Kilometraje alcanzado - {{unidad}}',
        description: 'Aviso de umbral de kilometraje alcanzado',
        body: `<p>La unidad ${varSpan('unidad')} ha alcanzado el umbral de kilometraje configurado.</p>`,
      },
    ],
  },
  {
    category: 'Reportes Programados',
    icon: <Calendar size={14} />,
    templates: [
      {
        name: 'Resumen diario',
        subject: 'Resumen diario de flota - {{fecha}}',
        description: 'Reporte con métricas del día',
        body: `<h2>Resumen Diario de Flota</h2><p>Fecha: ${varSpan('fecha')}</p><p>A continuación se presentan las métricas del día para su revisión.</p>`,
      },
      {
        name: 'Reporte semanal',
        subject: 'Reporte semanal de flota',
        description: 'Análisis con gráficas de la semana',
        body: `<h2>Reporte Semanal</h2><p>Estimado ${varSpan('firstName')},</p><p>Adjuntamos el reporte semanal de operaciones de flota.</p>`,
      },
    ],
  },
  {
    category: 'Comunicación Interna',
    icon: <Users size={14} />,
    templates: [
      {
        name: 'Actualización de políticas',
        subject: 'Actualización de políticas - {{companyName}}',
        description: 'Comunicado de cambios internos',
        body: `<p>Estimado equipo,</p><p>Les comunicamos las siguientes actualizaciones en nuestras políticas internas. Por favor, revisen los cambios y completen la capacitación correspondiente.</p><p>Saludos,<br/>${varSpan('companyName')}</p>`,
      },
      {
        name: 'Reconocimientos',
        subject: 'Reconocimiento por buen desempeño',
        description: 'Reconocimiento por buen desempeño con métricas',
        body: `<p>Estimado ${varSpan('firstName')},</p><p>Nos complace reconocer tu excelente desempeño. ¡Felicitaciones!</p>`,
      },
    ],
  },
  {
    category: 'Relación con Cliente Final',
    icon: <Package size={14} />,
    templates: [
      {
        name: 'Confirmación de entrega',
        subject: 'Confirmación de entrega - {{unidad}}',
        description: 'Email al cliente con detalles de entrega',
        body: `<p>Estimado cliente,</p><p>Confirmamos que su envío ha sido entregado exitosamente.</p><p>Detalles:</p><ul><li>Unidad: ${varSpan('unidad')}</li><li>Ubicación: ${varSpan('ubicacion')}</li><li>Fecha: ${varSpan('fecha')}</li></ul>`,
      },
      {
        name: 'Incidente en ruta',
        subject: 'Actualización de envío - Retraso detectado',
        description: 'Notificación de retraso con seguimiento en tiempo real',
        body: '<p>Estimado cliente,</p><p>Le informamos que se ha detectado un retraso en su envío. Estamos trabajando para resolverlo lo antes posible.</p>',
      },
    ],
  },
  {
    category: 'Marketing y Branding',
    icon: <Megaphone size={14} />,
    templates: [
      {
        name: 'Newsletter de flota',
        subject: 'Boletín semanal - {{companyName}}',
        description: 'Boletín semanal con métricas y logros',
        body: `<h2>Boletín Semanal</h2><p>Estimado ${varSpan('firstName')},</p><p>Aquí están las novedades de esta semana en ${varSpan('companyName')}.</p>`,
      },
      {
        name: 'Boletín de seguridad vial',
        subject: 'Tips de seguridad vial - {{companyName}}',
        description: 'Tips y estadísticas de seguridad',
        body: '<h2>Seguridad Vial</h2><p>Consejos y estadísticas de seguridad para nuestro equipo de conductores.</p>',
      },
    ],
  },
];

const FieldLabel: React.FC<{ label: string; required?: boolean }> = ({ label, required }) => (
  <Text strong style={{ display: 'block', marginBottom: 6, fontSize: 13, color: '#344054' }}>
    {label} {required && <span style={{ color: '#ff4d4f' }}>*</span>}
  </Text>
);

const RecipientsSelector: React.FC<{
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  error?: string;
  testId?: string;
}> = ({ value, onChange, placeholder, error, testId }) => {
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const users = useUsersStore(s => s.users);

  const suggestions = useMemo(() => {
    if (!input.trim()) return [];
    const q = input.toLowerCase();
    return users
      .filter(u => u.email && !value.includes(u.email) && (u.email.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)))
      .slice(0, 8);
  }, [input, users, value]);

  const addEmail = (email?: string) => {
    const trimmed = (email || input).trim();
    if (trimmed && !value.includes(trimmed)) {
      if (email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        onChange([...value, trimmed]);
        setInput('');
        setShowSuggestions(false);
        setHighlightIdx(-1);
      }
    }
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setShowSuggestions(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      <style>{`.recipient-input-placeholder::placeholder { color: #bfbfbf; font-style: italic; font-size: 13px; }`}</style>
      <div
        style={{
          display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4,
          border: `1px solid ${error ? '#ff4d4f' : '#d9d9d9'}`, borderRadius: 6,
          padding: '4px 8px', minHeight: 36, cursor: 'text', background: '#fff',
          transition: 'border-color 0.2s',
        }}
        onClick={() => {
          const inp = document.querySelector(`[data-testid="${testId || 'input-recipient'}"]`) as HTMLInputElement;
          inp?.focus();
        }}
      >
        {value.map((email, i) => (
          <Tag key={i} closable onClose={() => onChange(value.filter((_, idx) => idx !== i))} style={{ borderRadius: 4, margin: 0 }}>
            {email}
          </Tag>
        ))}
        <input
          placeholder={value.length === 0 ? (placeholder || 'email@ejemplo.com') : ''}
          value={input}
          onChange={e => { setInput(e.target.value); setShowSuggestions(true); setHighlightIdx(-1); }}
          onFocus={() => { if (input.trim()) setShowSuggestions(true); }}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (highlightIdx >= 0 && highlightIdx < suggestions.length) {
                addEmail(suggestions[highlightIdx].email);
              } else {
                addEmail();
              }
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              setHighlightIdx(prev => Math.min(prev + 1, suggestions.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setHighlightIdx(prev => Math.max(prev - 1, 0));
            } else if (e.key === 'Escape') {
              setShowSuggestions(false);
            }
          }}
          data-testid={testId || 'input-recipient'}
          className="recipient-input-placeholder"
          style={{ flex: 1, minWidth: 120, border: 'none', outline: 'none', fontSize: 14, padding: '2px 0', background: 'transparent' }}
        />
      </div>
      {showSuggestions && suggestions.length > 0 && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50,
          background: '#fff', border: '1px solid #E4E7EC', borderRadius: 8,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)', marginTop: 4, maxHeight: 220, overflow: 'auto',
        }}>
          {suggestions.map((user, idx) => (
            <div
              key={user.id || idx}
              onClick={() => addEmail(user.email)}
              onMouseEnter={() => setHighlightIdx(idx)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 12px', cursor: 'pointer', fontSize: 13,
                background: highlightIdx === idx ? '#f0f5ff' : 'transparent',
                transition: 'background 0.15s',
              }}
              data-testid={`suggestion-${user.email}`}
            >
              <div style={{
                width: 28, height: 28, borderRadius: '50%', background: '#e6f0ff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 600, color: '#1677ff', flexShrink: 0,
              }}>
                {user.name?.substring(0, 2).toUpperCase() || '??'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 500, color: '#1D2939', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
                <div style={{ color: '#667085', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
              </div>
            </div>
          ))}
        </div>
      )}
      {error && <Text style={{ color: '#ff4d4f', fontSize: 12, display: 'block', marginTop: 4 }}>{error}</Text>}
    </div>
  );
};

const subjectVarSpan = (key: string) => {
  const label = templateVariables.find(v => v.key === key)?.label || key;
  return `<span style="background:#f3e8ff;color:#7c3aed;padding:1px 6px;border-radius:4px;font-weight:500;font-size:13px;white-space:nowrap;" contenteditable="false" data-var="${key}" title="{{${key}}}">${label}</span>`;
};

const subjectValueToHtml = (val: string) => {
  return val.replace(/\{\{(\w+)\}\}/g, (_, key) => subjectVarSpan(key));
};

const subjectHtmlToValue = (el: HTMLElement) => {
  let result = '';
  el.childNodes.forEach(node => {
    if (node.nodeType === Node.TEXT_NODE) {
      result += node.textContent || '';
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const span = node as HTMLElement;
      const varKey = span.getAttribute('data-var');
      if (varKey) {
        result += `{{${varKey}}}`;
      } else {
        result += span.textContent || '';
      }
    }
  });
  return result;
};

const SubjectInputWithVars: React.FC<{
  value: string;
  onChange: (v: string) => void;
  error?: string;
}> = ({ value, onChange, error }) => {
  const [showVars, setShowVars] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const [varSearch, setVarSearch] = useState('');
  const editRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const lastValueRef = useRef(value);
  const [isEmpty, setIsEmpty] = useState(!value);

  const filtered = useMemo(() => {
    if (!varSearch) return templateVariables;
    const q = varSearch.toLowerCase();
    return templateVariables.filter(v => v.label.toLowerCase().includes(q) || v.key.toLowerCase().includes(q));
  }, [varSearch]);

  useEffect(() => {
    if (editRef.current && value !== lastValueRef.current) {
      const sel = window.getSelection();
      const hadFocus = document.activeElement === editRef.current;
      editRef.current.innerHTML = subjectValueToHtml(value);
      lastValueRef.current = value;
      setIsEmpty(!value);
      if (hadFocus && sel) {
        const range = document.createRange();
        range.selectNodeContents(editRef.current);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  }, [value]);

  useEffect(() => {
    if (editRef.current && !editRef.current.innerHTML) {
      editRef.current.innerHTML = subjectValueToHtml(value);
      lastValueRef.current = value;
    }
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) { setShowVars(false); setVarSearch(''); }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const getTextBeforeCursor = (): string => {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !editRef.current) return '';
    const range = sel.getRangeAt(0).cloneRange();
    range.setStart(editRef.current, 0);
    const fragment = range.cloneContents();
    const div = document.createElement('div');
    div.appendChild(fragment);
    return div.textContent || '';
  };

  const removeHashAndSearch = () => {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !editRef.current) return;
    const range = sel.getRangeAt(0);
    const textNode = range.startContainer;
    if (textNode.nodeType === Node.TEXT_NODE) {
      const text = textNode.textContent || '';
      const cursorPos = range.startOffset;
      const beforeCursor = text.substring(0, cursorPos);
      const hashIdx = beforeCursor.lastIndexOf('#');
      if (hashIdx >= 0) {
        textNode.textContent = text.substring(0, hashIdx) + text.substring(cursorPos);
        const newRange = document.createRange();
        newRange.setStart(textNode, hashIdx);
        newRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(newRange);
      }
    }
  };

  const insertVar = (v: typeof templateVariables[0]) => {
    if (!editRef.current) return;
    editRef.current.focus();
    removeHashAndSearch();
    document.execCommand('insertHTML', false, `${subjectVarSpan(v.key)}\u00A0`);
    const newVal = subjectHtmlToValue(editRef.current);
    lastValueRef.current = newVal;
    onChange(newVal);
    setShowVars(false);
    setVarSearch('');
    setHighlightIdx(-1);
    setIsEmpty(false);
  };

  const handleInput = () => {
    if (!editRef.current) return;
    const newVal = subjectHtmlToValue(editRef.current);
    lastValueRef.current = newVal;
    onChange(newVal);
    setIsEmpty(!editRef.current.textContent?.trim());

    const textBefore = getTextBeforeCursor();
    const hashIdx = textBefore.lastIndexOf('#');
    if (hashIdx >= 0 && !textBefore.substring(hashIdx).includes(' ')) {
      setVarSearch(textBefore.substring(hashIdx + 1));
      setShowVars(true);
      setHighlightIdx(-1);
    } else {
      setShowVars(false);
      setVarSearch('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); return; }
    if (!showVars) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlightIdx(prev => Math.min(prev + 1, filtered.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlightIdx(prev => Math.max(prev - 1, 0)); }
    else if ((e.key === 'Enter' || e.key === 'Tab') && highlightIdx >= 0 && highlightIdx < filtered.length) {
      e.preventDefault(); insertVar(filtered[highlightIdx]);
    } else if (e.key === 'Escape') { setShowVars(false); setVarSearch(''); }
  };

  const plainLen = value.replace(/\{\{\w+\}\}/g, m => m).length;

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      <div style={{
        display: 'flex', alignItems: 'center',
        border: `1px solid ${error ? '#ff4d4f' : '#d9d9d9'}`, borderRadius: 6,
        padding: '4px 11px', minHeight: 32, background: '#fff',
        transition: 'border-color 0.2s',
      }}>
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          {isEmpty && (
            <div style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', color: '#bfbfbf', fontSize: 14, pointerEvents: 'none' }}>
              Ingresa el asunto del email
            </div>
          )}
          <div
            ref={editRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsEmpty(!editRef.current?.textContent?.trim())}
            onBlur={() => setIsEmpty(!editRef.current?.textContent?.trim())}
            data-testid="input-subject"
            style={{
              outline: 'none', fontSize: 14, lineHeight: '24px', whiteSpace: 'nowrap',
              overflowX: 'auto', overflowY: 'hidden', minHeight: 24,
            }}
          />
        </div>
        <span style={{ color: '#8c8c8c', fontSize: 12, whiteSpace: 'nowrap', marginLeft: 8, flexShrink: 0 }}>{plainLen}/60</span>
      </div>
      {showVars && filtered.length > 0 && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50,
          background: '#fff', border: '1px solid #E4E7EC', borderRadius: 8,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)', marginTop: 4, maxHeight: 240, overflow: 'auto',
        }}>
          <div style={{ padding: '6px 12px', borderBottom: '1px solid #f0f0f0' }}>
            <Text style={{ fontSize: 11, color: '#8c8c8c' }}>Variables disponibles</Text>
          </div>
          {filtered.map((v, idx) => (
            <div
              key={v.key}
              onClick={() => insertVar(v)}
              onMouseEnter={() => setHighlightIdx(idx)}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '7px 12px', cursor: 'pointer', fontSize: 13,
                background: highlightIdx === idx ? '#f0f5ff' : 'transparent',
                transition: 'background 0.15s',
              }}
              data-testid={`subject-var-${v.key}`}
            >
              <span style={{ color: '#1D2939' }}>{v.label}</span>
              <span style={{ color: '#8c8c8c', fontSize: 11, fontFamily: 'monospace' }}>{`{{${v.key}}}`}</span>
            </div>
          ))}
        </div>
      )}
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
  const [fromName, setFromName] = useState('Equipo Numaris');
  const [fromEmails, setFromEmails] = useState<string[]>(['noreply@numaris.com']);
  const [recipients, setRecipients] = useState<string[]>([]);
  const [bodyContent, setBodyContent] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [varSearch, setVarSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [componentsExpanded, setComponentsExpanded] = useState(true);
  const [varsExpanded, setVarsExpanded] = useState(true);
  const [isDragOver, setIsDragOver] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  const editorRef = useRef<HTMLDivElement>(null);
  const [showVarDropdown, setShowVarDropdown] = useState(false);
  const [varDropdownPos, setVarDropdownPos] = useState({ top: 0, left: 0 });
  const [hashFilter, setHashFilter] = useState('');
  const [dropdownIndex, setDropdownIndex] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const isFormValid = useMemo(() =>
    name.trim() !== '' && subject.trim() !== '' && fromEmails.length > 0 && !Object.values(errors).some(e => e),
    [name, subject, fromEmails, errors]
  );

  useEffect(() => { fetchTemplates(); }, []);

  useEffect(() => {
    const newErrors: Record<string, string> = {};
    if (touched.name && !name.trim()) newErrors.name = 'El nombre de la plantilla es requerido';
    if (touched.subject && !subject.trim()) newErrors.subject = 'El asunto es requerido';
    if (touched.fromEmails && fromEmails.length === 0) newErrors.fromEmails = 'Se requiere al menos un email válido del remitente';
    if (touched.recipients && recipients.length > 0) {
      const invalid = recipients.some(e => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
      if (invalid) newErrors.recipients = 'Algunos emails de destinatarios no son válidos';
    }
    setErrors(newErrors);
  }, [name, subject, fromEmails, recipients, touched]);

  useEffect(() => {
    const sourceId = isEditing ? id : duplicateId;
    if (sourceId && templates.length > 0) {
      const t = templates.find((t: any) => t.id === sourceId);
      if (t) {
        setName(isEditing ? t.name : `${t.name} (copia)`);
        setSubject(t.subjectTemplate || t.subject || '');
        setFromName(t.fromName || 'Equipo Numaris');
        const fe = t.fromEmail ? [t.fromEmail] : ['noreply@numaris.com'];
        setFromEmails(fe);
        setRecipients(Array.isArray((t as any).recipients) ? (t as any).recipients : []);
        const body = convertOldVarSpans(t.bodyTemplate || t.body || '');
        setBodyContent(body);
        if (editorRef.current) editorRef.current.innerHTML = body;
        setHistory([body]);
        setHistoryIndex(0);
      }
    } else if (!sourceId && !isEditing) {
      setBodyContent(defaultNewContent);
      if (editorRef.current) editorRef.current.innerHTML = defaultNewContent;
      setHistory([defaultNewContent]);
      setHistoryIndex(0);
    }
  }, [templates, id, duplicateId]);

  const pushHistory = (html: string) => {
    setHistory(prev => {
      const newHist = prev.slice(0, historyIndex + 1);
      newHist.push(html);
      if (newHist.length > 50) newHist.shift();
      return newHist;
    });
    setHistoryIndex(prev => Math.min(prev + 1, 49));
  };

  const execCommand = (cmd: string, value?: string) => {
    document.execCommand(cmd, false, value);
    editorRef.current?.focus();
    syncBody();
  };

  const syncBody = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      const serialized = html.replace(/<span[^>]*data-var="([^"]+)"[^>]*>[^<]*<\/span>/g, (_, key) => {
        return `<span style="background:#f3e8ff;color:#7c3aed;padding:2px 6px;border-radius:4px;font-weight:500;" contenteditable="false" data-var="${key}" title="{{${key}}}">${templateVariables.find(v => v.key === key)?.label || key}</span>`;
      });
      setBodyContent(serialized);
      pushHistory(serialized);
    }
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIdx = historyIndex - 1;
      setHistoryIndex(newIdx);
      const html = history[newIdx];
      setBodyContent(html);
      if (editorRef.current) editorRef.current.innerHTML = html;
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIdx = historyIndex + 1;
      setHistoryIndex(newIdx);
      const html = history[newIdx];
      setBodyContent(html);
      if (editorRef.current) editorRef.current.innerHTML = html;
    }
  };

  const insertVariable = (varKey: string) => {
    const v = templateVariables.find(tv => tv.key === varKey);
    const label = v ? v.label : varKey;
    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand('insertHTML', false, `${varSpan(varKey)}&nbsp;`);
      syncBody();
      message.success({ content: `Variable agregada: ${label}`, duration: 1.5 });
    }
    setShowVarDropdown(false);
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent) => {
    if (showVarDropdown) {
      const vars = templateVariables.filter(v =>
        !hashFilter || v.key.toLowerCase().includes(hashFilter.toLowerCase()) || v.label.toLowerCase().includes(hashFilter.toLowerCase())
      );
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setDropdownIndex(prev => Math.min(prev + 1, vars.length - 1));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setDropdownIndex(prev => Math.max(prev - 1, 0));
        return;
      }
      if ((e.key === 'Enter' || e.key === 'Tab') && vars.length > 0) {
        e.preventDefault();
        insertVariable(vars[dropdownIndex]?.key || vars[0].key);
        return;
      }
      if (e.key === 'Escape' || e.key === ' ') {
        setShowVarDropdown(false);
        setHashFilter('');
        return;
      }
      if (e.key === 'Backspace') {
        if (hashFilter.length > 0) {
          setHashFilter(prev => prev.slice(0, -1));
        } else {
          setShowVarDropdown(false);
        }
        return;
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
        setHashFilter(prev => prev + e.key);
        setDropdownIndex(0);
      }
      return;
    }
    if (e.key === '#') {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        const editorRect = editorRef.current?.getBoundingClientRect();
        if (editorRect) {
          setVarDropdownPos({ top: rect.bottom - editorRect.top + 4, left: rect.left - editorRect.left });
          setShowVarDropdown(true);
          setHashFilter('');
          setDropdownIndex(0);
        }
      }
      e.preventDefault();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
    syncBody();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const html = e.dataTransfer.getData('text/html') || e.dataTransfer.getData('text/plain');
    if (html && editorRef.current) {
      const range = document.caretRangeFromPoint?.(e.clientX, e.clientY);
      if (range) {
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      document.execCommand('insertHTML', false, html);
      syncBody();
      message.success({ content: 'Componente agregado', duration: 1.5 });
    }
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragOver(true); };
  const handleDragLeave = () => setIsDragOver(false);

  const handleDragStart = (e: React.DragEvent, html: string) => {
    e.dataTransfer.setData('text/html', html);
    e.dataTransfer.setData('text/plain', html);
  };

  const validateForm = (): boolean => {
    setTouched({ name: true, subject: true, fromEmails: true, recipients: true });
    const hasErrors = !name.trim() || !subject.trim() || fromEmails.length === 0 ||
      (recipients.length > 0 && recipients.some(e => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)));
    return !hasErrors;
  };

  const handleSave = async () => {
    if (!validateForm()) { message.error('Error de Validación'); return; }
    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        channel: 'email',
        appliesTo: 'sistema',
        subject: subject.trim(),
        subjectTemplate: subject.trim(),
        body: bodyContent,
        bodyTemplate: bodyContent,
        fromName: fromName.trim(),
        fromEmail: fromEmails[0] || '',
        recipients,
        updatedBy: currentUser?.name || 'usuario@numaris.com',
        ...(!isEditing ? { createdBy: currentUser?.name || 'usuario@numaris.com' } : {}),
      };
      if (isEditing) {
        await updateTemplate(id!, payload);
        message.success('Plantilla Actualizada');
      } else {
        await createTemplate(payload);
        message.success('Plantilla Guardada');
      }
      navigate('/usuarios/plantillas-notificacion');
    } catch {
      message.error('Error al guardar la plantilla');
    } finally {
      setLoading(false);
    }
  };

  const renderPreviewHtml = (html: string) => {
    if (!html) return '';
    let result = html;
    result = result.replace(/<span[^>]*?data-var="([^"]+)"[^>]*?>[^<]*?<\/span>/gi, (_, key) => {
      const value = previewSampleData[key] || `{{${key}}}`;
      return `<span style="background:#f3e8ff;color:#7c3aed;padding:2px 6px;border-radius:4px;font-weight:500;">${value}</span>`;
    });
    result = result.replace(/<span[^>]*?title="\{\{([^"]+)\}\}"[^>]*?>[^<]*?<\/span>/gi, (_, key) => {
      const value = previewSampleData[key] || `{{${key}}}`;
      return `<span style="background:#f3e8ff;color:#7c3aed;padding:2px 6px;border-radius:4px;font-weight:500;">${value}</span>`;
    });
    for (const [key, value] of Object.entries(previewSampleData)) {
      result = result.replace(new RegExp(`\\{\\{${key.replace('.', '\\.')}\\}\\}`, 'g'), `<span style="background:#f3e8ff;color:#7c3aed;padding:2px 6px;border-radius:4px;font-weight:500;">${value}</span>`);
    }
    result = result.replace(/contenteditable="false"/gi, '');
    return result;
  };

  const renderPreviewText = (text: string) => {
    if (!text) return '';
    let result = text;
    for (const [key, value] of Object.entries(previewSampleData)) {
      result = result.replace(new RegExp(`\\{\\{${key.replace('.', '\\.')}\\}\\}`, 'g'), value);
    }
    return result;
  };

  const loadPredefinedTemplate = (tpl: PredefinedTemplate) => {
    setName(tpl.name);
    setSubject(tpl.subject);
    setBodyContent(tpl.body);
    if (editorRef.current) editorRef.current.innerHTML = tpl.body;
    pushHistory(tpl.body);
    message.success({ content: `Plantilla "${tpl.name}" cargada`, duration: 2 });
  };

  const filteredVars = templateVariables.filter(v =>
    !varSearch || v.key.toLowerCase().includes(varSearch.toLowerCase()) || v.label.toLowerCase().includes(varSearch.toLowerCase())
  );

  const ToolbarBtn: React.FC<{ icon: React.ReactNode; onClick: () => void; title: string; disabled?: boolean; testId: string }> = ({ icon, onClick, title, disabled, testId }) => (
    <Tooltip title={title}>
      <Button type="text" size="small" icon={icon} onClick={onClick} disabled={disabled} style={{ minWidth: 30, padding: '4px 6px', color: disabled ? '#d9d9d9' : '#344054' }} data-testid={testId} />
    </Tooltip>
  );

  const CollapsibleSection: React.FC<{ title: string; icon?: React.ReactNode; expanded: boolean; onToggle: () => void; children: React.ReactNode }> = ({ title, icon, expanded, onToggle, children }) => (
    <div style={{ marginBottom: 8 }}>
      <div onClick={onToggle} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', padding: '8px 0', userSelect: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {icon && <span style={{ color: '#667085', display: 'flex' }}>{icon}</span>}
          <Text strong style={{ fontSize: 13, color: '#1D2939' }}>{title}</Text>
        </div>
        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </div>
      {expanded && children}
    </div>
  );

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#fff' }}>
      {/* Header */}
      <div style={{ background: '#fff', padding: '10px 24px', borderBottom: '1px solid #E4E7EC', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Title level={5} style={{ margin: 0, fontWeight: 600 }}>{isEditing ? 'Editar Plantilla' : 'Crear Plantilla'}</Title>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button onClick={() => navigate('/usuarios/plantillas-notificacion')} style={{ borderColor: '#d9d9d9' }} data-testid="button-cancel">Cancelar</Button>
          <Button type="primary" onClick={handleSave} loading={loading} disabled={!isFormValid} style={!isFormValid ? { opacity: 0.5, cursor: 'not-allowed' } : {}} data-testid="button-save">Guardar</Button>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left Panel - Configuration */}
        <div style={{ width: '30%', minWidth: 280, maxWidth: 420, borderRight: '1px solid #E4E7EC', overflow: 'auto', flexShrink: 0 }}>
          <div style={{ padding: 20 }}>
            <Text strong style={{ fontSize: 15, display: 'block', marginBottom: 16, color: '#1D2939' }}>Información General</Text>
            <div style={{ marginBottom: 16 }}>
              <FieldLabel label="Nombre de la Plantilla" required />
              <Input
                value={name}
                onChange={e => { setName(e.target.value); setTouched(p => ({ ...p, name: true })); }}
                placeholder="Ingresa el nombre de la plantilla"
                status={errors.name ? 'error' : undefined}
                data-testid="input-name"
              />
              {errors.name && <Text style={{ color: '#ff4d4f', fontSize: 12, display: 'block', marginTop: 4 }}>{errors.name}</Text>}
            </div>

            <div style={{ marginBottom: 16 }}>
              <FieldLabel label="Asunto del Email" required />
              <SubjectInputWithVars
                value={subject}
                onChange={val => { setSubject(val); setTouched(p => ({ ...p, subject: true })); }}
                error={errors.subject}
              />
              <Text style={{ color: '#8c8c8c', fontSize: 11, display: 'block', marginTop: 4 }}>
                Escribe # para ver las variables disponibles para tu asunto.
              </Text>
              {errors.subject && <Text style={{ color: '#ff4d4f', fontSize: 12, display: 'block', marginTop: 4 }}>{errors.subject}</Text>}
            </div>

            <Divider style={{ margin: '12px -20px 20px', width: 'calc(100% + 40px)' }} />

            <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 16, color: '#1D2939' }}>Información del Remitente</Text>

            <div style={{ marginBottom: 16 }}>
              <FieldLabel label="Nombre del Remitente" />
              <Input value={fromName} onChange={e => setFromName(e.target.value)} placeholder="Nombre de tu empresa" data-testid="input-from-name" />
            </div>

            <div style={{ marginBottom: 16 }}>
              <FieldLabel label="Remitente" required />
              <RecipientsSelector
                value={fromEmails}
                onChange={v => { setFromEmails(v); setTouched(p => ({ ...p, fromEmails: true })); }}
                placeholder="Agregar emails del remitente"
                error={errors.fromEmails}
                testId="input-from-emails"
              />
              <Text style={{ color: '#8c8c8c', fontSize: 11, display: 'block', marginTop: 6 }}>
                Comienza a escribir y selecciona de la lista, o presiona Enter para agregar un correo nuevo (.com o .mx).
              </Text>
            </div>

            <Divider style={{ margin: '12px -20px 20px', width: 'calc(100% + 40px)' }} />

            <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 16, color: '#1D2939' }}>Información del Destinatario</Text>

            <div style={{ marginBottom: 16 }}>
              <FieldLabel label="Destinatarios" />
              <RecipientsSelector
                value={recipients}
                onChange={v => { setRecipients(v); setTouched(p => ({ ...p, recipients: true })); }}
                placeholder="Agregar emails de destinatarios"
                error={errors.recipients}
                testId="input-recipients"
              />
              <Text style={{ color: '#8c8c8c', fontSize: 11, display: 'block', marginTop: 6 }}>
                Comienza a escribir y selecciona de la lista, o presiona Enter para agregar un correo nuevo (.com o .mx).
                <br />Opcional. Si no se indica, se usará la configuración del sistema.
              </Text>
            </div>
          </div>
        </div>

        {/* Center Panel - Editor */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
          {/* Toolbar */}
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #E4E7EC', display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center', justifyContent: 'center', background: '#fff' }}>
            <ToolbarBtn icon={<BoldOutlined />} onClick={() => execCommand('bold')} title="Negrita" testId="btn-bold" />
            <ToolbarBtn icon={<ItalicOutlined />} onClick={() => execCommand('italic')} title="Cursiva" testId="btn-italic" />
            <ToolbarBtn icon={<UnderlineOutlined />} onClick={() => execCommand('underline')} title="Subrayado" testId="btn-underline" />
            <ToolbarBtn icon={<LinkOutlined />} onClick={() => { const url = prompt('URL:'); if (url) execCommand('createLink', url); }} title="Enlace" testId="btn-link" />
            <ToolbarBtn icon={<PictureOutlined />} onClick={() => { const url = prompt('URL de imagen:'); if (url) execCommand('insertImage', url); }} title="Imagen" testId="btn-image" />
            <ToolbarBtn icon={<CodeOutlined />} onClick={() => execCommand('formatBlock', 'pre')} title="Código" testId="btn-code" />
            <Divider type="vertical" style={{ margin: '0 4px', height: 18 }} />
            <ToolbarBtn icon={<AlignLeftOutlined />} onClick={() => execCommand('justifyLeft')} title="Alinear Izquierda" testId="btn-align-left" />
            <ToolbarBtn icon={<AlignCenterOutlined />} onClick={() => execCommand('justifyCenter')} title="Alinear Centro" testId="btn-align-center" />
            <ToolbarBtn icon={<AlignRightOutlined />} onClick={() => execCommand('justifyRight')} title="Alinear Derecha" testId="btn-align-right" />
            <Divider type="vertical" style={{ margin: '0 4px', height: 18 }} />
            <ToolbarBtn icon={<UnorderedListOutlined />} onClick={() => execCommand('insertUnorderedList')} title="Lista con viñetas" testId="btn-ul" />
            <ToolbarBtn icon={<OrderedListOutlined />} onClick={() => execCommand('insertOrderedList')} title="Lista numerada" testId="btn-ol" />
            <Divider type="vertical" style={{ margin: '0 4px', height: 18 }} />
            <ToolbarBtn icon={<UndoOutlined />} onClick={handleUndo} title="Deshacer" disabled={historyIndex <= 0} testId="btn-undo" />
            <ToolbarBtn icon={<RedoOutlined />} onClick={handleRedo} title="Rehacer" disabled={historyIndex >= history.length - 1} testId="btn-redo" />
          </div>

          {/* Editor area */}
          <div style={{ flex: 1, overflow: 'auto', padding: 24, background: '#f9fafb', position: 'relative' }}>
            <div style={{
              maxWidth: 680, margin: '0 auto', background: '#fff',
              border: isDragOver ? '2px solid #1867FF' : '1px solid #E4E7EC',
              borderRadius: 8, minHeight: 400,
              transition: 'border-color 0.2s',
              ...(isDragOver ? { backgroundColor: '#f0f7ff' } : {}),
            }}>
              {/* Email Header */}
              <div style={{ padding: '16px 24px', borderBottom: '1px solid #E4E7EC', display: 'flex', gap: 10, alignItems: 'center' }}>
                <div style={{ width: 32, height: 32, borderRadius: 6, background: '#e6f0ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1867FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 600, fontSize: 14, color: '#1D2939' }}>{fromName || 'Remitente'}</span>
                    <span style={{ fontSize: 13, color: '#667085', marginLeft: 'auto' }}>Fecha de envío</span>
                  </div>
                  {subject ? (
                    <div style={{ fontSize: 14, fontWeight: 500, color: '#1D2939', marginTop: 2 }} dangerouslySetInnerHTML={{ __html: subjectValueToHtml(subject) }} />
                  ) : (
                    <div style={{ fontSize: 14, fontWeight: 500, color: '#98A2B3', fontStyle: 'italic', marginTop: 2 }}>Sin asunto</div>
                  )}
                </div>
              </div>

              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={syncBody}
                onKeyDown={handleEditorKeyDown}
                onPaste={handlePaste}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => setShowVarDropdown(false)}
                style={{ padding: 24, minHeight: 350, outline: 'none', fontSize: 14, lineHeight: 1.6, color: '#344054', whiteSpace: 'pre-wrap' }}
                data-testid="editor-content"
                data-placeholder="Comienza a escribir tu plantilla de email aquí... ¡También puedes arrastrar componentes y variables desde el panel derecho! Escribe # para ver variables disponibles."
              />

              {/* Email Footer */}
              <div style={{ padding: '12px 24px', borderTop: '1px solid #E4E7EC', background: '#F9FAFB', borderRadius: '0 0 8px 8px' }}>
                <span style={{ fontSize: 12, color: '#98A2B3' }}>De: {fromEmails[0] || 'noreply@numaris.com'}</span>
              </div>
            </div>

            {showVarDropdown && (() => {
              const dropdownVars = templateVariables.filter(v =>
                !hashFilter || v.key.toLowerCase().includes(hashFilter.toLowerCase()) || v.label.toLowerCase().includes(hashFilter.toLowerCase())
              );
              return (
                <div style={{
                  position: 'absolute', top: varDropdownPos.top + 24, left: varDropdownPos.left + 24,
                  background: '#fff', border: '1px solid #E4E7EC', borderRadius: 8,
                  boxShadow: '0 4px 16px rgba(0,0,0,0.12)', width: 260, maxHeight: 260, overflow: 'auto', zIndex: 10,
                }} data-testid="dropdown-variables">
                  {hashFilter && (
                    <div style={{ padding: '6px 12px', borderBottom: '1px solid #f0f0f0', fontSize: 12, color: '#8c8c8c' }}>
                      Filtrando: <strong style={{ color: '#344054' }}>#{hashFilter}</strong>
                    </div>
                  )}
                  {dropdownVars.length === 0 ? (
                    <div style={{ padding: '12px', textAlign: 'center', color: '#8c8c8c', fontSize: 12 }}>No se encontraron variables</div>
                  ) : (
                    dropdownVars.map((v, i) => (
                      <div key={v.key} onClick={() => insertVariable(v.key)} style={{
                        padding: '8px 12px', cursor: 'pointer', fontSize: 13,
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        background: i === dropdownIndex ? '#f3e8ff' : 'transparent',
                      }} className="sidebar-item-hover" data-testid={`var-option-${v.key}`}>
                        <span style={{ color: '#7c3aed', fontWeight: 500 }}>{v.label}</span>
                        <span style={{ color: '#8c8c8c', fontSize: 11 }}>{`{{${v.key}}}`}</span>
                      </div>
                    ))
                  )}
                </div>
              );
            })()}
          </div>
        </div>

        {/* Right Panel - Components, Variables & Predefined Templates */}
        <div style={{ width: '20%', minWidth: 240, maxWidth: 320, borderLeft: '1px solid #E4E7EC', overflow: 'auto', padding: 16, flexShrink: 0 }}>
          <CollapsibleSection title="Componentes" expanded={componentsExpanded} onToggle={() => setComponentsExpanded(!componentsExpanded)}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {draggableComponents.map(comp => (
                <div
                  key={comp.key}
                  draggable
                  onDragStart={(e) => { handleDragStart(e, comp.html); (e.currentTarget as HTMLElement).style.opacity = '0.5'; (e.currentTarget as HTMLElement).style.transform = 'scale(0.95)'; }}
                  onDragEnd={(e) => { (e.currentTarget as HTMLElement).style.opacity = '1'; (e.currentTarget as HTMLElement).style.transform = 'scale(1)'; }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 12px', border: '1px solid #E4E7EC', borderRadius: 8,
                    cursor: 'grab', background: '#fff', fontSize: 13, color: '#344054',
                    transition: 'all 0.2s',
                  }}
                  data-testid={`drag-component-${comp.key}`}
                >
                  <GripVertical size={14} style={{ color: '#bfbfbf', flexShrink: 0 }} />
                  <span style={{ color: '#667085' }}>{comp.icon}</span>
                  {comp.label}
                </div>
              ))}
            </div>
          </CollapsibleSection>

          <Divider style={{ margin: '4px -16px', width: 'calc(100% + 32px)' }} />

          <CollapsibleSection title="Variables Disponibles" expanded={varsExpanded} onToggle={() => setVarsExpanded(!varsExpanded)}>
            <Input
              size="middle"
              placeholder="Buscar variable..."
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
              value={varSearch}
              onChange={e => setVarSearch(e.target.value)}
              style={{ marginBottom: 8 }}
              data-testid="input-var-search"
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {filteredVars.map(v => (
                <Tooltip key={v.key} title={`{{${v.key}}}`}>
                  <Tag
                    draggable
                    onDragStart={(e) => handleDragStart(e, `${varSpan(v.key)}&nbsp;`)}
                    onClick={() => insertVariable(v.key)}
                    style={{
                      background: '#f3e8ff', color: '#7c3aed', border: '1px solid #d3adf7',
                      borderRadius: 4, fontSize: 12, cursor: 'grab', padding: '2px 8px',
                    }}
                    data-testid={`drag-var-${v.key}`}
                  >
                    <GripVertical size={10} style={{ marginRight: 4, verticalAlign: 'middle', display: 'inline' }} />
                    {v.label}
                  </Tag>
                </Tooltip>
              ))}
            </div>
          </CollapsibleSection>

        </div>
      </div>

      {/* Preview Modal */}
      <Modal
        title={<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><EyeOutlined style={{ color: '#1867FF' }} /> Vista Previa del Email</div>}
        open={previewOpen}
        onCancel={() => setPreviewOpen(false)}
        footer={<Button onClick={() => setPreviewOpen(false)} data-testid="button-close-preview">Cancelar</Button>}
        width={680}
        maskClosable
        data-testid="modal-preview"
      >
        <Text style={{ color: '#667085', fontSize: 13, display: 'block', marginBottom: 16 }}>
          Previsualiza cómo se verá tu plantilla para los destinatarios. Las variables se muestran con datos de ejemplo.
        </Text>
        <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 24 }}>
          <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #e4e7ec', overflow: 'hidden' }}>
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <MailOutlined style={{ color: '#1867FF' }} />
                <Text strong style={{ color: '#1D2939' }}>{fromName || 'Numaris/NEXT'}</Text>
                <Text style={{ color: '#8c8c8c', fontSize: 12 }}>15 de enero de 2025</Text>
              </div>
              <div style={{ marginTop: 8 }}>
                <Text strong style={{ fontSize: 15 }}>{renderPreviewText(subject) || 'Sin asunto'}</Text>
              </div>
            </div>
            <div
              style={{ padding: 24, fontSize: 14, lineHeight: 1.8, color: '#344054' }}
              dangerouslySetInnerHTML={{ __html: renderPreviewHtml(bodyContent) }}
            />
            <div style={{ padding: '12px 24px', borderTop: '1px solid #f0f0f0', background: '#fafafa' }}>
              <Text style={{ color: '#8c8c8c', fontSize: 11 }}>De: {fromEmails.join(', ') || 'noreply@numaris.com'}</Text>
              {recipients.length > 0 && <Text style={{ color: '#8c8c8c', fontSize: 11, display: 'block' }}>Para: {recipients.join(', ')}</Text>}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TemplateEditor;
