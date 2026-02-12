import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Typography, Button, Input, Modal, message, Divider, Tooltip } from 'antd';
import {
  BoldOutlined, ItalicOutlined, UnderlineOutlined,
  LinkOutlined, PictureOutlined, CodeOutlined,
  AlignLeftOutlined, AlignCenterOutlined, AlignRightOutlined,
  OrderedListOutlined, UnorderedListOutlined, UndoOutlined, RedoOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';

const { Text } = Typography;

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

const defaultNewContent = `<p>¡Bienvenido a ${varSpan('companyName')}!</p><p>Hola ${varSpan('firstName')},</p><br/><p>¡Nos complace tenerte a bordo! Tu cuenta ha sido creada exitosamente y estás listo para comenzar.</p><br/><p><strong>¿Qué sigue?</strong></p><p>Explora tu panel de control<br/>Completa la configuración de tu perfil<br/>Revisa nuestra guía de inicio<br/>Si tienes alguna pregunta, no dudes en contactar a nuestro equipo de soporte.</p><br/><p>Saludos cordiales,<br/>El equipo de ${varSpan('companyName')}</p>`;

const FieldLabel: React.FC<{ label: string; required?: boolean }> = ({ label, required }) => (
  <Text strong style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#344054' }}>
    {label} {required && <span style={{ color: '#ff4d4f' }}>*</span>}
  </Text>
);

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
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 1060,
          background: '#fff', border: '1px solid #E4E7EC', borderRadius: 8,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)', marginTop: 4, maxHeight: 240, overflow: 'auto',
        }}>
          <div style={{ padding: '6px 12px', borderBottom: '1px solid #f0f0f0' }}>
            <Text style={{ fontSize: 12, color: '#8c8c8c' }}>Variables disponibles</Text>
          </div>
          {filtered.map((v, idx) => (
            <div
              key={v.key}
              onClick={() => insertVar(v)}
              onMouseEnter={() => setHighlightIdx(idx)}
              style={{
                display: 'flex', flexDirection: 'column', gap: 2,
                padding: '7px 12px', cursor: 'pointer', fontSize: 14,
                background: highlightIdx === idx ? '#f0f5ff' : 'transparent',
                transition: 'background 0.15s',
              }}
              data-testid={`subject-var-${v.key}`}
            >
              <span style={{ color: '#1D2939', fontWeight: 500 }}>{v.label}</span>
              <span style={{ color: '#8c8c8c', fontSize: 12, fontFamily: 'monospace' }}>{`{{${v.key}}}`}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface TemplateEditorModalProps {
  open: boolean;
  onClose: () => void;
  editId?: string | null;
  duplicateId?: string | null;
}

const TemplateEditorModal: React.FC<TemplateEditorModalProps> = ({ open, onClose, editId, duplicateId }) => {
  const isEditing = !!editId;
  const { currentUser } = useAuth();
  const { templates, fetchTemplates, createTemplate, updateTemplate } = useNotificationsStore();

  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [bodyContent, setBodyContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const editorRef = useRef<HTMLDivElement>(null);
  const [showVarDropdown, setShowVarDropdown] = useState(false);
  const [varDropdownPos, setVarDropdownPos] = useState({ top: 0, left: 0 });
  const [hashFilter, setHashFilter] = useState('');
  const [dropdownIndex, setDropdownIndex] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const isFormValid = useMemo(() =>
    name.trim() !== '' && subject.trim() !== '',
    [name, subject]
  );

  useEffect(() => {
    if (!open) return;
    setName('');
    setSubject('');
    setBodyContent('');
    setLoading(false);
    setErrors({});
    setTouched({});
    setShowVarDropdown(false);
    setHashFilter('');
    setDropdownIndex(0);
    setHistory([]);
    setHistoryIndex(-1);
    fetchTemplates();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const newErrors: Record<string, string> = {};
    if (touched.name && !name.trim()) newErrors.name = 'El nombre de la plantilla es requerido';
    if (touched.subject && !subject.trim()) newErrors.subject = 'El asunto es requerido';
    setErrors(newErrors);
  }, [name, subject, touched, open]);

  useEffect(() => {
    if (!open) return;
    const sourceId = isEditing ? editId : duplicateId;
    if (sourceId && templates.length > 0) {
      const t = templates.find((t: any) => t.id === sourceId);
      if (t) {
        setName(isEditing ? t.name : `${t.name} (copia)`);
        setSubject(t.subjectTemplate || t.subject || '');
        const body = convertOldVarSpans(t.bodyTemplate || t.body || '');
        setBodyContent(body);
        setTimeout(() => {
          if (editorRef.current) editorRef.current.innerHTML = body;
        }, 50);
        setHistory([body]);
        setHistoryIndex(0);
      }
    } else if (!sourceId && !isEditing) {
      setBodyContent(defaultNewContent);
      setTimeout(() => {
        if (editorRef.current) editorRef.current.innerHTML = defaultNewContent;
      }, 50);
      setHistory([defaultNewContent]);
      setHistoryIndex(0);
    }
  }, [templates, editId, duplicateId, open]);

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
      if (e.key === 'ArrowDown') { e.preventDefault(); setDropdownIndex(prev => Math.min(prev + 1, vars.length - 1)); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); setDropdownIndex(prev => Math.max(prev - 1, 0)); return; }
      if ((e.key === 'Enter' || e.key === 'Tab') && vars.length > 0) { e.preventDefault(); insertVariable(vars[dropdownIndex]?.key || vars[0].key); return; }
      if (e.key === 'Escape' || e.key === ' ') { setShowVarDropdown(false); setHashFilter(''); return; }
      if (e.key === 'Backspace') {
        if (hashFilter.length > 0) { setHashFilter(prev => prev.slice(0, -1)); } else { setShowVarDropdown(false); }
        return;
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) { setHashFilter(prev => prev + e.key); setDropdownIndex(0); }
      return;
    }
    if (e.key === '#') {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setVarDropdownPos({ top: rect.bottom + 4, left: rect.left });
        setShowVarDropdown(true);
        setHashFilter('');
        setDropdownIndex(0);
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

  const handleSave = async () => {
    setTouched({ name: true, subject: true });
    if (!name.trim() || !subject.trim()) { message.error('Completa los campos requeridos'); return; }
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
        fromName: 'Equipo Numaris',
        fromEmail: 'noreply@numaris.com',
        recipients: [],
        updatedBy: currentUser?.name || 'usuario@numaris.com',
        ...(!isEditing ? { createdBy: currentUser?.name || 'usuario@numaris.com' } : {}),
      };
      if (isEditing) {
        await updateTemplate(editId!, payload);
        message.success('Plantilla actualizada');
      } else {
        await createTemplate(payload);
        message.success('Plantilla guardada');
      }
      onClose();
      fetchTemplates();
    } catch {
      message.error('Error al guardar la plantilla');
    } finally {
      setLoading(false);
    }
  };

  const ToolbarBtn: React.FC<{ icon: React.ReactNode; onClick: () => void; title: string; disabled?: boolean; testId: string }> = ({ icon, onClick, title, disabled, testId }) => (
    <Tooltip title={title}>
      <Button type="text" size="small" icon={icon} onClick={onClick} disabled={disabled} style={{ minWidth: 30, padding: '4px 6px', color: disabled ? '#d9d9d9' : '#344054' }} data-testid={testId} />
    </Tooltip>
  );

  return (
    <Modal
      title={<span style={{ fontWeight: 600, fontSize: 16 }}>{isEditing ? 'Editar plantilla' : 'Crear plantilla'}</span>}
      open={open}
      onCancel={onClose}
      width={720}
      maskClosable={false}
      destroyOnClose
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={onClose} data-testid="button-cancel">Cancelar</Button>
          <Button type="primary" onClick={handleSave} loading={loading} disabled={!isFormValid} style={!isFormValid ? { opacity: 0.5 } : {}} data-testid="button-save">Guardar</Button>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingTop: 8 }}>
        <div>
          <FieldLabel label="Nombre de la plantilla" required />
          <Input
            value={name}
            onChange={e => { setName(e.target.value); setTouched(p => ({ ...p, name: true })); }}
            placeholder="Nombre de la plantilla"
            status={errors.name ? 'error' : undefined}
            data-testid="input-name"
          />
          {errors.name && <Text style={{ color: '#ff4d4f', fontSize: 12, display: 'block', marginTop: 4 }}>{errors.name}</Text>}
        </div>

        <div>
          <FieldLabel label="Asunto" required />
          <SubjectInputWithVars
            value={subject}
            onChange={val => { setSubject(val); setTouched(p => ({ ...p, subject: true })); }}
            error={errors.subject}
          />
          <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
            <InfoCircleOutlined style={{ fontSize: 12, color: '#8c8c8c' }} />
            Escribe # para ver las variables disponibles para tu asunto.
          </Text>
          {errors.subject && <Text style={{ color: '#ff4d4f', fontSize: 12, display: 'block', marginTop: 4 }}>{errors.subject}</Text>}
        </div>

        <div>
          <FieldLabel label="Mensaje" />
          <div style={{
            border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden',
          }}>
            <div style={{ padding: '8px 12px', borderBottom: '1px solid #E4E7EC', display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center', background: '#fafafa' }}>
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

            <div style={{ position: 'relative' }}>
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={syncBody}
                onKeyDown={handleEditorKeyDown}
                onPaste={handlePaste}
                onClick={() => setShowVarDropdown(false)}
                style={{ padding: 16, minHeight: 220, outline: 'none', fontSize: 14, lineHeight: 1.6, color: '#344054', whiteSpace: 'pre-wrap' }}
                data-testid="editor-content"
                data-placeholder="Comienza a escribir tu plantilla de email aquí... Escribe # para ver variables disponibles."
              />
            </div>

            <div style={{ padding: '10px 16px', borderTop: '1px solid #E4E7EC', background: '#fafafa' }}>
              <span style={{ fontSize: 12, color: '#8c8c8c', display: 'flex', alignItems: 'center', gap: 6 }}>
                <InfoCircleOutlined style={{ fontSize: 12, color: '#8c8c8c' }} />
                Escribe # para ver las variables disponibles para tu asunto.
              </span>
            </div>
          </div>
        </div>
      </div>

      {showVarDropdown && (() => {
        const dropdownVars = templateVariables.filter(v =>
          !hashFilter || v.key.toLowerCase().includes(hashFilter.toLowerCase()) || v.label.toLowerCase().includes(hashFilter.toLowerCase())
        );
        return (
          <div style={{
            position: 'fixed', top: varDropdownPos.top, left: varDropdownPos.left,
            background: '#fff', border: '1px solid #E4E7EC', borderRadius: 8,
            boxShadow: '0 4px 16px rgba(0,0,0,0.12)', width: 260, maxHeight: 260, overflow: 'auto', zIndex: 1060,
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
                  padding: '8px 12px', cursor: 'pointer', fontSize: 14,
                  display: 'flex', flexDirection: 'column', gap: 2,
                  background: i === dropdownIndex ? '#f3e8ff' : 'transparent',
                }} className="sidebar-item-hover" data-testid={`var-option-${v.key}`}>
                  <span style={{ color: '#7c3aed', fontWeight: 500 }}>{v.label}</span>
                  <span style={{ color: '#8c8c8c', fontSize: 12 }}>{`{{${v.key}}}`}</span>
                </div>
              ))
            )}
          </div>
        );
      })()}
    </Modal>
  );
};

export default TemplateEditorModal;
