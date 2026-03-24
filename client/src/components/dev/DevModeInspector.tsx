import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { FloatButton, Modal, Tabs, Typography, Button, Descriptions, Tag, Space, message, Card, Input, Tooltip, Popover, ConfigProvider, theme, Switch, Badge, Row, Col, Segmented, Spin } from 'antd';
import { CopyOutlined, BugOutlined, CloseOutlined, PushpinOutlined, PushpinFilled, DeleteOutlined, ShrinkOutlined, FileTextOutlined, SearchOutlined, CheckOutlined, SyncOutlined, CodeOutlined, DownloadOutlined, UploadOutlined, MoreOutlined, ColumnHeightOutlined, DashOutlined, ClearOutlined, CheckCircleOutlined, CloseCircleOutlined, InfoCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { MousePointer2, Code2, Ruler } from 'lucide-react';

const { Text, Paragraph, Title } = Typography;
const { TextArea } = Input;

// --- Interfaces ---

interface GuideLine {
  id: string;
  type: 'horizontal' | 'vertical';
  position: number;
}

interface BoxModel {
  margin: { top: number; right: number; bottom: number; left: number };
  padding: { top: number; right: number; bottom: number; left: number };
  border: { top: number; right: number; bottom: number; left: number };
  content: { width: number; height: number };
}

type Snapshot = Record<string, string>;

interface InspectData {
  name: string | null;
  id: string | null;
  file: string | null;
  tagName: string;
  classes: string[];
  rect: DOMRect;
  boxModel: BoxModel;
  styles: Snapshot;
  raw: any;
  nodeRefId: string;
  attributes: Record<string, string>;
}

interface DevNote {
  id: string;
  targetSelector?: string;
  devName?: string;
  nodeRefId?: string; 
  text: string;
  author: string; 
  timestamp: number;
  pinned: boolean;
  minimized: boolean;
  position: { x: number; y: number };
  positionMode?: 'fixed' | 'absolute';
  relativePosition?: { x: number; y: number };
  path?: string;
}

const isFixed = (el: HTMLElement): boolean => {
    let current: HTMLElement | null = el;
    while (current && current !== document.body) {
        const style = window.getComputedStyle(current);
        if (style.position === 'fixed' || style.position === 'sticky') return true;
        current = current.parentElement;
    }
    return false;
};

// --- Constants & Helpers ---

const RELEVANT_PROPS_BY_CATEGORY: Record<string, string[]> = {
  Layout: ['display', 'position', 'top', 'right', 'bottom', 'left', 'z-index', 'overflow', 'overflow-x', 'overflow-y', 'flex', 'flex-direction', 'flex-wrap', 'flex-grow', 'flex-shrink', 'flex-basis', 'align-items', 'justify-content', 'align-self', 'justify-self', 'grid-template-columns', 'grid-template-rows', 'gap', 'row-gap', 'column-gap'],
  Spacing: ['margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height', 'box-sizing'],
  Typography: ['font-family', 'font-size', 'font-weight', 'line-height', 'text-align', 'color', 'text-transform', 'text-decoration', 'letter-spacing', 'white-space', 'word-break'],
  Colors: ['color', 'background-color', 'background', 'background-image', 'background-size', 'background-position', 'opacity'],
  Borders: ['border', 'border-width', 'border-style', 'border-color', 'border-radius', 'border-top', 'border-right', 'border-bottom', 'border-left', 'box-shadow', 'outline'],
  Effects: ['transform', 'transition', 'animation', 'cursor', 'pointer-events', 'filter', 'backdrop-filter', 'clip-path', 'mask']
};

const ALL_RELEVANT_PROPS = Object.values(RELEVANT_PROPS_BY_CATEGORY).flat();

const generateDevId = () => `dev-${Math.random().toString(36).substr(2, 9)}`;

const snapshotComputed = (el: HTMLElement): Snapshot => {
    const computed = window.getComputedStyle(el);
    const styles: Snapshot = {};
    for (let i = 0; i < computed.length; i++) {
        const prop = computed[i];
        styles[prop] = computed.getPropertyValue(prop);
    }
    return styles;
};

// --- Theme ---

const darkThemeConfig = {
    token: { 
        colorPrimary: '#ffffff', 
        colorBgBase: '#0B0B0B', 
        colorTextBase: '#ffffff', 
        colorText: '#ffffff',
        colorBorder: '#2A2A2A', 
        colorBgContainer: '#111111', 
        colorBgElevated: '#111111' 
    },
    algorithm: theme.darkAlgorithm,
    components: {
        Modal: { contentBg: '#0B0B0B', headerBg: '#0B0B0B', footerBg: '#0B0B0B', titleFontSize: 16, titleColor: '#ffffff' },
        Button: { defaultBorderColor: '#2A2A2A', defaultBg: 'transparent', defaultColor: '#ffffff' },
        Input: { colorBgContainer: '#111111', colorBorder: '#2A2A2A', colorTextPlaceholder: '#555555' },
        Tabs: { itemColor: '#A0A0A0', itemSelectedColor: '#ffffff', itemHoverColor: '#ffffff', inkBarColor: '#ffffff' },
        Switch: { colorPrimary: '#fa8c16', colorPrimaryHover: '#ff9c6e' },
        Card: { colorBgContainer: '#111111', colorBorderSecondary: '#2A2A2A' },
        Segmented: { itemSelectedBg: '#fa8c16', itemSelectedColor: '#fff', trackBg: '#111', itemColor: '#888' },
        Message: { contentBg: '#000000', colorText: '#ffffff', borderRadius: 8 }
    }
};

// --- Editable Style Properties ---

const EDITABLE_STYLE_GROUPS: { label: string; props: { key: string; label: string; type: 'text' | 'number' | 'color' | 'select'; unit?: string; options?: string[] }[] }[] = [
  {
    label: 'Tipografía',
    props: [
      { key: 'font-size', label: 'Font Size', type: 'text' },
      { key: 'font-weight', label: 'Font Weight', type: 'select', options: ['100', '200', '300', '400', '500', '600', '700', '800', '900'] },
      { key: 'line-height', label: 'Line Height', type: 'text' },
      { key: 'letter-spacing', label: 'Letter Spacing', type: 'text' },
      { key: 'text-align', label: 'Text Align', type: 'select', options: ['left', 'center', 'right', 'justify'] },
      { key: 'color', label: 'Color', type: 'color' },
    ],
  },
  {
    label: 'Dimensiones',
    props: [
      { key: 'width', label: 'Width', type: 'text' },
      { key: 'height', label: 'Height', type: 'text' },
      { key: 'min-width', label: 'Min Width', type: 'text' },
      { key: 'max-width', label: 'Max Width', type: 'text' },
    ],
  },
  {
    label: 'Espaciado',
    props: [
      { key: 'padding', label: 'Padding', type: 'text' },
      { key: 'padding-top', label: 'Padding Top', type: 'text' },
      { key: 'padding-right', label: 'Padding Right', type: 'text' },
      { key: 'padding-bottom', label: 'Padding Bottom', type: 'text' },
      { key: 'padding-left', label: 'Padding Left', type: 'text' },
      { key: 'margin', label: 'Margin', type: 'text' },
      { key: 'margin-top', label: 'Margin Top', type: 'text' },
      { key: 'margin-right', label: 'Margin Right', type: 'text' },
      { key: 'margin-bottom', label: 'Margin Bottom', type: 'text' },
      { key: 'margin-left', label: 'Margin Left', type: 'text' },
      { key: 'gap', label: 'Gap', type: 'text' },
    ],
  },
  {
    label: 'Fondo y Bordes',
    props: [
      { key: 'background-color', label: 'Background', type: 'color' },
      { key: 'border-radius', label: 'Border Radius', type: 'text' },
      { key: 'border', label: 'Border', type: 'text' },
      { key: 'box-shadow', label: 'Box Shadow', type: 'text' },
      { key: 'opacity', label: 'Opacity', type: 'text' },
    ],
  },
  {
    label: 'Layout',
    props: [
      { key: 'display', label: 'Display', type: 'select', options: ['block', 'inline', 'inline-block', 'flex', 'inline-flex', 'grid', 'none'] },
      { key: 'flex-direction', label: 'Flex Direction', type: 'select', options: ['row', 'row-reverse', 'column', 'column-reverse'] },
      { key: 'align-items', label: 'Align Items', type: 'select', options: ['stretch', 'flex-start', 'flex-end', 'center', 'baseline'] },
      { key: 'justify-content', label: 'Justify Content', type: 'select', options: ['flex-start', 'flex-end', 'center', 'space-between', 'space-around', 'space-evenly'] },
    ],
  },
];

interface ElementChangeEntry {
  identifier: string;
  changes: Record<string, { original: string; current: string }>;
}

interface EditStylesTabProps {
  inspectData: InspectData | null;
  selectedElRef: React.MutableRefObject<HTMLElement | null>;
  showToast: (text: string, type: 'info' | 'success' | 'error' | 'guide', icon?: React.ReactNode) => void;
  globalChangesLog: ElementChangeEntry[];
  setGlobalChangesLog: React.Dispatch<React.SetStateAction<ElementChangeEntry[]>>;
}

const buildIdentifierForElement = (el: HTMLElement | null, inspectData: InspectData): string => {
  const testId = inspectData.attributes?.['data-testid'];
  if (testId) return `data-testid="${testId}"`;
  if (inspectData.name) return `[data-dev-name="${inspectData.name}"]`;
  if (inspectData.id) return `${inspectData.tagName}#${inspectData.id}`;

  if (!el) {
    return `${inspectData.tagName}${inspectData.classes.length ? `.${inspectData.classes.slice(0, 2).join('.')}` : ''}`;
  }

  const buildSelector = (node: HTMLElement): string => {
    const tag = node.tagName.toLowerCase();
    const tid = node.getAttribute('data-testid');
    if (tid) return `[data-testid="${tid}"]`;
    if (node.id) return `${tag}#${node.id}`;
    const cls = Array.from(node.classList).filter(c => !c.startsWith('ant-') && c.length < 40).slice(0, 2);
    if (cls.length) return `${tag}.${cls.join('.')}`;
    return tag;
  };

  const parts: string[] = [buildSelector(el)];
  let current: HTMLElement | null = el.parentElement;
  let depth = 0;
  while (current && depth < 4) {
    const tid = current.getAttribute('data-testid');
    const devName = current.getAttribute('data-dev-name');
    if (tid) { parts.unshift(`[data-testid="${tid}"]`); break; }
    if (devName) { parts.unshift(`[data-dev-name="${devName}"]`); break; }
    if (current.id) { parts.unshift(`${current.tagName.toLowerCase()}#${current.id}`); break; }
    const cls = Array.from(current.classList).filter(c => !c.startsWith('ant-') && c.length < 40).slice(0, 2);
    if (cls.length) { parts.unshift(`${current.tagName.toLowerCase()}.${cls.join('.')}`); break; }
    current = current.parentElement;
    depth++;
  }

  return parts.join(' > ');
};

const syncToGlobalLog = (
  identifier: string,
  currentChanges: Record<string, { original: string; current: string }>,
  setLog: React.Dispatch<React.SetStateAction<ElementChangeEntry[]>>
) => {
  const hasChanges = Object.keys(currentChanges).length > 0;
  setLog(prev => {
    const existing = prev.findIndex(e => e.identifier === identifier);
    if (!hasChanges) {
      return existing >= 0 ? prev.filter((_, i) => i !== existing) : prev;
    }
    const cleaned = Object.fromEntries(Object.entries(currentChanges).filter(([, v]) => v.original !== v.current));
    if (Object.keys(cleaned).length === 0) {
      return existing >= 0 ? prev.filter((_, i) => i !== existing) : prev;
    }
    if (existing >= 0) {
      const next = [...prev];
      next[existing] = { identifier, changes: cleaned };
      return next;
    }
    return [...prev, { identifier, changes: cleaned }];
  });
};

const EditStylesTab: React.FC<EditStylesTabProps> = ({ inspectData, selectedElRef, showToast, globalChangesLog, setGlobalChangesLog }) => {
  const [changes, setChanges] = useState<Record<string, { original: string; current: string }>>({});
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({ 'Tipografía': true });
  const currentIdentifierRef = useRef<string>('');

  useEffect(() => {
    if (inspectData && selectedElRef.current) {
      currentIdentifierRef.current = buildIdentifierForElement(selectedElRef.current, inspectData);
    }
    setChanges({});
    setExpandedGroups({ 'Tipografía': true });
  }, [inspectData?.nodeRefId]);

  useEffect(() => {
    if (currentIdentifierRef.current) {
      syncToGlobalLog(currentIdentifierRef.current, changes, setGlobalChangesLog);
    }
  }, [changes]);

  if (!inspectData) return null;

  const el = selectedElRef.current;
  const computed = el ? window.getComputedStyle(el) : null;

  const getOriginalValue = (prop: string): string => {
    return computed?.getPropertyValue(prop) || inspectData.styles?.[prop] || '';
  };

  const getCurrentValue = (prop: string): string => {
    if (changes[prop]) return changes[prop].current;
    return getOriginalValue(prop);
  };

  const applyChange = (prop: string, value: string) => {
    if (!el) return;
    const original = changes[prop]?.original ?? getOriginalValue(prop);
    const camelProp = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    (el.style as any)[camelProp] = value;
    if (value === original) {
      setChanges(prev => {
        const next = { ...prev };
        delete next[prop];
        return next;
      });
    } else {
      setChanges(prev => ({ ...prev, [prop]: { original, current: value } }));
    }
  };

  const revertChange = (prop: string) => {
    if (!el || !changes[prop]) return;
    const camelProp = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    (el.style as any)[camelProp] = '';
    setChanges(prev => {
      const next = { ...prev };
      delete next[prop];
      return next;
    });
  };

  const revertAll = () => {
    if (!el) return;
    Object.keys(changes).forEach(prop => {
      const camelProp = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      (el.style as any)[camelProp] = '';
    });
    setChanges({});
    showToast('Cambios del elemento revertidos', 'info');
  };

  const changesCount = Object.keys(changes).length;

  const toggleGroup = (label: string) => {
    setExpandedGroups(prev => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 420 }}>
      {changesCount > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', marginBottom: 8, borderBottom: '1px solid #222' }}>
          <Space>
            <Badge count={changesCount} style={{ backgroundColor: '#fa8c16' }} />
            <Text style={{ color: '#ccc', fontSize: 12 }}>{changesCount} cambio{changesCount > 1 ? 's' : ''} en este elemento</Text>
          </Space>
          <Button size="small" onClick={revertAll} icon={<SyncOutlined />} style={{ fontSize: 11 }}>Revertir</Button>
        </div>
      )}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {EDITABLE_STYLE_GROUPS.map(group => {
          const expanded = expandedGroups[group.label] ?? false;
          const groupChanges = group.props.filter(p => changes[p.key]);
          return (
            <div key={group.label} style={{ marginBottom: 4 }}>
              <div
                onClick={() => toggleGroup(group.label)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', padding: '6px 4px', borderBottom: '1px solid #222' }}
              >
                <Space>
                  <Text strong style={{ color: '#aaa', fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>{group.label}</Text>
                  {groupChanges.length > 0 && <Badge count={groupChanges.length} style={{ backgroundColor: '#fa8c16' }} size="small" />}
                </Space>
                <span style={{ color: '#555', fontSize: 10 }}>{expanded ? '▼' : '▶'}</span>
              </div>
              {expanded && (
                <div style={{ padding: '4px 0' }}>
                  {group.props.map(prop => {
                    const val = getCurrentValue(prop.key);
                    const isChanged = !!changes[prop.key];
                    return (
                      <div key={prop.key} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 8px', borderBottom: '1px solid #1a1a1a' }}>
                        <Text style={{ color: isChanged ? '#fa8c16' : '#888', fontSize: 11, width: 120, flexShrink: 0 }}>{prop.label}</Text>
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 4 }}>
                          {prop.type === 'color' ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
                              <input
                                type="color"
                                value={(() => {
                                  const v = val;
                                  if (v.startsWith('#')) return v.length <= 7 ? v : v.slice(0, 7);
                                  const m = v.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
                                  if (m) return `#${[m[1], m[2], m[3]].map(n => parseInt(n).toString(16).padStart(2, '0')).join('')}`;
                                  return '#000000';
                                })()}
                                onChange={e => applyChange(prop.key, e.target.value)}
                                style={{ width: 28, height: 24, border: '1px solid #333', borderRadius: 4, background: 'transparent', cursor: 'pointer', padding: 0 }}
                              />
                              <Input
                                size="small"
                                value={val}
                                onChange={e => applyChange(prop.key, e.target.value)}
                                style={{ flex: 1, background: '#111', border: `1px solid ${isChanged ? '#fa8c16' : '#333'}`, color: '#fff', fontSize: 11, height: 24 }}
                              />
                            </div>
                          ) : prop.type === 'select' ? (
                            <select
                              value={val}
                              onChange={e => applyChange(prop.key, e.target.value)}
                              style={{ flex: 1, background: '#111', border: `1px solid ${isChanged ? '#fa8c16' : '#333'}`, color: '#fff', fontSize: 11, height: 24, borderRadius: 4, padding: '0 4px' }}
                            >
                              {prop.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                          ) : (
                            <Input
                              size="small"
                              value={val}
                              onChange={e => applyChange(prop.key, e.target.value)}
                              onPressEnter={e => (e.target as HTMLInputElement).blur()}
                              onKeyDown={e => {
                                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                  const current = (e.target as HTMLInputElement).value;
                                  const match = current.match(/^(-?\d+\.?\d*)(.*)/);
                                  if (match) {
                                    e.preventDefault();
                                    const step = e.shiftKey ? 10 : 1;
                                    const num = parseFloat(match[1]) + (e.key === 'ArrowUp' ? step : -step);
                                    const rounded = Number.isInteger(parseFloat(match[1])) && !e.altKey ? Math.round(num) : parseFloat(num.toFixed(2));
                                    applyChange(prop.key, `${rounded}${match[2]}`);
                                  }
                                }
                              }}
                              style={{ flex: 1, background: '#111', border: `1px solid ${isChanged ? '#fa8c16' : '#333'}`, color: '#fff', fontSize: 11, height: 24 }}
                            />
                          )}
                          {isChanged && (
                            <Tooltip title="Revertir">
                              <Button type="text" size="small" icon={<SyncOutlined style={{ color: '#fa8c16', fontSize: 10 }} />} onClick={() => revertChange(prop.key)} style={{ width: 20, height: 20, padding: 0 }} />
                            </Tooltip>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {changesCount === 0 && globalChangesLog.length === 0 && (
        <div style={{ textAlign: 'center', padding: '16px 0', color: '#555' }}>
          <Text style={{ color: '#555', fontSize: 12 }}>Edita cualquier propiedad para ver cambios en vivo. Los cambios se acumulan entre elementos.</Text>
        </div>
      )}
    </div>
  );
};

const ChangesLogPanel: React.FC<{
  globalChangesLog: ElementChangeEntry[];
  setGlobalChangesLog: React.Dispatch<React.SetStateAction<ElementChangeEntry[]>>;
  showToast: (text: string, type: 'info' | 'success' | 'error' | 'guide', icon?: React.ReactNode) => void;
}> = ({ globalChangesLog, setGlobalChangesLog, showToast }) => {
  if (globalChangesLog.length === 0) return null;

  const totalChanges = globalChangesLog.reduce((sum, e) => sum + Object.keys(e.changes).length, 0);

  const generateFullPrompt = (): string => {
    return globalChangesLog.map(entry => {
      let prompt = `Cambiar estilos del elemento ${entry.identifier}:\n`;
      Object.entries(entry.changes).forEach(([prop, { original, current }]) => {
        prompt += `- ${prop}: ${original} → ${current}\n`;
      });
      return prompt;
    }).join('\n');
  };

  const copyAll = () => {
    const prompt = generateFullPrompt();
    navigator.clipboard.writeText(prompt);
    showToast('Todos los cambios copiados al portapapeles', 'success');
  };

  const removeEntry = (idx: number) => {
    setGlobalChangesLog(prev => prev.filter((_, i) => i !== idx));
  };

  const clearAll = () => {
    setGlobalChangesLog([]);
    showToast('Registro de cambios limpiado', 'info');
  };

  return (
    <div style={{ borderTop: '1px solid #333', marginTop: 8, paddingTop: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <Space>
          <Badge count={totalChanges} style={{ backgroundColor: '#fa8c16' }} />
          <Text strong style={{ color: '#fff', fontSize: 12 }}>Cambios acumulados ({globalChangesLog.length} elemento{globalChangesLog.length > 1 ? 's' : ''})</Text>
        </Space>
        <Space size={4}>
          <Tooltip title="Limpiar todo">
            <Button size="small" type="text" icon={<ClearOutlined style={{ color: '#888', fontSize: 12 }} />} onClick={clearAll} style={{ width: 24, height: 24, padding: 0 }} />
          </Tooltip>
          <Button size="small" type="primary" onClick={copyAll} icon={<CopyOutlined />} style={{ fontSize: 11, background: '#fa8c16', borderColor: '#fa8c16' }}>
            Copiar todo
          </Button>
        </Space>
      </div>
      <div style={{ maxHeight: 200, overflowY: 'auto' }}>
        {globalChangesLog.map((entry, idx) => (
          <div key={idx} style={{ background: '#1a1a1a', borderRadius: 6, padding: '8px 10px', marginBottom: 6, border: '1px solid #2a2a2a' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text style={{ color: '#fa8c16', fontSize: 11, fontFamily: 'monospace', maxWidth: 340, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={entry.identifier}>
                {entry.identifier}
              </Text>
              <Button type="text" size="small" icon={<DeleteOutlined style={{ color: '#666', fontSize: 10 }} />} onClick={() => removeEntry(idx)} style={{ width: 18, height: 18, padding: 0 }} />
            </div>
            {Object.entries(entry.changes).map(([prop, { original, current }]) => (
              <div key={prop} style={{ fontSize: 10, color: '#999', paddingLeft: 4 }}>
                <Text style={{ color: '#888', fontSize: 10 }}>{prop}:</Text>{' '}
                <Text style={{ color: '#666', fontSize: 10, textDecoration: 'line-through' }}>{original}</Text>{' → '}
                <Text style={{ color: '#52c41a', fontSize: 10 }}>{current}</Text>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Sub-components ---

interface ComputedTabProps {
  inspectData: InspectData | null;
  styleSearch: string;
  setStyleSearch: (val: string) => void;
  onlyRelevant: boolean;
  setOnlyRelevant: (val: boolean) => void;
  activeCategory: string | null;
  setActiveCategory: (val: string | null) => void;
  messageApi: any;
}

const ComputedTab: React.FC<ComputedTabProps> = ({ 
  inspectData, 
  styleSearch, 
  setStyleSearch, 
  onlyRelevant, 
  setOnlyRelevant,
  activeCategory,
  setActiveCategory,
  messageApi
}) => {
  const filteredProps = useMemo(() => {
      if (!inspectData) return [];
      
      let props: [string, any][] = Object.entries(inspectData.styles || {});
      
      // Filter Logic
      if (onlyRelevant) {
         props = props.filter(([key]) => ALL_RELEVANT_PROPS.includes(key));
      }
      
      if (activeCategory) {
          const categoryProps = RELEVANT_PROPS_BY_CATEGORY[activeCategory] || [];
          props = props.filter(([key]) => categoryProps.includes(key));
      }
      
      if (styleSearch) {
          props = props.filter(([key]) => key.includes(styleSearch.toLowerCase()));
      }
      
      // Filter out defaults
      if (onlyRelevant) {
          props = props.filter(([key, val]) => {
              if (val === 'none' || val === 'auto' || val === 'normal' || val === '0px' || val === 'rgba(0, 0, 0, 0)' || val === 'static' || key.startsWith('-webkit')) return false;
              return true;
          });
      }

      return props.sort((a, b) => a[0].localeCompare(b[0]));
  }, [inspectData, styleSearch, onlyRelevant, activeCategory]);

  if (!inspectData) return null;

  return (
      <div style={{ display: 'flex', flexDirection: 'column', height: 400 }}>
          <div style={{ display: 'flex', gap: 12, marginBottom: 12, alignItems: 'center' }}>
              <Input 
                  prefix={<SearchOutlined style={{ color: '#555' }} />} 
                  placeholder="Buscar propiedad..." 
                  value={styleSearch} 
                  onChange={e => setStyleSearch(e.target.value)} 
                  style={{ background: '#111', border: '1px solid #333', color: '#fff', flex: 1 }}
              />
              <Space>
                  <span style={{ fontSize: 12, color: '#888' }}>Solo relevantes</span>
                  <Switch size="small" checked={onlyRelevant} onChange={setOnlyRelevant} />
              </Space>
          </div>
          
          <div style={{ marginBottom: 12 }}>
              <Space size={[0, 8]} wrap>
                  <Tag.CheckableTag checked={activeCategory === null} onChange={() => setActiveCategory(null)} style={{ border: '1px solid #333' }}>Todos</Tag.CheckableTag>
                  {Object.keys(RELEVANT_PROPS_BY_CATEGORY).map(cat => (
                      <Tag.CheckableTag key={cat} checked={activeCategory === cat} onChange={(c) => setActiveCategory(c ? cat : null)} style={{ border: '1px solid #333' }}>
                          {cat}
                      </Tag.CheckableTag>
                  ))}
              </Space>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', border: '1px solid #222', borderRadius: 4 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <tbody>
                      {filteredProps.map(([key, val]) => (
                          <tr key={key} style={{ borderBottom: '1px solid #222' }}>
                              <td style={{ padding: '8px 12px', color: '#fa8c16', width: '40%' }}>{key}</td>
                              <td style={{ padding: '8px 12px', color: '#ccc' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                          {(key.includes('color') || key.includes('background')) && (
                                              <div style={{ width: 10, height: 10, background: val as string, border: '1px solid #555' }} />
                                          )}
                                          <span style={{ wordBreak: 'break-all' }}>{val as string}</span>
                                      </div>
                                      <Button 
                                        type="text" 
                                        size="small" 
                                        icon={<CopyOutlined style={{ color: '#555' }} />} 
                                        onClick={() => { navigator.clipboard.writeText(val as string); messageApi.success({ content: 'Valor copiado', duration: 2 }); }} 
                                      />
                                  </div>
                              </td>
                          </tr>
                      ))}
                      {filteredProps.length === 0 && (
                          <tr><td colSpan={2} style={{ padding: 24, textAlign: 'center', color: '#555' }}>No hay propiedades que coincidan</td></tr>
                      )}
                  </tbody>
              </table>
          </div>
      </div>
  );
};


// --- Note Renderer Component ---

const NoteRenderer: React.FC<{ note: DevNote; deleteNote: (id: string) => void; toggleMinimize: (id: string) => void }> = ({ note, deleteNote, toggleMinimize }) => {
    const [pos, setPos] = useState(note.position);
    
    // Update position on scroll/resize if relative position exists
    useEffect(() => {
        if (!note.relativePosition || !note.nodeRefId) return;

        const updatePosition = () => {
            // Find element by nodeRefId (data-dev-id)
            const el = document.querySelector(`[data-dev-id="${note.nodeRefId}"]`);
            if (el) {
                const rect = el.getBoundingClientRect();
                setPos({
                    x: rect.left + (note.relativePosition?.x || 0),
                    y: rect.top + (note.relativePosition?.y || 0)
                });
            } else {
                 // Element not found - maybe scrolled out or page changed. 
                 // For now, keep last known position or fallback to original absolute
                 // Or we could hide it? Let's keep it visible at last known spot to avoid flickering
            }
        };

        // Initial update
        updatePosition();

        // Listeners
        window.addEventListener('scroll', updatePosition, true); // Capture for all scroll containers
        window.addEventListener('resize', updatePosition);
        
        // Also a simple interval to catch layout changes not triggered by events
        const interval = setInterval(updatePosition, 500);

        return () => {
            window.removeEventListener('scroll', updatePosition, true);
            window.removeEventListener('resize', updatePosition);
            clearInterval(interval);
        };
    }, [note.relativePosition, note.nodeRefId]);

    // Render logic (same as before but using `pos` state)
    const posX = pos.x;
    const posY = pos.y;
    // Always fixed if we are calculating relative to viewport (getBoundingClientRect)
    // If we don't have relativePosition (legacy notes), use stored mode
    const posMode = note.relativePosition ? 'fixed' : (note.positionMode || 'absolute');

    if (note.minimized) {
        return (
          <ConfigProvider theme={{ ...darkThemeConfig, token: { ...darkThemeConfig.token, colorBgBase: '#000' } }}>
            <Popover content={<div style={{ maxWidth: 200 }}><div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}><Text strong style={{ color: '#fff' }}>{note.author}</Text><Text type="secondary" style={{ fontSize: 10 }}>{dayjs(note.timestamp).format('HH:mm')}</Text></div><Paragraph ellipsis={{ rows: 2 }} style={{ margin: '8px 0', fontSize: 12, color: '#ccc' }}>{note.text}</Paragraph><Space size="small" style={{ width: '100%', justifyContent: 'space-between', borderTop: '1px solid #222', paddingTop: 8 }}><Button size="small" type="link" onClick={() => toggleMinimize(note.id)} style={{ padding: 0, color: '#fff' }}>Editar</Button><Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={() => deleteNote(note.id)} style={{ padding: 0 }} /></Space></div>} title={null} trigger="hover" overlayStyle={{ zIndex: 100005 }} color="#0B0B0B">
                <div data-dev-ignore="true" onClick={(e) => { e.stopPropagation(); toggleMinimize(note.id); }} style={{ position: posMode, left: posX, top: posY, width: 44, height: 44, borderRadius: '50%', backgroundColor: '#fa8c16', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', cursor: 'pointer', zIndex: 100000, border: '2px solid white', transform: 'translate(-50%, -50%)', pointerEvents: 'auto' }}><FileTextOutlined style={{ fontSize: 20 }} /></div>
            </Popover>
          </ConfigProvider>
        );
    }
    return (
      <div data-dev-ignore="true" style={{ position: posMode, left: posX, top: posY, zIndex: 100000, width: 280, transition: 'all 0.2s ease', transform: 'translate(10px, 10px)', pointerEvents: 'auto' }}>
          <ConfigProvider theme={darkThemeConfig}>
          <Card size="small" title={<Space><PushpinFilled style={{ color: '#fa8c16' }} /><div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}><Text strong style={{ color: '#fff', fontSize: 13 }}>{note.author}</Text><Text style={{ color: '#666', fontSize: 10 }}>{dayjs(note.timestamp).format('DD/MM HH:mm')}</Text></div></Space>} extra={<Space size={4}><Button type="text" size="small" icon={<DeleteOutlined />} onClick={() => deleteNote(note.id)} danger /><Button type="text" size="small" icon={<CloseOutlined style={{ color: '#888' }} />} onClick={() => toggleMinimize(note.id)} /></Space>} style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.4)', border: '1px solid #333', backgroundColor: '#111', color: '#fff' }} headStyle={{ borderBottom: '1px solid #222', minHeight: 40 }} bodyStyle={{ padding: 12 }} hoverable>
              <Paragraph style={{ margin: 0, fontSize: 13, whiteSpace: 'pre-wrap', color: '#ddd' }}>{note.text}</Paragraph>
              <div style={{ marginTop: 8, fontSize: 10, color: '#444', borderTop: '1px solid #222', paddingTop: 4 }}>Ref: {note.devName}</div>
          </Card>
          </ConfigProvider>
      </div>
    );
};

// --- Component ---

export const DevModeInspector: React.FC = () => {
  const location = useLocation();
  const [messageApi, contextHolder] = message.useMessage();
  const [enabled, setEnabled] = useState(false);
  const [inspectData, setInspectData] = useState<InspectData | null>(null);

  const showToast = (text: string, type: 'info' | 'success' | 'error' | 'guide' = 'info', icon?: React.ReactNode) => {
      const key = Math.random().toString();
      let iconNode = icon;
      if (!iconNode) {
          if (type === 'success') iconNode = <CheckCircleOutlined style={{ color: '#52c41a' }} />;
          else if (type === 'error') iconNode = <CloseCircleOutlined style={{ color: '#ff4d4f' }} />;
          else if (type === 'guide') iconNode = <Ruler style={{ color: '#fa8c16' }} size={16} />;
          else iconNode = <InfoCircleOutlined style={{ color: '#fa8c16' }} />;
      }

      messageApi.open({
          key,
          content: (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', minWidth: 240 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {iconNode}
                      <span style={{ color: '#fff', fontSize: 13 }}>{text}</span>
                  </div>
                  <CloseOutlined 
                    style={{ color: '#1890ff', cursor: 'pointer', marginLeft: 16, fontSize: 14 }} 
                    onClick={() => messageApi.destroy(key)} 
                  />
              </div>
          ),
          duration: type === 'guide' ? 5 : 3,
          style: { marginTop: 60 }
      });
  };
  
  // UI States
  const [stylesModalOpen, setStylesModalOpen] = useState(false);
  const [editOnlyModalOpen, setEditOnlyModalOpen] = useState(false);
  const [editModalPos, setEditModalPos] = useState<{ x: number; y: number }>({ x: -1, y: -1 });
  const editModalDragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [altHeld, setAltHeld] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [notes, setNotes] = useState<DevNote[]>([]);
  
  // Guidelines State
  const [guidelines, setGuidelines] = useState<GuideLine[]>([]);
  const [guideMode, setGuideMode] = useState<'horizontal' | 'vertical' | null>(null);
  const [draggingGuide, setDraggingGuide] = useState<{ id: string, type: 'horizontal' | 'vertical', offset: number } | null>(null);
  
  const [mousePos, setMousePos] = useState<{x: number, y: number}>({ x: 0, y: 0 });

  // Selection State
  const [hoveredRect, setHoveredRect] = useState<DOMRect | null>(null);
  const [hoveredEl, setHoveredEl] = useState<HTMLElement | null>(null);
  const [noteCreationPos, setNoteCreationPos] = useState<{x: number, y: number, mode: 'fixed' | 'absolute', relative?: {x: number, y: number}} | null>(null);
  
  // Selection logic ref
  const selectedElRef = useRef<HTMLElement | null>(null);

  // Note creation state
  const [newNoteText, setNewNoteText] = useState('');
  const [newNoteAuthor, setNewNoteAuthor] = useState('');

  // Computed Styles Tab State
  const [styleSearch, setStyleSearch] = useState('');
  const [onlyRelevant, setOnlyRelevant] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  // Global Changes Log
  const [globalChangesLog, setGlobalChangesLog] = useState<ElementChangeEntry[]>([]);

  // Quick Look State
  const [quickLookVisible, setQuickLookVisible] = useState(false);
  const [quickLookData, setQuickLookData] = useState<{
      typography: {
          fontFamily: string;
          fontSize: string;
          fontWeight: string;
          color: string;
      };
      background: string;
      rect: DOMRect;
  } | null>(null);

  useEffect(() => {
    if (!enabled || !hoveredEl || stylesModalOpen || editOnlyModalOpen || noteModalOpen || guideMode) {
        setQuickLookVisible(false);
        return;
    }

    const timer = setTimeout(() => {
        const computed = window.getComputedStyle(hoveredEl);
        setQuickLookData({
            typography: {
                fontFamily: computed.fontFamily,
                fontSize: computed.fontSize,
                fontWeight: computed.fontWeight,
                color: computed.color,
            },
            background: computed.backgroundColor,
            rect: hoveredEl.getBoundingClientRect(),
        });
        setQuickLookVisible(true);
    }, 2000);

    return () => {
        clearTimeout(timer);
        setQuickLookVisible(false);
    };
  }, [hoveredEl, enabled, stylesModalOpen, editOnlyModalOpen, noteModalOpen, guideMode]);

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
    const lastAuthor = localStorage.getItem('dev_mode_last_author');
    if (lastAuthor) setNewNoteAuthor(lastAuthor);
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem('dev_mode_notes', JSON.stringify(notes));
    }
  }, [notes]);

  // --- Inspection Logic ---

  const getElementInfo = (target: HTMLElement): InspectData => {
    // Normalize target
    let el = target;
    if (el.tagName.toLowerCase() === 'path' || el.tagName.toLowerCase() === 'svg') {
        const parent = el.closest('button, a, [role="button"], .ant-btn, .ant-menu-item, [data-dev-name]') as HTMLElement;
        if (parent) el = parent;
    }

    // Assign ID
    let devId = el.getAttribute('data-dev-id');
    if (!devId) {
        devId = generateDevId();
        el.setAttribute('data-dev-id', devId);
    }

    const computed = window.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    
    // Parse Box Model
    const p = (val: string) => parseFloat(val) || 0;
    const boxModel: BoxModel = {
        margin: { top: p(computed.marginTop), right: p(computed.marginRight), bottom: p(computed.marginBottom), left: p(computed.marginLeft) },
        padding: { top: p(computed.paddingTop), right: p(computed.paddingRight), bottom: p(computed.paddingBottom), left: p(computed.paddingLeft) },
        border: { top: p(computed.borderTopWidth), right: p(computed.borderRightWidth), bottom: p(computed.borderBottomWidth), left: p(computed.borderLeftWidth) },
        content: { width: rect.width - p(computed.borderLeftWidth) - p(computed.borderRightWidth) - p(computed.paddingLeft) - p(computed.paddingRight), 
                   height: rect.height - p(computed.borderTopWidth) - p(computed.borderBottomWidth) - p(computed.paddingTop) - p(computed.paddingBottom) }
    };

    // Attributes
    const attributes: Record<string, string> = {};
    Array.from(el.attributes).forEach(attr => {
        attributes[attr.name] = attr.value;
    });

    const styles = snapshotComputed(el);

    return {
        name: el.getAttribute('data-dev-name'),
        id: el.id || null,
        file: el.getAttribute('data-dev-file'),
        tagName: el.tagName.toLowerCase(),
        classes: Array.from(el.classList),
        rect,
        boxModel,
        styles,
        nodeRefId: devId,
        raw: { dataset: el.dataset, attrs: attributes },
        attributes
    };
  };

  // --- Interaction Handlers ---
  
  // Alt/Option key tracking for edit mode cursor
  useEffect(() => {
    if (!enabled) { setAltHeld(false); return; }
    const onKeyDown = (e: KeyboardEvent) => { if (e.altKey) setAltHeld(true); };
    const onKeyUp = (e: KeyboardEvent) => { if (!e.altKey) setAltHeld(false); };
    const onBlur = () => setAltHeld(false);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [enabled]);

  // Alt-held cursor style
  useEffect(() => {
    if (enabled && altHeld) {
      document.body.style.cursor = 'crosshair';
    } else {
      document.body.style.cursor = '';
    }
    return () => { document.body.style.cursor = ''; };
  }, [enabled, altHeld]);

  // Close modals and clear state when disabled
  useEffect(() => {
    if (!enabled) {
        setStylesModalOpen(false);
        setEditOnlyModalOpen(false);
        setNoteModalOpen(false);
        setInspectData(null);
        setHoveredRect(null);
        setHoveredEl(null);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    const handlePointerMove = (e: Event) => {
        if (e instanceof MouseEvent) {
             setMousePos({ x: e.clientX, y: e.clientY });
             if (e.metaKey || e.ctrlKey) {
               setHoveredRect(null); setHoveredEl(null); return;
             }
        }
        const target = e.target as HTMLElement;
        if (target.closest('[data-dev-ignore="true"]') || target.closest('.ant-tooltip') || target.closest('.ant-popover') || target.closest('.ant-modal.dev-mode-modal')) {
             setHoveredRect(null); setHoveredEl(null); return; 
        }

        e.preventDefault(); e.stopPropagation();

        let el = target;
        // Simple normalization for hover overlay
        if (el.tagName.toLowerCase() === 'path' || el.tagName.toLowerCase() === 'svg') {
           const parent = el.closest('button, a, [role="button"], .ant-btn') as HTMLElement;
           if (parent) el = parent;
        }

        const rect = el.getBoundingClientRect();
        setHoveredEl(el);
        setHoveredRect(rect);
    };

    const handlePointerDown = (e: MouseEvent) => {
        // If in guide mode, don't trigger inspector logic
        if (guideMode) return;

        // Only trigger inspection on Left Click
        if (e.button !== 0) return;

        // Allow navigation when Command/Ctrl is held
        if (e.metaKey || e.ctrlKey) return;

        const target = e.target as HTMLElement;
        if (target.closest('[data-dev-ignore="true"]') || target.closest('.ant-tooltip') || target.closest('.ant-popover') || target.closest('.ant-modal.dev-mode-modal')) return;

        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();

        // 1. Capture info immediately
        let el = target;
        // Normalize logic same as getElementInfo
        if (el.tagName.toLowerCase() === 'path' || el.tagName.toLowerCase() === 'svg') {
            const parent = el.closest('button, a, [role="button"], .ant-btn, .ant-menu-item, [data-dev-name]') as HTMLElement;
            if (parent) el = parent;
        }
        
        selectedElRef.current = el;

        // 2. Set Data
        const info = getElementInfo(el);
        setInspectData(info);
        
        // 3. Alt/Option held → open edit-only modal, otherwise inspector
        if (e.altKey) {
            setEditOnlyModalOpen(true);
        } else {
            setStylesModalOpen(true);
        }
    };

    const handleContextMenu = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        // Check if we are clicking on the DevTools UI itself (like the toggle or modal)
        if (target.closest('[data-dev-ignore="true"]') || target.closest('.ant-tooltip') || target.closest('.ant-popover') || target.closest('.ant-modal.dev-mode-modal')) return;

        // Force prevent default immediately to stop browser menu
        e.preventDefault(); 
        e.stopPropagation(); 
        e.stopImmediatePropagation();

        // Coordinates
        setNoteCreationPos({ x: e.pageX, y: e.pageY, mode: 'absolute' });

        // Normalize target for note context
        let el = target;
        // Prefer element with data-dev-id, otherwise use closest useful element
        const devIdEl = el.closest('[data-dev-id]') as HTMLElement;
        if (devIdEl) {
            el = devIdEl;
        } else {
             const parent = el.closest('button, a, [role="button"], .ant-btn, .ant-menu-item, [data-dev-name]') as HTMLElement;
             if (parent) el = parent;
        }

        const info = getElementInfo(el);
        setInspectData(info);
        
        const fixed = isFixed(el);
        const rect = el.getBoundingClientRect();
        
        // Calculate relative position to the element's top-left
        // Note: clientX/Y are relative to viewport. rect.left/top are relative to viewport.
        const relativeX = e.clientX - rect.left;
        const relativeY = e.clientY - rect.top;

        setNoteCreationPos({ 
            x: fixed ? e.clientX : e.pageX, 
            y: fixed ? e.clientY : e.pageY,
            mode: fixed ? 'fixed' : 'absolute',
            relative: { x: relativeX, y: relativeY }
        });

        setNoteModalOpen(true);
        
        return false;
    };

    const handleBlocking = (e: Event) => {
         // Allow context menu interactions to pass through to our handler
         if (e.type === 'contextmenu') return;
         
         // Allow right clicks to pass through (so contextmenu fires)
         if (e instanceof MouseEvent && e.button === 2) return;

         // Allow navigation when Command/Ctrl is held
         if (e instanceof MouseEvent && (e.metaKey || e.ctrlKey)) return;

         if (!((e.target as HTMLElement).closest('[data-dev-ignore="true"]'))) {
             e.preventDefault(); e.stopPropagation();
         }
    };

    document.addEventListener('pointermove', handlePointerMove, true);
    document.addEventListener('pointerdown', handlePointerDown, true); 
    document.addEventListener('contextmenu', handleContextMenu, true); // Capture phase is critical
    document.addEventListener('mousedown', handleBlocking, true);
    document.addEventListener('click', handleBlocking, true);

    return () => {
        document.removeEventListener('pointermove', handlePointerMove, true);
        document.removeEventListener('pointerdown', handlePointerDown, true);
        document.removeEventListener('contextmenu', handleContextMenu, true);
        document.removeEventListener('mousedown', handleBlocking, true);
        document.removeEventListener('click', handleBlocking, true);
    };
  }, [enabled, guideMode]);

  // --- Guide Mode Logic ---

  useEffect(() => {
    if (!guideMode) return;

    const handleGuideClick = (e: MouseEvent) => {
        // If dragging, don't create new guide
        if (draggingGuide) return;

        e.preventDefault(); e.stopPropagation();
        
        const target = e.target as HTMLElement;
        // Check if clicking on existing guide (using data attribute)
        if (target.closest('[data-guide-id]')) return;

        // Ignore clicks on DevTools UI (except the overlay itself if it blocks?)
        if (target.closest('.ant-popover') || target.closest('.ant-modal') || target.closest('.dev-mode-toggle') || target.closest('[data-dev-ignore="true"]')) {
             return;
        }

        const pos = guideMode === 'horizontal' ? e.clientY : e.clientX;
        setGuidelines(prev => [...prev, { id: generateDevId(), type: guideMode, position: pos }]);
    };

    const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
            setGuideMode(null);
            showToast('Modo guías desactivado', 'info');
        }
    };
    
    const handleGlobalMouseMove = (e: MouseEvent) => {
        if (draggingGuide) {
            e.preventDefault();
            const newPos = draggingGuide.type === 'horizontal' 
                ? e.clientY - draggingGuide.offset 
                : e.clientX - draggingGuide.offset;
            
            setGuidelines(prev => prev.map(g => g.id === draggingGuide.id ? { ...g, position: newPos } : g));
        }
    };

    const handleGlobalMouseUp = () => {
        if (draggingGuide) {
            setDraggingGuide(null);
        }
    };

    document.addEventListener('click', handleGuideClick, true);
    document.addEventListener('keydown', handleEscape, true);
    document.addEventListener('mousemove', handleGlobalMouseMove, true);
    document.addEventListener('mouseup', handleGlobalMouseUp, true);
    
    return () => {
        document.removeEventListener('click', handleGuideClick, true);
        document.removeEventListener('keydown', handleEscape, true);
        document.removeEventListener('mousemove', handleGlobalMouseMove, true);
        document.removeEventListener('mouseup', handleGlobalMouseUp, true);
    };
  }, [guideMode, draggingGuide]); // Add draggingGuide dependency

  // --- Notes Logic ---

  const addNote = () => {
      if (!inspectData || !noteCreationPos) return;
      if (!newNoteAuthor.trim()) { showToast('El nombre es obligatorio', 'error'); return; }
      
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
          position: { x: noteCreationPos.x, y: noteCreationPos.y },
          positionMode: noteCreationPos.mode,
          relativePosition: noteCreationPos.relative,
          path: location.pathname
      };
      
      setNotes(prev => [...prev, note]);
      localStorage.setItem('dev_mode_last_author', newNoteAuthor);
      setNoteModalOpen(false);
      setNewNoteText('');
      setNoteCreationPos(null);
      showToast('Nota creada', 'success');
  };

  const deleteNote = (id: string) => setNotes(prev => prev.filter(n => n.id !== id));
  const toggleMinimize = (id: string) => setNotes(prev => prev.map(n => n.id === id ? { ...n, minimized: !n.minimized } : n));

  const exportNotes = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(notes, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `prototipo_notas_${dayjs().format('YYYY-MM-DD_HHmm')}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    showToast('Notas exportadas correctamente', 'success');
  };

  const importNotes = (e: React.ChangeEvent<HTMLInputElement>) => {
      const fileReader = new FileReader();
      if (e.target.files && e.target.files[0]) {
          fileReader.readAsText(e.target.files[0], "UTF-8");
          fileReader.onload = (event) => {
            try {
                if (event.target?.result) {
                    const importedNotes = JSON.parse(event.target.result as string);
                    if (Array.isArray(importedNotes)) {
                        // Merge avoiding duplicates by ID
                        setNotes(prev => {
                            const existingIds = new Set(prev.map(n => n.id));
                            const newNotes = importedNotes.filter((n: any) => !existingIds.has(n.id));
                            return [...prev, ...newNotes];
                        });
                        showToast(`Se importaron ${importedNotes.length} notas`, 'success');
                    }
                }
            } catch (error) {
                showToast('Error al leer el archivo JSON', 'error');
            }
          };
      }
      // Reset input
      e.target.value = '';
  };

  // --- Renderers ---

  const renderGuidelines = () => {
      if (!enabled) return null;
      
      return (
          <>
             {guidelines.map(g => (
                 <div 
                    key={g.id}
                    data-guide-id={g.id}
                    onMouseDown={(e) => {
                        e.stopPropagation();
                        // Prevent click propagation to not create a new guide immediately?
                        // Actually handleGuideClick is on document, so stopPropagation works.
                        setDraggingGuide({ 
                            id: g.id, 
                            type: g.type, 
                            offset: g.type === 'horizontal' ? e.clientY - g.position : e.clientX - g.position 
                        });
                    }}
                    style={{
                        position: 'fixed',
                        top: g.type === 'horizontal' ? g.position : 0,
                        left: g.type === 'vertical' ? g.position : 0,
                        width: g.type === 'horizontal' ? '100vw' : 1,
                        height: g.type === 'vertical' ? '100vh' : 1,
                        backgroundColor: '#ff4d4f', // Red
                        pointerEvents: 'auto', // Allow interaction
                        zIndex: 2147483640,
                        cursor: g.type === 'horizontal' ? 'row-resize' : 'col-resize',
                    }}
                 >
                    {/* Label */}
                    <div style={{
                        position: 'absolute',
                        top: g.type === 'horizontal' ? 0 : 8,
                        left: g.type === 'vertical' ? 0 : 8,
                        background: '#ff4d4f',
                        color: '#fff',
                        fontSize: 10,
                        padding: '2px 6px',
                        borderRadius: 4,
                        whiteSpace: 'nowrap',
                        pointerEvents: 'none', // Let click pass through to line handler
                        transform: g.type === 'horizontal' ? 'translateY(-50%)' : 'translateX(-50%)'
                    }}>
                        {Math.round(g.position)}px
                    </div>
                 </div>
             ))}
             {/* Preview */}
             {guideMode && !draggingGuide && (
                 <div 
                    style={{
                        position: 'fixed',
                        top: guideMode === 'horizontal' ? mousePos.y : 0,
                        left: guideMode === 'vertical' ? mousePos.x : 0,
                        width: guideMode === 'horizontal' ? '100vw' : 1,
                        height: guideMode === 'vertical' ? '100vh' : 1,
                        backgroundColor: '#ff4d4f',
                        pointerEvents: 'none',
                        zIndex: 2147483645,
                        borderStyle: 'dashed',
                        borderColor: '#ff4d4f',
                        borderWidth: 0,
                        borderTopWidth: guideMode === 'horizontal' ? 1 : 0,
                        borderLeftWidth: guideMode === 'vertical' ? 1 : 0,
                    }}
                 />
             )}
          </>
      );
  };

  const renderHoverOverlay = () => {
      if (!enabled || !hoveredEl || !hoveredRect || stylesModalOpen || editOnlyModalOpen) return null; // Hide overlay if modal is open
      
      const computed = window.getComputedStyle(hoveredEl);
      const p = (v: string) => parseFloat(v) || 0;
      
      const box = {
          mt: p(computed.marginTop), mr: p(computed.marginRight), mb: p(computed.marginBottom), ml: p(computed.marginLeft),
          pt: p(computed.paddingTop), pr: p(computed.paddingRight), pb: p(computed.paddingBottom), pl: p(computed.paddingLeft),
          bt: p(computed.borderTopWidth), br: p(computed.borderRightWidth), bb: p(computed.borderBottomWidth), bl: p(computed.borderLeftWidth),
      };
      const rect = hoveredRect;

      const baseStyle: React.CSSProperties = { position: 'fixed', pointerEvents: 'none', zIndex: 99990 };

      return (
          <>
             {/* Margin (Orange) */}
             <div style={{ ...baseStyle, top: rect.top - box.mt, left: rect.left - box.ml, width: rect.width + box.ml + box.mr, height: rect.height + box.mt + box.mb, border: '1px dashed #f57c00', backgroundColor: 'rgba(245, 124, 0, 0.2)', zIndex: 99980 }} />
             {/* Border (Implicit/Grey) */}
             <div style={{ ...baseStyle, top: rect.top, left: rect.left, width: rect.width, height: rect.height, border: `${box.bt}px solid rgba(150, 150, 150, 0.4)`, borderRightWidth: box.br, borderBottomWidth: box.bb, borderLeftWidth: box.bl, zIndex: 99981 }} />
             {/* Padding (Green) */}
             <div style={{ ...baseStyle, top: rect.top + box.bt, left: rect.left + box.bl, width: rect.width - box.bl - box.br, height: rect.height - box.bt - box.bb, borderTop: `${box.pt}px solid rgba(76, 175, 80, 0.3)`, borderRight: `${box.pr}px solid rgba(76, 175, 80, 0.3)`, borderBottom: `${box.pb}px solid rgba(76, 175, 80, 0.3)`, borderLeft: `${box.pl}px solid rgba(76, 175, 80, 0.3)`, zIndex: 99982 }} />
             {/* Content (Blue) */}
             <div style={{ ...baseStyle, top: rect.top + box.bt + box.pt, left: rect.left + box.bl + box.pl, width: rect.width - box.bl - box.br - box.pl - box.pr, height: rect.height - box.bt - box.bb - box.pt - box.pb, backgroundColor: 'rgba(33, 150, 243, 0.3)', zIndex: 99983 }} />
             
             {/* Tooltip */}
             <div style={{ position: 'fixed', top: rect.top - 36 < 0 ? rect.bottom + 10 : rect.top - 36, left: rect.left, background: '#1f1f1f', border: '1px solid #333', color: '#e0e0e0', padding: '4px 8px', borderRadius: 4, fontSize: 11, fontFamily: 'monospace', zIndex: 100000, pointerEvents: 'none', whiteSpace: 'nowrap', boxShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>
                 <span style={{color: '#999'}}>{hoveredEl.tagName.toLowerCase()} </span>
                 <span style={{color: '#fff', fontWeight: 600}}>{Math.round(rect.width)} × {Math.round(rect.height)}</span>
                 {box.mt+box.mr+box.mb+box.ml > 0 && <span style={{color: '#f57c00', marginLeft: 8}}> M: {box.mt}</span>}
                 {box.pt+box.pr+box.pb+box.pl > 0 && <span style={{color: '#81c784', marginLeft: 8}}> P: {box.pt}</span>}
             </div>
          </>
      );
  };

  const renderSummaryTab = () => {
      if (!inspectData) return null;
      // Use Hover snapshot for visual summary
      const styles = inspectData.styles || {};
      const { name, tagName, id, classes, rect, boxModel, attributes } = inspectData;
      
      return (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {/* Identity */}
              <Card size="small" title="Identidad" bordered={false} style={{ background: '#1a1a1a', border: '1px solid #333' }} headStyle={{ borderBottom: '1px solid #333', color: '#888', fontSize: 12 }}>
                  <Space direction="vertical" style={{ width: '100%' }} size={4}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>Dev Name</Text>
                          <Text style={{ color: name ? '#fff' : '#555', fontFamily: 'monospace' }}>{name || '—'}</Text>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>Tag</Text>
                          <Tag color="purple" style={{ margin: 0 }}>{tagName}</Tag>
                      </div>
                      {id && (
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Text type="secondary" style={{ fontSize: 12 }}>ID</Text>
                              <Text copyable style={{ color: '#fa8c16' }}>#{id}</Text>
                          </div>
                      )}
                      {classes.length > 0 && (
                        <div style={{ marginTop: 4 }}>
                            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Clases</Text>
                            <Space size={[4, 4]} wrap>
                                {classes.map(c => <Tag key={c} bordered={false} style={{ background: '#222', color: '#ccc', margin: 0 }}>.{c}</Tag>)}
                            </Space>
                        </div>
                      )}
                  </Space>
              </Card>

              {/* Dimensions */}
              <Card size="small" title="Dimensiones y Posición" bordered={false} style={{ background: '#1a1a1a', border: '1px solid #333' }} headStyle={{ borderBottom: '1px solid #333', color: '#888', fontSize: 12 }}>
                   <Space direction="vertical" style={{ width: '100%' }} size={4}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>Size</Text>
                          <Text style={{ color: '#fff' }}>{Math.round(rect.width)} × {Math.round(rect.height)} <span style={{ color: '#555' }}>px</span></Text>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>Display</Text>
                          <Text style={{ color: '#fff' }}>{styles.display}</Text>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>Position</Text>
                          <Text style={{ color: '#fff' }}>{styles.position}</Text>
                      </div>
                      {styles['z-index'] !== 'auto' && (
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Text type="secondary" style={{ fontSize: 12 }}>Z-Index</Text>
                              <Text style={{ color: '#fa8c16' }}>{styles['z-index']}</Text>
                          </div>
                      )}
                   </Space>
              </Card>

              {/* Typography */}
              <Card size="small" title="Tipografía" bordered={false} style={{ background: '#1a1a1a', border: '1px solid #333' }} headStyle={{ borderBottom: '1px solid #333', color: '#888', fontSize: 12 }}>
                  <Space direction="vertical" style={{ width: '100%' }} size={4}>
                      <Text style={{ color: '#fff', fontSize: 16 }}>{styles['font-family']?.split(',')[0].replace(/['"]/g, '')}</Text>
                      <Space split={<span style={{ color: '#444' }}>|</span>}>
                          <Text style={{ color: '#aaa' }}>{styles['font-size']}</Text>
                          <Text style={{ color: '#aaa' }}>{styles['font-weight']}</Text>
                          <Text style={{ color: '#aaa' }}>LH: {styles['line-height']}</Text>
                      </Space>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                          <div style={{ width: 16, height: 16, borderRadius: 4, background: styles.color, border: '1px solid #444' }} />
                          <Text style={{ color: '#fff' }}>{styles.color}</Text>
                      </div>
                  </Space>
              </Card>

              {/* Colors & Borders */}
              <Card size="small" title="Estilos Visuales" bordered={false} style={{ background: '#1a1a1a', border: '1px solid #333' }} headStyle={{ borderBottom: '1px solid #333', color: '#888', fontSize: 12 }}>
                   <Space direction="vertical" style={{ width: '100%' }} size={4}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>Background</Text>
                          <Space>
                            <div style={{ width: 12, height: 12, borderRadius: 2, background: styles['background-color'], border: '1px solid #444' }} />
                            <Text style={{ color: '#fff', fontSize: 12 }}>{styles['background-color'] === 'rgba(0, 0, 0, 0)' ? 'Transparent' : styles['background-color']}</Text>
                          </Space>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>Radius</Text>
                          <Text style={{ color: '#fff' }}>{styles['border-radius']}</Text>
                      </div>
                      {styles['box-shadow'] !== 'none' && (
                           <div style={{ marginTop: 4 }}>
                              <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Shadow</Text>
                              <Text ellipsis style={{ color: '#aaa', fontSize: 11 }}>{styles['box-shadow']}</Text>
                           </div>
                      )}
                   </Space>
              </Card>
          </div>
      );
  };

  const renderBoxModelTab = () => {
      if (!inspectData) return null;
      const { margin: m, border: b, padding: p, content: c } = inspectData.boxModel;
      const styles = inspectData.styles || {};

      const BoxLayer = ({ name, color, bg, children, values }: any) => (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: bg, border: `1px solid ${color}`, borderRadius: 2, padding: 4, position: 'relative', width: '100%', height: '100%', justifyContent: 'center' }}>
               <div style={{ position: 'absolute', top: 2, left: 4, fontSize: 9, color: 'rgba(255,255,255,0.5)' }}>{name}</div>
               <div style={{ position: 'absolute', top: 2, left: '50%', transform: 'translateX(-50%)', fontSize: 10, color }}>{values.top}</div>
               <div style={{ position: 'absolute', bottom: 2, left: '50%', transform: 'translateX(-50%)', fontSize: 10, color }}>{values.bottom}</div>
               <div style={{ position: 'absolute', top: '50%', left: 4, transform: 'translateY(-50%)', fontSize: 10, color }}>{values.left}</div>
               <div style={{ position: 'absolute', top: '50%', right: 4, transform: 'translateY(-50%)', fontSize: 10, color }}>{values.right}</div>
               <div style={{ padding: 16, width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                   {children}
               </div>
          </div>
      );

      return (
          <div style={{ height: 350, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
              <div style={{ width: 400, height: 260 }}>
                  <BoxLayer name="margin" color="#f57c00" bg="rgba(245, 124, 0, 0.1)" values={m}>
                      <BoxLayer name="border" color="#9e9e9e" bg="rgba(158, 158, 158, 0.1)" values={b}>
                          <BoxLayer name="padding" color="#4caf50" bg="rgba(76, 175, 80, 0.1)" values={p}>
                               <div style={{ width: '100%', height: '100%', background: 'rgba(33, 150, 243, 0.2)', border: '1px solid #2196f3', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12 }}>
                                   {Math.round(c.width)} × {Math.round(c.height)}
                               </div>
                          </BoxLayer>
                      </BoxLayer>
                  </BoxLayer>
              </div>
              <Space>
                  {styles.gap !== 'normal' && styles.gap !== '0px' && <Tag color="blue">gap: {styles.gap}</Tag>}
                  {styles.display === 'flex' && <Tag>flex</Tag>}
                  {styles.display === 'grid' && <Tag>grid</Tag>}
              </Space>
          </div>
      );
  };

  // --- Theme ---

  return (
    <ConfigProvider theme={darkThemeConfig}>
      {contextHolder}
      <div 
        className="dev-mode-system" 
        data-dev-ignore="true"
        style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 2147483647, // Max Z-Index for the container
            pointerEvents: 'none', // Allow clicks to pass through
            overflow: 'visible' // Ensure popovers aren't clipped
        }}
    >
      {/* 1) Toggle Switch Container */}
      <div 
        className="dev-mode-toggle-container"
        style={{ 
          position: 'fixed', 
          bottom: 24, 
          right: 0, 
          zIndex: 2147483647,
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          pointerEvents: 'auto',
          flexDirection: 'row-reverse',
          transform: 'translateX(calc(100% - 8px))',
          transition: 'transform 0.3s ease',
          paddingRight: 24,
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = 'translateX(0)'; }}
        onMouseLeave={(e) => { if (!enabled) (e.currentTarget as HTMLElement).style.transform = 'translateX(calc(100% - 8px))'; }}
        data-dev-ignore="true"
      >
        {/* Tools Menu Button (Integrated) */}
          <div style={{
              width: enabled ? 52 : 0,
              opacity: enabled ? 1 : 0,
              transform: enabled ? 'scale(1)' : 'scale(0.5)',
              transformOrigin: 'center right',
              transition: 'all 0.3s cubic-bezier(0.4, 0.0, 0.2, 1)',
              overflow: 'hidden',
              pointerEvents: enabled ? 'auto' : 'none',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
          }}>
        <ConfigProvider theme={darkThemeConfig}>
            <Popover 
                content={
                    <div data-dev-ignore="true" style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 200, pointerEvents: 'auto' }}>
                        
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 4, borderBottom: '1px solid #333', marginBottom: 4 }}>
                             <div style={{ fontSize: 12, fontWeight: 600, color: '#888' }}>Guías</div>
                             <Space size={2}>
                                <Tooltip title="Guía Horizontal" zIndex={2147483647}>
                                    <Button 
                                        type="text" 
                                        size="small" 
                                        icon={<DashOutlined />} 
                                        onClick={() => { setGuideMode('horizontal'); setNoteModalOpen(false); showToast('Horizontal Guide Mode — Click anywhere to place', 'guide'); }} 
                                        style={{ color: guideMode === 'horizontal' ? '#fa8c16' : '#fff' }}
                                    />
                                </Tooltip>
                                <Tooltip title="Guía Vertical" zIndex={2147483647}>
                                    <Button 
                                        type="text" 
                                        size="small" 
                                        icon={<ColumnHeightOutlined />} 
                                        onClick={() => { setGuideMode('vertical'); setNoteModalOpen(false); showToast('Vertical Guide Mode — Click anywhere to place', 'guide'); }} 
                                        style={{ color: guideMode === 'vertical' ? '#fa8c16' : '#fff' }}
                                    />
                                </Tooltip>
                                <Tooltip title="Borrar Guías" zIndex={2147483647}>
                                    <Button 
                                        type="text" 
                                        size="small" 
                                        danger 
                                        icon={<ClearOutlined />} 
                                        onClick={() => { setGuidelines([]); showToast('Guías eliminadas', 'success'); }} 
                                    />
                                </Tooltip>
                             </Space>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 4, borderBottom: '1px solid #333', marginBottom: 4 }}>
                             <div style={{ fontSize: 12, fontWeight: 600, color: '#888' }}>Notas</div>
                             <Space size={2}>
                                <Tooltip title="Importar Notas" zIndex={2147483647}>
                                    <Button 
                                        type="text" 
                                        size="small" 
                                        icon={<UploadOutlined />} 
                                        onClick={() => document.getElementById('import-notes-input')?.click()} 
                                        style={{ color: '#fff' }}
                                    />
                                </Tooltip>
                                <Tooltip title="Exportar Notas" zIndex={2147483647}>
                                    <Button 
                                        type="text" 
                                        size="small" 
                                        icon={<DownloadOutlined />} 
                                        onClick={exportNotes} 
                                        style={{ color: '#fff' }}
                                    />
                                </Tooltip>
                                <Tooltip title="Borrar Todo" zIndex={2147483647}>
                                    <Button 
                                        type="text" 
                                        size="small" 
                                        danger 
                                        icon={<DeleteOutlined />} 
                                        onClick={() => { 
                                            if(window.confirm('¿Borrar todas las notas?')) { setNotes([]); showToast('Notas eliminadas', 'success'); }
                                        }} 
                                    />
                                </Tooltip>
                             </Space>
                        </div>
                        
                        <div style={{ fontSize: 10, color: '#666', textAlign: 'center', marginTop: 0 }}>
                            {notes.length} notas guardadas
                        </div>
                    </div>
                } 
                title="Herramientas" 
                trigger="click"
                placement="topRight"
                overlayStyle={{ zIndex: 2147483640 }}
            >
                <div 
                    data-dev-ignore="true"
                    style={{
                        width: 52, 
                        height: 52,
                        borderRadius: '50%',
                        backgroundColor: '#111',
                        border: '1px solid rgba(255,255,255,0.2)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                        pointerEvents: 'auto'
                    }}
                >
                    <MoreOutlined style={{ fontSize: 24 }} />
                </div>
            </Popover>
            <input 
                type="file" 
                id="import-notes-input" 
                style={{ display: 'none' }} 
                accept=".json" 
                onChange={importNotes} 
            />
        </ConfigProvider>
          </div>

        {/* Toggle Switch */}
        <div 
          style={{ 
            height: 52, 
            width: 104, // Compact: 4 (padding) + 44 (thumb) + 8 (gap) + 44 (thumb) + 4 (padding) = 104 approx
            background: '#111',
            borderRadius: 9999,
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            padding: 4,
            cursor: 'pointer',
            border: '1px solid rgba(255,255,255,0.2)',
            position: 'relative',
            zIndex: 2
          }} 
          className="dev-mode-toggle"
          onClick={() => setEnabled(!enabled)}
          role="switch"
          aria-checked={enabled}
        >
          {/* Thumb */}
          <div style={{
              position: 'absolute',
              left: 4,
              width: 44, // Round thumb
              height: 44,
              background: '#fff',
              borderRadius: '50%',
              transition: 'transform 0.3s cubic-bezier(0.4, 0.0, 0.2, 1)',
              transform: enabled ? 'translateX(50px)' : 'translateX(0)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              zIndex: 0
          }} />

          {/* Left Icon (Cursor/Nav) */}
          <div style={{
              width: 44,
              height: 44,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1,
              color: enabled ? '#666' : '#000',
              transition: 'color 0.3s',
              marginRight: 6
          }}>
              <MousePointer2 size={20} strokeWidth={2.5} />
          </div>

          {/* Right Icon (Code/Dev) */}
          <div style={{
              width: 44,
              height: 44,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1,
              color: enabled ? '#000' : '#666',
              transition: 'color 0.3s'
          }}>
              <Code2 size={20} strokeWidth={2.5} />
          </div>
        </div>

      </div>

      {/* 2) Hover Overlay */}
      {renderHoverOverlay()}

      {/* 2b) Selected Element Marker (for edit-only modal) */}
      {editOnlyModalOpen && selectedElRef.current && (() => {
        const el = selectedElRef.current!;
        const rect = el.getBoundingClientRect();
        return (
          <div style={{
            position: 'fixed',
            top: rect.top - 2,
            left: rect.left - 2,
            width: rect.width + 4,
            height: rect.height + 4,
            border: '2px solid #fa8c16',
            borderRadius: 4,
            pointerEvents: 'none',
            zIndex: 99999,
            boxShadow: '0 0 0 4px rgba(250, 140, 22, 0.15)',
          }}>
            <div style={{
              position: 'absolute',
              top: -22,
              left: 0,
              background: '#fa8c16',
              color: '#fff',
              fontSize: 10,
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: '4px 4px 0 0',
              whiteSpace: 'nowrap',
              fontFamily: 'monospace',
            }}>
              {el.tagName.toLowerCase()}
              {el.id ? `#${el.id}` : ''}
              {el.getAttribute('data-testid') ? ` [${el.getAttribute('data-testid')}]` : ''}
              <span style={{ opacity: 0.7, marginLeft: 6 }}>{Math.round(rect.width)}×{Math.round(rect.height)}</span>
            </div>
          </div>
        );
      })()}

      {/* Quick Look Popover */}
      {quickLookVisible && quickLookData && (
         <ConfigProvider theme={darkThemeConfig}>
          <Popover
            content={
              <div style={{ width: 250 }}>
                 <Descriptions 
                    title={<span style={{ color: '#fff' }}>Estilos Rápidos</span>} 
                    size="small" 
                    column={1} 
                    contentStyle={{ fontSize: 12, color: '#ffffff' }} 
                    labelStyle={{ fontSize: 12, color: '#d9d9d9' }}
                 >
                    <Descriptions.Item label="Font"><span style={{ wordBreak: 'break-word', color: '#ffffff' }}>{quickLookData.typography.fontFamily}</span></Descriptions.Item>
                    <Descriptions.Item label="Size"><span style={{ color: '#ffffff' }}>{quickLookData.typography.fontSize} ({quickLookData.typography.fontWeight})</span></Descriptions.Item>
                    <Descriptions.Item label="Color">
                        <Space>
                            <div style={{ width: 12, height: 12, background: quickLookData.typography.color, border: '1px solid #555' }} />
                            <span style={{ wordBreak: 'break-all', color: '#ffffff' }}>{quickLookData.typography.color}</span>
                        </Space>
                    </Descriptions.Item>
                    <Descriptions.Item label="Bg">
                        <Space>
                            <div style={{ width: 12, height: 12, background: quickLookData.background, border: '1px solid #555' }} />
                            <span style={{ wordBreak: 'break-all', color: '#ffffff' }}>{quickLookData.background}</span>
                        </Space>
                    </Descriptions.Item>
                 </Descriptions>
              </div>
            }
            title={null}
            open={true}
            placement="rightTop"
            overlayStyle={{ zIndex: 100001 }}
            color="#111"
            getPopupContainer={(triggerNode) => triggerNode.parentElement || document.body}
          >
            <div
              style={{
                position: 'fixed',
                left: quickLookData.rect.left,
                top: quickLookData.rect.top,
                width: quickLookData.rect.width,
                height: quickLookData.rect.height,
                pointerEvents: 'none',
                zIndex: 99990
              }}
            />
          </Popover>
         </ConfigProvider>
      )}
      {renderGuidelines()}

      <ConfigProvider theme={darkThemeConfig}>
          {/* 3) Inspector Modal */}
          <Modal
            className="dev-mode-modal"
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', paddingRight: 32 }}>
                  <Space>
                      <BugOutlined />
                      <span>Inspector</span>
                      {inspectData?.name ? (
                          <Tag color="#333" style={{ color: '#fff', border: '1px solid #444' }}>{inspectData.name}</Tag>
                      ) : inspectData ? (
                          <Text code style={{ background: '#222', color: '#aaa', fontSize: 12 }}>
                              {inspectData.tagName}{inspectData.id ? `#${inspectData.id}` : ''}
                          </Text>
                      ) : null}
                  </Space>
                  {inspectData && (
                      <Space>
                           <Tooltip title="Copiar Selector"><Button size="small" icon={<SearchOutlined />} onClick={() => { navigator.clipboard.writeText(`${inspectData.tagName}${inspectData.id ? `#${inspectData.id}` : ''}${inspectData.classes.length ? `.${inspectData.classes.join('.')}` : ''}`); showToast('Selector copiado', 'success'); }} /></Tooltip>
                           <Tooltip title="Copiar JSON"><Button size="small" icon={<FileTextOutlined />} onClick={() => { navigator.clipboard.writeText(JSON.stringify(inspectData, null, 2)); showToast('JSON copiado', 'success'); }} /></Tooltip>
                      </Space>
                  )}
              </div>
            }
            open={stylesModalOpen}
            onCancel={() => setStylesModalOpen(false)}
            footer={null}
            width={750}
            maskClosable={true}
            maskStyle={{ backdropFilter: 'blur(2px)', pointerEvents: 'auto' }} // BLOCK POINTER EVENTS
            data-dev-ignore="true"
            zIndex={100002}
            centered
            className="dev-mode-modal-dark"
          >
            <div data-dev-ignore="true" style={{ minHeight: 400 }}>
            {inspectData && (
              <Tabs items={[
                { key: 'summary', label: 'Resumen', children: renderSummaryTab() },
                { key: 'edit', label: '✏️ Editar', children: (
                    <>
                    <EditStylesTab
                        inspectData={inspectData}
                        selectedElRef={selectedElRef}
                        showToast={showToast}
                        globalChangesLog={globalChangesLog}
                        setGlobalChangesLog={setGlobalChangesLog}
                    />
                    <ChangesLogPanel globalChangesLog={globalChangesLog} setGlobalChangesLog={setGlobalChangesLog} showToast={showToast} />
                    </>
                ) },
                { key: 'boxmodel', label: 'Box Model', children: renderBoxModelTab() },
                { key: 'computed', label: 'Estilos Computados', children: (
                    <ComputedTab 
                        inspectData={inspectData}
                        styleSearch={styleSearch}
                        setStyleSearch={setStyleSearch}
                        onlyRelevant={onlyRelevant}
                        setOnlyRelevant={setOnlyRelevant}
                        activeCategory={activeCategory}
                        setActiveCategory={setActiveCategory}
                        messageApi={messageApi}
                    />
                ) },
                { key: 'json', label: 'JSON', children: <TextArea readOnly value={JSON.stringify(inspectData, null, 2)} rows={15} style={{ background: '#111', color: '#ccc', fontFamily: 'monospace', fontSize: 11 }} /> }
              ]} />
            )}
            </div>
          </Modal>

          {/* 3b) Edit-Only Modal (Option+Click, no overlay) */}
          <Modal
            className="dev-mode-modal"
            title={
              <div
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'grab', userSelect: 'none' }}
                onMouseDown={(e) => {
                  e.preventDefault();
                  const modalEl = (e.target as HTMLElement).closest('.ant-modal') as HTMLElement | null;
                  const rect = modalEl?.getBoundingClientRect();
                  const curX = editModalPos.x >= 0 ? editModalPos.x : (rect?.left ?? window.innerWidth - 480 - 24);
                  const curY = editModalPos.y >= 0 ? editModalPos.y : (rect?.top ?? 80);
                  editModalDragRef.current = { startX: e.clientX, startY: e.clientY, origX: curX, origY: curY };
                  const onMove = (ev: MouseEvent) => {
                    if (!editModalDragRef.current) return;
                    const dx = ev.clientX - editModalDragRef.current.startX;
                    const dy = ev.clientY - editModalDragRef.current.startY;
                    setEditModalPos({ x: editModalDragRef.current.origX + dx, y: editModalDragRef.current.origY + dy });
                  };
                  const onUp = () => {
                    editModalDragRef.current = null;
                    document.removeEventListener('mousemove', onMove);
                    document.removeEventListener('mouseup', onUp);
                  };
                  document.addEventListener('mousemove', onMove);
                  document.addEventListener('mouseup', onUp);
                }}
              >
                  <Space>
                      <CodeOutlined style={{ color: '#fa8c16' }} />
                      <Text strong style={{ color: '#fff', fontSize: 14 }}>Editar Estilos</Text>
                      {inspectData ? (() => {
                          const eid = inspectData.attributes?.['data-testid']
                            ? `data-testid="${inspectData.attributes['data-testid']}"`
                            : inspectData.id ? `${inspectData.tagName}#${inspectData.id}`
                            : `${inspectData.tagName}${inspectData.classes.length ? `.${inspectData.classes.slice(0, 2).join('.')}` : ''}`;
                          return (
                            <Text style={{ color: '#888', fontFamily: 'monospace', fontSize: 12, maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'inline-block' }} title={eid}>
                                {eid}
                            </Text>
                          );
                      })() : null}
                  </Space>
                  {inspectData && (() => {
                      const eid = inspectData.attributes?.['data-testid']
                        ? `data-testid="${inspectData.attributes['data-testid']}"`
                        : inspectData.id ? `${inspectData.tagName}#${inspectData.id}`
                        : `${inspectData.tagName}${inspectData.classes.length ? `.${inspectData.classes.slice(0, 2).join('.')}` : ''}`;
                      return (
                        <Tooltip title="Copiar Selector"><Button size="small" icon={<CopyOutlined />} onClick={() => { navigator.clipboard.writeText(eid); showToast('Selector copiado', 'success'); }} /></Tooltip>
                      );
                  })()}
              </div>
            }
            open={editOnlyModalOpen}
            onCancel={() => { setEditOnlyModalOpen(false); setEditModalPos({ x: -1, y: -1 }); }}
            footer={null}
            width={480}
            mask={false}
            data-dev-ignore="true"
            zIndex={100002}
            style={editModalPos.x >= 0 ? { top: editModalPos.y, left: editModalPos.x, position: 'fixed', margin: 0 } : { top: 80, right: 24, position: 'absolute', left: 'auto', margin: 0 }}
            styles={{ body: { padding: '12px 16px' }, header: { borderBottom: '1px solid #222' } }}
            className="dev-mode-modal-dark"
          >
            <div data-dev-ignore="true">
              {inspectData && (
                <EditStylesTab
                    inspectData={inspectData}
                    selectedElRef={selectedElRef}
                    showToast={showToast}
                    globalChangesLog={globalChangesLog}
                    setGlobalChangesLog={setGlobalChangesLog}
                />
              )}
              <ChangesLogPanel globalChangesLog={globalChangesLog} setGlobalChangesLog={setGlobalChangesLog} showToast={showToast} />
            </div>
          </Modal>

          {/* 4) Note Modal */}
          <Modal
            className="dev-mode-modal"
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
            okButtonProps={{ style: { background: '#fa8c16', color: '#fff', border: 'none' } }}
            cancelButtonProps={{ style: { background: 'transparent', borderColor: '#333', color: '#fff' } }}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="large">
                <Input placeholder="Tu nombre (ej. Carlos, QA)..." value={newNoteAuthor} onChange={e => setNewNoteAuthor(e.target.value)} style={{ background: '#111', border: '1px solid #2A2A2A', color: '#fff' }} />
                <TextArea placeholder="Escribe tu observación aquí..." rows={4} value={newNoteText} onChange={e => setNewNoteText(e.target.value)} autoFocus style={{ background: '#111', border: '1px solid #2A2A2A', color: '#fff' }} />
                <div style={{ fontSize: 12, color: '#666' }}><PushpinOutlined style={{ marginRight: 4 }} /> Anclado a {inspectData?.tagName}</div>
            </Space>
          </Modal>
      </ConfigProvider>

      {/* 5) Persistent Notes */}
      {enabled && notes
        .filter(n => !n.path || n.path === location.pathname)
        .map((note) => (
          <NoteRenderer 
            key={note.id} 
            note={note} 
            deleteNote={deleteNote} 
            toggleMinimize={toggleMinimize} 
          />
      ))}

    </div>
    </ConfigProvider>
  );
};
