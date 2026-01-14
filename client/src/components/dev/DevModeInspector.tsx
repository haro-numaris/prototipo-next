import React, { useState, useEffect, useRef } from 'react';
import { FloatButton, Modal, Tabs, Typography, Button, Descriptions, Tag, Space, message, Card, Alert, Input, Tooltip } from 'antd';
import { CopyOutlined, BugOutlined, CloseOutlined, PushpinOutlined, PushpinFilled, DeleteOutlined, ExpandAltOutlined, ShrinkOutlined, EyeOutlined, PlusOutlined } from '@ant-design/icons';

const { Text, Paragraph } = Typography;
const { TextArea } = Input;

interface InspectData {
  name: string | null;
  id: string | null;
  file: string | null;
  tagName: string;
  text: string;
  classes: string;
  styles: Record<string, string>;
  rect: DOMRect;
  boxModel: {
    margin: { top: number; right: number; bottom: number; left: number };
    padding: { top: number; right: number; bottom: number; left: number };
    border: { top: number; right: number; bottom: number; left: number };
    gap: string;
  };
  raw: any;
  nodeRefId: string;
}

interface DevNote {
  id: string;
  targetSelector?: string;
  nodeRefId?: string; // To try to re-attach to the specific element instance
  title?: string;
  text: string;
  timestamp: number;
  pinned: boolean;
  minimized: boolean;
  position?: { x: number; y: number }; // Relative to viewport if unpinned? Or just list them.
}

