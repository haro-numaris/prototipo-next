import React, { useState, useEffect, useRef } from 'react';
import { FloatButton, Modal, Tabs, Typography, Button, Descriptions, Tag, Space, message, Card, Alert, Input, Tooltip, Popover, ConfigProvider, theme, Switch } from 'antd';
import { CopyOutlined, BugOutlined, CloseOutlined, PushpinOutlined, PushpinFilled, DeleteOutlined, ExpandAltOutlined, ShrinkOutlined, EyeOutlined, PlusOutlined, FileTextOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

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
  availableStates?: string[]; // New: list of explicitly supported states
}

interface DevNote {
  id: string;
  targetSelector?: string;
  devName?: string;
  nodeRefId?: string; 
  title?: string;
  text: string;
  author: string; 
  timestamp: number;
  pinned: boolean;
  minimized: boolean;
  position: { x: number; y: number }; 
}

interface ForcedState {
    hover: boolean;
    active: boolean;
    focus: boolean;
}

export const DevModeInspector: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [inspectData, setInspectData] = useState<InspectData | null>(null);
  
  // UI States
  const [stylesModalOpen, setStylesModalOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [notes, setNotes] = useState<DevNote[]>([]);
  
  // Selection State
  const [hoveredRect, setHoveredRect] = useState<DOMRect | null>(null);
  const [hoveredEl, setHoveredEl] = useState<HTMLElement | null>(null);
  const [noteCreationPos, setNoteCreationPos] = useState<{x: number, y: number} | null>(null);

  // Forced States
  const [forcedStates, setForcedStates] = useState<ForcedState>({ hover: false, active: false, focus: false });
  // We need to track which element has forced states to clear them if selection changes or manual clear
  const [forcedElementRef, setForcedElementRef] = useState<HTMLElement | null>(null);

  // Note creation state
  const [newNoteText, setNewNoteText] = useState('');
  const [newNoteAuthor, setNewNoteAuthor] = useState('');

  // Styles to extract
  const RELEVANT_STYLES = [
    'color', 'backgroundColor', 'fontSize', 'fontWeight', 'lineHeight', 
    'padding', 'margin', 'border', 'borderRadius', 'boxShadow', 
    'width', 'height', 'display', 'alignItems', 'justifyContent', 'gap',
    'position', 'top', 'left', 'right', 'bottom', 'zIndex',
    'flexDirection', 'flexWrap', 'cursor'
  ];

  // Initialize from LocalStorage
  useEffect(() => {
    const savedNotes = localStorage.getItem('dev_mode_notes');
    if (savedNotes) {
      try {
        setNotes(JSON.parse(savedNotes));
      } catch (e) {
        console.error("Failed to parse saved notes", e);
      }
    }
    
    // Attempt to load last author used
    const lastAuthor = localStorage.getItem('dev_mode_last_author');
    if (lastAuthor) {
        setNewNoteAuthor(lastAuthor);
    }
  }, []);

  // Save to LocalStorage whenever notes change
  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem('dev_mode_notes', JSON.stringify(notes));
    }
  }, [notes]);

  const generateDevId = () => `dev-${Math.random().toString(36).substr(2, 9)}`;

  const getElementInfo = (rawEl: HTMLElement): InspectData => {
    let target = rawEl;
    if (target.tagName.toLowerCase() === 'path' || target.tagName.toLowerCase() === 'svg') {
        const parent = target.closest('button, a, [role="button"], .ant-btn, .ant-menu-item, [data-dev-name]') as HTMLElement;
        if (parent) target = parent;
    }
    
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

    // Detect available states
    let availableStates: string[] = [];
    const explicitStates = target.getAttribute('data-dev-states');
    if (explicitStates) {
        availableStates = explicitStates.split(',').map(s => s.trim());
    } else {
        // Heuristics
        if (computed.cursor === 'pointer' || target.tagName === 'BUTTON' || target.tagName === 'A' || target.className.includes('hover') || target.closest('button, a')) {
            availableStates.push('hover?'); // "Probable"
        }
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.getAttribute('contenteditable') === 'true') {
            availableStates.push('focus');
        }
    }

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
      availableStates,
      raw: {
        dataset: target.dataset,
        attrs: target.getAttributeNames().reduce((acc: any, name) => {
          acc[name] = target.getAttribute(name);
          return acc;
        }, {})
      }
    };
  };

  // State Forcing Logic
  const updateForcedState = (el: HTMLElement, state: 'hover' | 'active' | 'focus', isActive: boolean) => {
      if (!el) return;
      
      const className = `dev-force-${state}`;
      
      if (isActive) {
          el.classList.add(className);
          if (state === 'focus' && typeof el.focus === 'function') {
              // Only attempt actual focus if it's focusable to avoid weird scroll jumps on non-focusable
              if (el.tabIndex >= 0 || ['INPUT','BUTTON','A','TEXTAREA'].includes(el.tagName)) {
                  el.focus();
              }
          }
      } else {
          el.classList.remove(className);
          if (state === 'focus' && typeof el.blur === 'function') {
              el.blur();
          }
      }
  };

  useEffect(() => {
      // Apply forced states when toggles change or element changes
      if (forcedElementRef) {
          updateForcedState(forcedElementRef, 'hover', forcedStates.hover);
          updateForcedState(forcedElementRef, 'active', forcedStates.active);
          updateForcedState(forcedElementRef, 'focus', forcedStates.focus);
      }
      
      return () => {
          // Cleanup when component unmounts or ref changes (handled by next effect)
      };
  }, [forcedStates]);

  useEffect(() => {
    if (!enabled) {
      setHoveredRect(null);
      setHoveredEl(null);
      // Clear forced states on disable
      if (forcedElementRef) {
          updateForcedState(forcedElementRef, 'hover', false);
          updateForcedState(forcedElementRef, 'active', false);
          updateForcedState(forcedElementRef, 'focus', false);
          setForcedElementRef(null);
          setForcedStates({ hover: false, active: false, focus: false });
      }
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

        let el = target;
        if (el.tagName.toLowerCase() === 'path' || el.tagName.toLowerCase() === 'svg') {
           const parent = el.closest('button, a, [role="button"], .ant-btn, .ant-menu-item, [data-dev-name]') as HTMLElement;
           if (parent) el = parent;
        }

        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;

        setHoveredEl(el);
        setHoveredRect(rect);
    };

    const handleClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (target.closest('[data-dev-ignore="true"]')) return;

        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();

        if (hoveredEl) {
            const info = getElementInfo(hoveredEl);
            setInspectData(info);
            
            // If selecting a different element, reset forced states
            if (forcedElementRef !== hoveredEl) {
                if (forcedElementRef) {
                    updateForcedState(forcedElementRef, 'hover', false);
                    updateForcedState(forcedElementRef, 'active', false);
                    updateForcedState(forcedElementRef, 'focus', false);
                }
                setForcedStates({ hover: false, active: false, focus: false });
                setForcedElementRef(hoveredEl);
            }
            
            setStylesModalOpen(true);
        }
    };

    const handleContextMenu = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (target.closest('[data-dev-ignore="true"]')) return;

        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();

        const x = e.clientX;
        const y = e.clientY;
        setNoteCreationPos({ x, y });

        if (hoveredEl) {
            const info = getElementInfo(hoveredEl);
            setInspectData(info);
            setNoteModalOpen(true);
        }
    };

    document.addEventListener('pointermove', handlePointerMove, true);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('contextmenu', handleContextMenu, true);
    document.addEventListener('mousedown', (e) => {
         if (!((e.target as HTMLElement).closest('[data-dev-ignore="true"]'))) {
             e.preventDefault(); e.stopPropagation();
         }
    }, true);

    return () => {
        document.removeEventListener('pointermove', handlePointerMove, true);
        document.removeEventListener('click', handleClick, true);
        document.removeEventListener('contextmenu', handleContextMenu, true);
        document.removeEventListener('mousedown', () => {}, true);
    };
  }, [enabled, hoveredEl, forcedElementRef]); // Add forcedElementRef to dep to allow correct switching

  const addNote = () => {
      if (!inspectData || !noteCreationPos) return;
      if (!newNoteAuthor.trim()) {
          message.error('El nombre es obligatorio');
          return;
      }
      
      const note: DevNote = {
          id: Date.now().toString(),
          text: newNoteText,
          author: newNoteAuthor,
          timestamp: Date.now(),
          pinned: true,
          minimized: true, 
          nodeRefId: inspectData.nodeRefId,
          targetSelector: `${inspectData.tagName}${inspectData.id ? `#${inspectData.id}` : ''}`,
          devName: inspectData.name || inspectData.tagName,
          position: noteCreationPos
      };
      
      setNotes(prev => [...prev, note]);
      
      // Save author for next time
      localStorage.setItem('dev_mode_last_author', newNoteAuthor);
      
      setNoteModalOpen(false);
      setNewNoteText('');
      // Keep author for convenience
      setNoteCreationPos(null);
      message.success('Nota creada');
  };

  const deleteNote = (id: string) => {
      setNotes(prev => prev.filter(n => n.id !== id));
  };

  const toggleMinimize = (id: string) => {
      setNotes(prev => prev.map(n => n.id === id ? { ...n, minimized: !n.minimized } : n));
  };

  const renderBoxModelOverlays = () => {
      if (!enabled || !hoveredEl || !hoveredRect) return null;
      
      // If forced state is active on an element, we might want to keep the overlay on THAT element?
      // Spec says "Mantener un highlight outline... pegada al elemento" when forcing hover.
      // But standard hover overlay follows cursor. Let's keep standard behavior for now.
      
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

      const rect = hoveredRect;

      const styles: React.CSSProperties = {
          position: 'fixed',
          pointerEvents: 'none',
          zIndex: 99990,
      };

      return (
          <>
             {/* Margin Box (Visual) */}
             <div style={{ ...styles, top: rect.top - mt, left: rect.left - ml, width: rect.width + ml + mr, height: rect.height + mt + mb, border: '1px dashed #f57c00', backgroundColor: 'rgba(245, 124, 0, 0.15)', zIndex: 99980 }} />
             {/* Border Box */}
             <div style={{ ...styles, top: rect.top, left: rect.left, width: rect.width, height: rect.height, border: `${bt}px solid rgba(255, 220, 0, 0.4)`, borderRightWidth: br, borderBottomWidth: bb, borderLeftWidth: bl, zIndex: 99981 }} />
             {/* Padding Box */}
             <div style={{ ...styles, top: rect.top + bt, left: rect.left + bl, width: rect.width - bl - br, height: rect.height - bt - bb, borderTop: `${pt}px solid rgba(76, 175, 80, 0.3)`, borderRight: `${pr}px solid rgba(76, 175, 80, 0.3)`, borderBottom: `${pb}px solid rgba(76, 175, 80, 0.3)`, borderLeft: `${pl}px solid rgba(76, 175, 80, 0.3)`, zIndex: 99982 }} />
             {/* Content Box */}
             <div style={{ ...styles, top: rect.top + bt + pt, left: rect.left + bl + pl, width: rect.width - bl - br - pl - pr, height: rect.height - bt - bb - pt - pb, backgroundColor: 'rgba(33, 150, 243, 0.2)', zIndex: 99983 }} />
             {/* Tooltip */}
             <div style={{ position: 'fixed', top: rect.top - 40 < 0 ? rect.bottom + 10 : rect.top - 40, left: rect.left, background: '#333', color: 'white', padding: '4px 8px', borderRadius: 4, fontSize: 12, zIndex: 100000, pointerEvents: 'none', whiteSpace: 'nowrap', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>
                 <Space split={<span style={{opacity: 0.3}}>|</span>}>
                    <span>{Math.round(rect.width)} x {Math.round(rect.height)}</span>
                    <span style={{color: '#ffb74d'}}>m: {mt} {mr} {mb} {ml}</span>
                    <span style={{color: '#81c784'}}>p: {pt} {pr} {pb} {pl}</span>
                    {computed.gap !== 'normal' && computed.gap !== '0px' && <span style={{color: '#fff'}}>gap: {computed.gap}</span>}
                 </Space>
             </div>
          </>
      );
  };

  // Render Overlay for Forced States
  const renderForcedStateOverlay = () => {
      if (!enabled || !forcedElementRef) return null;
      // Only show if at least one state is forced
      if (!forcedStates.hover && !forcedStates.active && !forcedStates.focus) return null;

      const rect = forcedElementRef.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return null;

      const activeLabels = [];
      if (forcedStates.hover) activeLabels.push('HOVER');
      if (forcedStates.active) activeLabels.push('ACTIVE');
      if (forcedStates.focus) activeLabels.push('FOCUS');

      return (
          <div 
            style={{
                position: 'fixed',
                top: rect.top,
                left: rect.left,
                width: rect.width,
                height: rect.height,
                border: '2px solid #fa8c16',
                pointerEvents: 'none',
                zIndex: 99985,
                boxShadow: '0 0 8px rgba(250, 140, 22, 0.5)'
            }}
          >
              <div style={{
                  position: 'absolute',
                  top: -24,
                  right: 0,
                  background: '#fa8c16',
                  color: 'white',
                  padding: '2px 6px',
                  borderRadius: 4,
                  fontSize: 10,
                  fontWeight: 'bold',
                  display: 'flex',
                  gap: 4
              }}>
                  {activeLabels.map(l => <span key={l}>{l}</span>)}
              </div>
          </div>
      );
  }

  // --- Dark Theme Config for Dev Mode Only ---
  const darkThemeConfig = {
      token: {
          colorPrimary: '#ffffff',
          colorBgBase: '#0B0B0B',
          colorTextBase: '#ffffff',
          colorBorder: '#2A2A2A',
          colorBgContainer: '#111111',
          colorBgElevated: '#111111',
      },
      algorithm: theme.darkAlgorithm,
      components: {
          Modal: {
              contentBg: '#0B0B0B',
              headerBg: '#0B0B0B',
              footerBg: '#0B0B0B',
              titleFontSize: 16,
              titleColor: '#ffffff',
          },
          Button: {
              defaultBorderColor: '#2A2A2A',
              defaultBg: 'transparent',
              defaultColor: '#ffffff',
          },
          Input: {
              colorBgContainer: '#111111',
              colorBorder: '#2A2A2A',
              colorTextPlaceholder: '#555555',
          },
          Tabs: {
              itemColor: '#A0A0A0',
              itemSelectedColor: '#ffffff',
              itemHoverColor: '#ffffff',
              inkBarColor: '#ffffff',
          },
          Switch: {
              colorPrimary: '#fa8c16', // Orange for toggle on
              colorPrimaryHover: '#ff9c6e',
          }
      }
  };

  return (
    <>
    <div className="dev-mode-system" data-dev-ignore="true">
      {/* 1) Toggle Button */}
      <div 
        style={{ 
          position: 'fixed', bottom: 24, right: 24, zIndex: 100000,
          display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8
        }}
        data-dev-ignore="true"
      >
        <Button
          type="default" 
          shape="round"
          icon={<BugOutlined style={{ color: 'white' }} />}
          size="large"
          onClick={() => setEnabled(!enabled)}
          style={{ 
            boxShadow: enabled ? '0 0 15px rgba(255, 255, 255, 0.3)' : '0 4px 12px rgba(0,0,0,0.3)',
            backgroundColor: '#111111',
            borderColor: enabled ? 'rgba(255,255,255,0.8)' : '#111111',
            color: 'white',
            fontWeight: 500,
            borderWidth: enabled ? 2 : 1,
            height: 48,
            paddingLeft: 20,
            paddingRight: 20
          }}
          className="dev-mode-fab"
          data-dev-ignore="true"
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#1A1A1A';
            e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#111111';
            e.currentTarget.style.boxShadow = enabled ? '0 0 15px rgba(255, 255, 255, 0.3)' : '0 4px 12px rgba(0,0,0,0.3)';
          }}
        >
          {enabled ? "Dev Mode ON" : "Dev Mode"}
        </Button>
      </div>

      {/* 2) Overlays */}
      {renderBoxModelOverlays()}
      {renderForcedStateOverlay()}

      <ConfigProvider theme={darkThemeConfig}>
          {/* 3) Styles Modal (Original Inspector) */}
          <Modal
            title={
              <Space>
                <BugOutlined />
                <span>Inspector</span>
                {inspectData?.name && <Tag color="#333" style={{ color: '#fff', border: '1px solid #444' }}>{inspectData.name}</Tag>}
              </Space>
            }
            open={stylesModalOpen}
            onCancel={() => setStylesModalOpen(false)}
            footer={[
              <Button key="copy" icon={<CopyOutlined />} onClick={() => {
                 navigator.clipboard.writeText(JSON.stringify(inspectData, null, 2));
                 message.success('Copiado');
              }}>
                JSON
              </Button>,
              <Button key="close" type="primary" onClick={() => setStylesModalOpen(false)} style={{ background: '#fff', color: '#000', border: 'none' }}>
                Cerrar
              </Button>
            ]}
            width={700}
            maskClosable={true}
            data-dev-ignore="true"
            zIndex={100002}
            centered
            className="dev-mode-modal-dark"
          >
            <div data-dev-ignore="true">
            {inspectData && (
              <Tabs items={[
                {
                  key: 'summary',
                  label: 'Resumen',
                  children: (
                    <Descriptions column={1} bordered size="small" style={{ borderColor: '#333' }}>
                      <Descriptions.Item label="Nombre Dev" labelStyle={{ background: '#111', color: '#888' }} contentStyle={{ background: '#0B0B0B', color: '#fff' }}>{inspectData.name || <Text type="secondary" italic style={{ color: '#555' }}>No instrumentado</Text>}</Descriptions.Item>
                      <Descriptions.Item label="Tag HTML" labelStyle={{ background: '#111', color: '#888' }} contentStyle={{ background: '#0B0B0B', color: '#fff' }}><Tag color="purple">{inspectData.tagName}</Tag></Descriptions.Item>
                      <Descriptions.Item label="Clases" labelStyle={{ background: '#111', color: '#888' }} contentStyle={{ background: '#0B0B0B', color: '#fff' }}>
                        <Paragraph copyable={{ text: inspectData.classes }} style={{ marginBottom: 0, fontSize: 12, color: '#ccc' }}>{inspectData.classes || '-'}</Paragraph>
                      </Descriptions.Item>
                      <Descriptions.Item label="Dimensiones" labelStyle={{ background: '#111', color: '#888' }} contentStyle={{ background: '#0B0B0B', color: '#fff' }}>
                        {Math.round(inspectData.rect.width)} x {Math.round(inspectData.rect.height)} px
                      </Descriptions.Item>
                      <Descriptions.Item label="Box Model" labelStyle={{ background: '#111', color: '#888' }} contentStyle={{ background: '#0B0B0B', color: '#fff' }}>
                        <Space direction="vertical" size={0}>
                            <Text style={{fontSize: 12, color: '#aaa'}}>Margin: {inspectData.boxModel.margin.top} / {inspectData.boxModel.margin.right} / {inspectData.boxModel.margin.bottom} / {inspectData.boxModel.margin.left}</Text>
                            <Text style={{fontSize: 12, color: '#aaa'}}>Padding: {inspectData.boxModel.padding.top} / {inspectData.boxModel.padding.right} / {inspectData.boxModel.padding.bottom} / {inspectData.boxModel.padding.left}</Text>
                        </Space>
                      </Descriptions.Item>
                    </Descriptions>
                  )
                },
                {
                  key: 'states',
                  label: 'Estados',
                  children: (
                      <div style={{ padding: 12 }}>
                          {/* Available States */}
                          <div style={{ marginBottom: 16 }}>
                              <Text type="secondary" style={{ display: 'block', marginBottom: 8, fontSize: 12 }}>ESTADOS DISPONIBLES</Text>
                              {inspectData.availableStates && inspectData.availableStates.length > 0 ? (
                                  <Space>
                                      {inspectData.availableStates.map(state => (
                                          <Tag key={state} color="cyan">{state.toUpperCase()}</Tag>
                                      ))}
                                  </Space>
                              ) : (
                                  <Text style={{ color: '#666', fontSize: 13 }}>No se detectaron estados explícitos.</Text>
                              )}
                          </div>

                          <div style={{ borderTop: '1px solid #222', paddingTop: 16 }}>
                              <Text type="secondary" style={{ display: 'block', marginBottom: 12, fontSize: 12 }}>FORZAR ESTADO (VISUAL)</Text>
                              <Descriptions column={1} size="small" bordered style={{ borderColor: '#333' }}>
                                  <Descriptions.Item label="Hover" labelStyle={{ background: '#111', color: '#888', width: 120 }} contentStyle={{ background: '#0B0B0B', color: '#fff' }}>
                                      <Switch 
                                        checked={forcedStates.hover} 
                                        onChange={(v) => setForcedStates(prev => ({ ...prev, hover: v }))}
                                        size="small" 
                                      />
                                  </Descriptions.Item>
                                  <Descriptions.Item label="Active" labelStyle={{ background: '#111', color: '#888' }} contentStyle={{ background: '#0B0B0B', color: '#fff' }}>
                                      <Switch 
                                        checked={forcedStates.active} 
                                        onChange={(v) => setForcedStates(prev => ({ ...prev, active: v }))}
                                        size="small" 
                                      />
                                  </Descriptions.Item>
                                  <Descriptions.Item label="Focus" labelStyle={{ background: '#111', color: '#888' }} contentStyle={{ background: '#0B0B0B', color: '#fff' }}>
                                      <Switch 
                                        checked={forcedStates.focus} 
                                        onChange={(v) => setForcedStates(prev => ({ ...prev, focus: v }))}
                                        size="small" 
                                      />
                                  </Descriptions.Item>
                              </Descriptions>
                              <div style={{ marginTop: 8, fontSize: 11, color: '#666' }}>
                                  <Alert type="warning" message="Forzar estado aplica clases CSS (dev-force-*) y highlights. Es posible que no active estilos nativos (:hover) si no están configurados como clases." style={{ background: '#111', border: 'none' }} banner />
                              </div>
                          </div>
                      </div>
                  )
                },
                {
                  key: 'styles',
                  label: 'Estilos Computados',
                  children: (
                    <div style={{ maxHeight: 400, overflow: 'auto' }}>
                        <Descriptions column={2} size="small" bordered>
                          {Object.entries(inspectData.styles).map(([key, val]) => (
                            <Descriptions.Item key={key} label={key} labelStyle={{ background: '#111', color: '#888' }} contentStyle={{ background: '#0B0B0B', color: '#fff' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {(key.toLowerCase().includes('color')) && (
                                  <div style={{ width: 12, height: 12, background: val, border: '1px solid #444', flexShrink: 0 }} />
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

          {/* 4) Add Note Modal */}
          <Modal
            title="Nueva Nota"
            open={noteModalOpen}
            onCancel={() => setNoteModalOpen(false)}
            onOk={addNote}
            data-dev-ignore="true"
            zIndex={100002}
            centered
            destroyOnClose
            okText="Guardar"
            cancelText="Cancelar"
            okButtonProps={{ style: { background: '#fff', color: '#000', border: 'none' } }}
            cancelButtonProps={{ style: { background: 'transparent', borderColor: '#333', color: '#fff' } }}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="large">
                <Input 
                    placeholder="Tu nombre (ej. Carlos, QA)..." 
                    value={newNoteAuthor}
                    onChange={e => setNewNoteAuthor(e.target.value)}
                    style={{ background: '#111', border: '1px solid #2A2A2A', color: '#fff' }}
                />
                <TextArea 
                    placeholder="Escribe tu observación aquí..." 
                    rows={4} 
                    value={newNoteText} 
                    onChange={e => setNewNoteText(e.target.value)}
                    autoFocus 
                    style={{ background: '#111', border: '1px solid #2A2A2A', color: '#fff' }}
                />
                <div style={{ fontSize: 12, color: '#666' }}>
                    <PushpinOutlined style={{ marginRight: 4 }} />
                    Anclado a {inspectData?.tagName}
                </div>
            </Space>
          </Modal>
      </ConfigProvider>

      {/* 5) Persistent Notes Layer */}
      {enabled && notes.map((note) => {
          const safeX = Math.min(Math.max(note.position.x, 20), window.innerWidth - (note.minimized ? 60 : 300));
          const safeY = Math.min(Math.max(note.position.y, 20), window.innerHeight - (note.minimized ? 60 : 200));

          if (note.minimized) {
              return (
                <ConfigProvider theme={{ ...darkThemeConfig, token: { ...darkThemeConfig.token, colorBgBase: '#000' } }}>
                  <Popover
                    key={note.id}
                    content={
                        <div style={{ maxWidth: 200 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                <Text strong style={{ color: '#fff' }}>{note.author}</Text>
                                <Text type="secondary" style={{ fontSize: 10 }}>{dayjs(note.timestamp).format('HH:mm')}</Text>
                            </div>
                            <Paragraph ellipsis={{ rows: 2 }} style={{ margin: '8px 0', fontSize: 12, color: '#ccc' }}>{note.text}</Paragraph>
                            <Space size="small" style={{ width: '100%', justifyContent: 'space-between', borderTop: '1px solid #222', paddingTop: 8 }}>
                                <Button size="small" type="link" onClick={() => toggleMinimize(note.id)} style={{ padding: 0, color: '#fff' }}>Editar</Button>
                                <Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={() => deleteNote(note.id)} style={{ padding: 0 }} />
                            </Space>
                        </div>
                    }
                    title={null}
                    trigger="hover"
                    overlayStyle={{ zIndex: 100005 }}
                    color="#0B0B0B"
                  >
                      <div
                        data-dev-ignore="true"
                        onClick={(e) => {
                            e.stopPropagation();
                            toggleMinimize(note.id);
                        }}
                        style={{
                            position: 'fixed',
                            left: safeX,
                            top: safeY,
                            width: 44,
                            height: 44,
                            borderRadius: '50%',
                            backgroundColor: '#fa8c16',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                            cursor: 'pointer',
                            zIndex: 100000,
                            border: '2px solid white',
                            transform: 'translate(-50%, -50%)' 
                        }}
                      >
                          <FileTextOutlined style={{ fontSize: 20 }} />
                      </div>
                  </Popover>
                </ConfigProvider>
              );
          }

          return (
            <div
                key={note.id}
                data-dev-ignore="true"
                style={{
                    position: 'fixed',
                    left: safeX,
                    top: safeY,
                    zIndex: 100000,
                    width: 280,
                    transition: 'all 0.2s ease',
                    transform: 'translate(10px, 10px)'
                }}
            >
                <ConfigProvider theme={darkThemeConfig}>
                <Card 
                    size="small" 
                    title={
                        <Space>
                            <PushpinFilled style={{ color: '#fa8c16' }} />
                            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                                <Text strong style={{ color: '#fff', fontSize: 13 }}>{note.author}</Text>
                                <Text style={{ color: '#666', fontSize: 10 }}>{dayjs(note.timestamp).format('DD/MM HH:mm')}</Text>
                            </div>
                        </Space>
                    }
                    extra={
                        <Space size={4}>
                            <Button type="text" size="small" icon={<ShrinkOutlined style={{ color: '#888' }} />} onClick={() => toggleMinimize(note.id)} />
                            <Button type="text" size="small" icon={<DeleteOutlined />} onClick={() => deleteNote(note.id)} danger />
                        </Space>
                    }
                    style={{ 
                        boxShadow: '0 8px 24px rgba(0,0,0,0.4)', 
                        border: '1px solid #333',
                        backgroundColor: '#111',
                        color: '#fff'
                    }}
                    headStyle={{ borderBottom: '1px solid #222', minHeight: 40 }}
                    bodyStyle={{ padding: 12 }}
                    hoverable
                >
                    <Paragraph style={{ margin: 0, fontSize: 13, whiteSpace: 'pre-wrap', color: '#ddd' }}>{note.text}</Paragraph>
                    <div style={{ marginTop: 8, fontSize: 10, color: '#444', borderTop: '1px solid #222', paddingTop: 4 }}>
                        Ref: {note.devName}
                    </div>
                </Card>
                </ConfigProvider>
            </div>
          );
      })}

    </div>
    </>
  );
};