export const DevModeInspector: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [inspectData, setInspectData] = useState<InspectData | null>(null);
  
  // UI States
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [stylesModalOpen, setStylesModalOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [notes, setNotes] = useState<DevNote[]>([]);
  
  // Selection State
  const [hoveredRect, setHoveredRect] = useState<DOMRect | null>(null);
  const [hoveredEl, setHoveredEl] = useState<HTMLElement | null>(null);
  const [selectedEl, setSelectedEl] = useState<HTMLElement | null>(null); // Snapshot for modal

  // Note creation state
  const [newNoteText, setNewNoteText] = useState('');
  const [newNoteTitle, setNewNoteTitle] = useState('');

  // Styles to extract
  const RELEVANT_STYLES = [
    'color', 'backgroundColor', 'fontSize', 'fontWeight', 'lineHeight', 
    'padding', 'margin', 'border', 'borderRadius', 'boxShadow', 
    'width', 'height', 'display', 'alignItems', 'justifyContent', 'gap',
    'position', 'top', 'left', 'right', 'bottom', 'zIndex',
    'flexDirection', 'flexWrap'
  ];

  const generateDevId = () => `dev-${Math.random().toString(36).substr(2, 9)}`;

  const getElementInfo = (rawEl: HTMLElement): InspectData => {
    // 1. Resolve correct target
    let target = rawEl;
    
    // Ignore invalid targets for inspection (svg paths, etc -> go up to button/container)
    if (target.tagName.toLowerCase() === 'path' || target.tagName.toLowerCase() === 'svg') {
        const parent = target.closest('button, a, [role="button"], .ant-btn, .ant-menu-item, [data-dev-name]') as HTMLElement;
        if (parent) target = parent;
    }
    
    // Attempt to find closest named component if the current one isn't meaningful
    // But we also want to allow inspecting raw elements if they are structural (divs with layout)
    // Preference: data-dev-name > significant tag > raw
    
    // Assign stable ID if missing
    let devId = target.getAttribute('data-dev-id') || target.dataset.__devAutoId;
    if (!devId) {
        devId = generateDevId();
        target.dataset.__devAutoId = devId;
    }

    const computed = window.getComputedStyle(target);
    const styles: Record<string, string> = {};
    
    RELEVANT_STYLES.forEach(prop => {
      const val = computed[prop as any];
      if (val && val !== 'none' && val !== 'normal' && val !== 'auto' && val !== '0px') {
        styles[prop] = val;
      }
    });

    const rect = target.getBoundingClientRect();
    
    // Parse box model
    const p = (val: string) => parseFloat(val) || 0;
    const boxModel = {
        margin: {
            top: p(computed.marginTop),
            right: p(computed.marginRight),
            bottom: p(computed.marginBottom),
            left: p(computed.marginLeft)
        },
        padding: {
            top: p(computed.paddingTop),
            right: p(computed.paddingRight),
            bottom: p(computed.paddingBottom),
            left: p(computed.paddingLeft)
        },
        border: {
            top: p(computed.borderTopWidth),
            right: p(computed.borderRightWidth),
            bottom: p(computed.borderBottomWidth),
            left: p(computed.borderLeftWidth)
        },
        gap: computed.gap !== 'normal' ? computed.gap : '0px'
    };

    return {
      name: target.getAttribute('data-dev-name'),
      id: target.getAttribute('data-dev-id') || target.id,
      file: target.getAttribute('data-dev-file'),
      tagName: target.tagName.toLowerCase(),
      text: target.innerText?.substring(0, 100).replace(/\n/g, ' ') + (target.innerText?.length > 100 ? '...' : '') || '',
      classes: target.className,
      styles,
      rect,
      boxModel,
      nodeRefId: devId,
      raw: {
        dataset: target.dataset,
        attrs: target.getAttributeNames().reduce((acc: any, name) => {
          acc[name] = target.getAttribute(name);
          return acc;
        }, {})
      }
    };
  };

  // --- Interaction Handlers ---

  useEffect(() => {
    if (!enabled) {
      setHoveredRect(null);
      setHoveredEl(null);
      return;
    }

    const handlePointerMove = (e: Event) => {
        const target = e.target as HTMLElement;
        if (target.closest('[data-dev-ignore="true"]')) {
            setHoveredRect(null);
            setHoveredEl(null);
            return;
        }

        e.preventDefault();
        e.stopPropagation();

        // Smart selection logic
        let el = target;
        // Skip purely layout wrappers if they have 0 size (sometimes happens)
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;

        setHoveredEl(el);
        setHoveredRect(rect);
    };

    const handleClick = (e: Event) => {
        const target = e.target as HTMLElement;
        if (target.closest('[data-dev-ignore="true"]')) return;

        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation(); // Kill other listeners

        if (hoveredEl) {
            const info = getElementInfo(hoveredEl);
            setInspectData(info);
            setSelectedEl(hoveredEl);
            setActionModalOpen(true);
        }
    };

    // Use capture to beat React
    document.addEventListener('pointermove', handlePointerMove, true);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('mousedown', (e) => {
         if (!((e.target as HTMLElement).closest('[data-dev-ignore="true"]'))) {
             e.preventDefault(); e.stopPropagation();
         }
    }, true);

    return () => {
        document.removeEventListener('pointermove', handlePointerMove, true);
        document.removeEventListener('click', handleClick, true);
        document.removeEventListener('mousedown', () => {}, true);
    };
  }, [enabled, hoveredEl]);

  // --- Note Actions ---
  
  const addNote = () => {
      if (!inspectData) return;
      
      const note: DevNote = {
          id: Date.now().toString(),
          text: newNoteText,
          title: newNoteTitle,
          timestamp: Date.now(),
          pinned: true,
          minimized: false,
          nodeRefId: inspectData.nodeRefId,
          targetSelector: `${inspectData.tagName}${inspectData.id ? `#${inspectData.id}` : ''}`
      };
      
      setNotes(prev => [...prev, note]);
      setNoteModalOpen(false);
      setNewNoteText('');
      setNewNoteTitle('');
      message.success('Nota agregada');
  };

  const deleteNote = (id: string) => {
      setNotes(prev => prev.filter(n => n.id !== id));
  };

  const toggleMinimize = (id: string) => {
      setNotes(prev => prev.map(n => n.id === id ? { ...n, minimized: !n.minimized } : n));
  };

  // --- Render Helpers ---

  const renderBoxModelOverlays = () => {
      if (!enabled || !hoveredEl || !hoveredRect) return null;
      
      const computed = window.getComputedStyle(hoveredEl);
      const p = (v: string) => parseFloat(v) || 0;
      
      const mt = p(computed.marginTop);
      const mr = p(computed.marginRight);
      const mb = p(computed.marginBottom);
      const ml = p(computed.marginLeft);

      const pt = p(computed.paddingTop);
      const pr = p(computed.paddingRight);
      const pb = p(computed.paddingBottom);
      const pl = p(computed.paddingLeft);
      
      const bt = p(computed.borderTopWidth);
      const br = p(computed.borderRightWidth);
      const bb = p(computed.borderBottomWidth);
      const bl = p(computed.borderLeftWidth);

      // Base rect is the border-box (usually).
      // Margin box is outside
      const rect = hoveredRect;

      const styles: React.CSSProperties = {
          position: 'fixed',
          pointerEvents: 'none',
          zIndex: 99990,
      };

      return (
          <>
             {/* Margin Overlay (Orange) */}
             <div style={{
                 ...styles,
                 top: rect.top - mt,
                 left: rect.left - ml,
                 width: rect.width + ml + mr,
                 height: rect.height + mt + mb,
                 backgroundColor: 'rgba(255, 128, 0, 0.3)',
                 clipPath: `polygon(
                    0% 0%, 0% 100%, 
                    ${ml}px 100%, ${ml}px ${mt}px, 
                    ${rect.width + ml}px ${mt}px, ${rect.width + ml}px ${rect.height + mt}px,
                    ${ml}px ${rect.height + mt}px, ${ml}px 100%,
                    100% 100%, 100% 0%
                 )`
                 // Simplified clip path approach is hard for margins. 
                 // Easier approach: render margin as the base, and lay border/padding on top to cover it? 
                 // Or just 4 divs for margins. Let's do 1 big div behind everything.
             }} />
             
             {/* Margin Box (Visual Only - simpler approach) */}
             <div style={{
                 ...styles,
                 top: rect.top - mt,
                 left: rect.left - ml,
                 width: rect.width + ml + mr,
                 height: rect.height + mt + mb,
                 border: '1px dashed #f57c00',
                 backgroundColor: 'rgba(245, 124, 0, 0.1)',
                 zIndex: 99980
             }} />

             {/* Border Box (Yellow) */}
             <div style={{
                 ...styles,
                 top: rect.top,
                 left: rect.left,
                 width: rect.width,
                 height: rect.height,
                 border: `${bt}px solid rgba(255, 220, 0, 0.4)`,
                 borderRightWidth: br,
                 borderBottomWidth: bb,
                 borderLeftWidth: bl,
                 zIndex: 99981
             }} />

             {/* Padding Box (Green) */}
             <div style={{
                 ...styles,
                 top: rect.top + bt,
                 left: rect.left + bl,
                 width: rect.width - bl - br,
                 height: rect.height - bt - bb,
                 borderTop: `${pt}px solid rgba(76, 175, 80, 0.3)`,
                 borderRight: `${pr}px solid rgba(76, 175, 80, 0.3)`,
                 borderBottom: `${pb}px solid rgba(76, 175, 80, 0.3)`,
                 borderLeft: `${pl}px solid rgba(76, 175, 80, 0.3)`,
                 zIndex: 99982
             }} />
             
             {/* Content Box (Blue) */}
             <div style={{
                 ...styles,
                 top: rect.top + bt + pt,
                 left: rect.left + bl + pl,
                 width: rect.width - bl - br - pl - pr,
                 height: rect.height - bt - bb - pt - pb,
                 backgroundColor: 'rgba(33, 150, 243, 0.2)',
                 zIndex: 99983
             }} />

             {/* Tooltip */}
             <div style={{
                 position: 'fixed',
                 top: rect.top - 40 < 0 ? rect.bottom + 10 : rect.top - 40,
                 left: rect.left,
                 background: '#333',
                 color: 'white',
                 padding: '4px 8px',
                 borderRadius: 4,
                 fontSize: 12,
                 zIndex: 100000,
                 pointerEvents: 'none',
                 whiteSpace: 'nowrap',
                 boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
             }}>
                 <Space split={<span style={{opacity: 0.3}}>|</span>}>
                    <span>{Math.round(rect.width)} x {Math.round(rect.height)}</span>
                    <span style={{color: '#ffb74d'}}>m: {mt}</span>
                    <span style={{color: '#81c784'}}>p: {pt}</span>
                    {computed.gap !== 'normal' && computed.gap !== '0px' && <span style={{color: '#fff'}}>gap: {computed.gap}</span>}
                 </Space>
             </div>
          </>
      );
  };

  return (
    <div className="dev-mode-system" data-dev-ignore="true">
      {/* 1) Toggle Button (Pill) - Always Visible */}
      <div 
        style={{ 
          position: 'fixed', 
          bottom: 24, 
          right: 24, 
          zIndex: 100000,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 8
        }}
        data-dev-ignore="true"
      >
        <Button
          type={enabled ? "primary" : "default"}
          shape="round"
          icon={<BugOutlined />}
          size="large"
          onClick={() => setEnabled(!enabled)}
          style={{ 
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            backgroundColor: enabled ? '#52c41a' : undefined,
            borderColor: enabled ? '#52c41a' : undefined,
            fontWeight: 500
          }}
          data-dev-ignore="true"
        >
          {enabled ? "Dev Mode Activo" : "Activar Dev Mode"}
        </Button>
      </div>

      {/* 2) Overlays */}
      {renderBoxModelOverlays()}

      {/* 3) Action Modal */}
      <Modal
        title="Acciones de Inspección"
        open={actionModalOpen}
        onCancel={() => setActionModalOpen(false)}
        footer={null}
        width={400}
        data-dev-ignore="true"
        zIndex={100001}
        centered
      >
        <Space direction="vertical" style={{ width: '100%' }}>
            <div style={{ padding: '8px 0' }}>
                <Text type="secondary">Elemento:</Text>
                <div><Tag color="magenta">{inspectData?.tagName}</Tag> {inspectData?.name && <Tag color="blue">{inspectData.name}</Tag>}</div>
            </div>
            <Button block type="primary" icon={<EyeOutlined />} onClick={() => {
                setActionModalOpen(false);
                setStylesModalOpen(true);
            }}>
                Ver Estilos y Detalles
            </Button>
            <Button block icon={<PushpinOutlined />} onClick={() => {
                setActionModalOpen(false);
                setNoteModalOpen(true);
            }}>
                Dejar una Nota
            </Button>
        </Space>
      </Modal>

      {/* 4) Styles Modal (Original Inspector) */}
      <Modal
        title={
          <Space>
            <BugOutlined />
            <span>Inspector de Componentes</span>
            {inspectData?.name && <Tag color="blue">{inspectData.name}</Tag>}
          </Space>
        }
        open={stylesModalOpen}
        onCancel={() => setStylesModalOpen(false)}
        footer={[
          <Button key="copy" icon={<CopyOutlined />} onClick={() => {
             navigator.clipboard.writeText(JSON.stringify(inspectData, null, 2));
             message.success('Copiado');
          }}>
            Copiar JSON
          </Button>,
          <Button key="close" type="primary" onClick={() => setStylesModalOpen(false)}>
            Cerrar
          </Button>
        ]}
        width={700}
        maskClosable={true}
        data-dev-ignore="true"
        zIndex={100002}
        centered
      >
        <div data-dev-ignore="true">
        {inspectData && (
          <Tabs items={[
            {
              key: 'summary',
              label: 'Resumen',
              children: (
                <Descriptions column={1} bordered size="small">
                  <Descriptions.Item label="Nombre Dev">{inspectData.name || <Text type="secondary" italic>No instrumentado</Text>}</Descriptions.Item>
                  <Descriptions.Item label="Tag HTML"><Tag color="magenta">{inspectData.tagName}</Tag></Descriptions.Item>
                  <Descriptions.Item label="Clases">
                    <Paragraph copyable={{ text: inspectData.classes }} style={{ marginBottom: 0, fontSize: 12 }}>{inspectData.classes || '-'}</Paragraph>
                  </Descriptions.Item>
                  <Descriptions.Item label="Dimensiones">
                    {Math.round(inspectData.rect.width)} x {Math.round(inspectData.rect.height)} px
                  </Descriptions.Item>
                  <Descriptions.Item label="Box Model">
                    <Space direction="vertical" size={0}>
                        <Text style={{fontSize: 12}}>Margin: {inspectData.boxModel.margin.top} / {inspectData.boxModel.margin.right} / {inspectData.boxModel.margin.bottom} / {inspectData.boxModel.margin.left}</Text>
                        <Text style={{fontSize: 12}}>Padding: {inspectData.boxModel.padding.top} / {inspectData.boxModel.padding.right} / {inspectData.boxModel.padding.bottom} / {inspectData.boxModel.padding.left}</Text>
                    </Space>
                  </Descriptions.Item>
                </Descriptions>
              )
            },
            {
              key: 'styles',
              label: 'Estilos Computados',
              children: (
                <div style={{ maxHeight: 400, overflow: 'auto' }}>
                    <Descriptions column={2} size="small" bordered>
                      {Object.entries(inspectData.styles).map(([key, val]) => (
                        <Descriptions.Item key={key} label={key}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {(key.toLowerCase().includes('color')) && (
                              <div style={{ width: 12, height: 12, background: val, border: '1px solid #ddd', flexShrink: 0 }} />
                            )}
                            <span style={{ wordBreak: 'break-all', fontSize: 12 }}>{val}</span>
                          </div>
                        </Descriptions.Item>
                      ))}
                    </Descriptions>
                </div>
              )
            }
          ]} />
        )}
        </div>
      </Modal>

      {/* 5) Add Note Modal */}
      <Modal
        title="Nueva Nota"
        open={noteModalOpen}
        onCancel={() => setNoteModalOpen(false)}
        onOk={addNote}
        data-dev-ignore="true"
        zIndex={100002}
        centered
      >
        <Space direction="vertical" style={{ width: '100%' }}>
            {/* <Input placeholder="Título (opcional)" value={newNoteTitle} onChange={e => setNewNoteTitle(e.target.value)} /> */}
            <TextArea 
                placeholder="Escribe tu observación aquí..." 
                rows={4} 
                value={newNoteText} 
                onChange={e => setNewNoteText(e.target.value)} 
            />
            <Alert type="info" message="Esta nota quedará anclada visiblemente mientras el modo Dev esté activo." showIcon />
        </Space>
      </Modal>

      {/* 6) Persistent Notes Layer */}
      {enabled && notes.map((note, index) => (
          <div
            key={note.id}
            data-dev-ignore="true"
            style={{
                position: 'fixed',
                left: 24,
                bottom: 100 + (index * (note.minimized ? 50 : 160)),
                zIndex: 100000,
                width: 250,
                transition: 'all 0.3s ease'
            }}
          >
             <Card 
                size="small" 
                title={
                    <Space>
                        <PushpinFilled style={{ color: '#1890ff' }} />
                        <Text ellipsis style={{ maxWidth: 120 }}>{note.title || 'Nota'}</Text>
                    </Space>
                }
                extra={
                    <Space size="small">
                        <Button type="text" size="small" icon={note.minimized ? <ExpandAltOutlined /> : <ShrinkOutlined />} onClick={() => toggleMinimize(note.id)} />
                        <Button type="text" size="small" icon={<DeleteOutlined />} onClick={() => deleteNote(note.id)} danger />
                    </Space>
                }
                style={{ 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)', 
                    opacity: 0.95,
                    border: '1px solid #1890ff'
                }}
                bodyStyle={{ display: note.minimized ? 'none' : 'block', padding: 12 }}
             >
                 <Paragraph style={{ margin: 0, fontSize: 12 }}>{note.text}</Paragraph>
                 <div style={{ marginTop: 8, fontSize: 10, color: '#999' }}>
                    Ref: {note.targetSelector || 'Global'}
                 </div>
             </Card>
          </div>
      ))}

    </div>
  );
};
