import React, { useState, useEffect, useRef } from 'react';
import { FloatButton, Switch, Modal, Tabs, Typography, Button, Descriptions, Tag, Space, message, Drawer, Card, Alert } from 'antd';
import { CodeOutlined, CopyOutlined, HighlightOutlined, BugOutlined, CloseOutlined, InfoCircleOutlined } from '@ant-design/icons';

const { Text, Paragraph, Title } = Typography;

interface InspectData {
  name: string | null;
  id: string | null;
  file: string | null;
  tagName: string;
  text: string;
  classes: string;
  styles: Record<string, string>;
  rect: DOMRect;
  raw: any;
}

export const DevModeInspector: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [controlPanelOpen, setControlPanelOpen] = useState(false);
  const [inspectData, setInspectData] = useState<InspectData | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [hoveredRect, setHoveredRect] = useState<DOMRect | null>(null);

  // Computed styles to extract
  const RELEVANT_STYLES = [
    'color', 'backgroundColor', 'fontSize', 'fontWeight', 'lineHeight', 
    'padding', 'margin', 'border', 'borderRadius', 'boxShadow', 
    'width', 'height', 'display', 'alignItems', 'justifyContent',
    'position', 'top', 'left', 'right', 'bottom', 'zIndex'
  ];

  const getElementInfo = (el: HTMLElement): InspectData => {
    // Find closest instrumented parent or use element itself
    const devEl = el.closest('[data-dev-name]') as HTMLElement | null;
    const target = devEl || el;
    
    const computed = window.getComputedStyle(target);
    const styles: Record<string, string> = {};
    
    RELEVANT_STYLES.forEach(prop => {
      const val = computed[prop as any];
      if (val && val !== 'none' && val !== 'normal' && val !== 'auto' && val !== '0px') {
        styles[prop] = val;
      }
    });

    const rect = target.getBoundingClientRect();

    return {
      name: target.getAttribute('data-dev-name'),
      id: target.getAttribute('data-dev-id') || target.id,
      file: target.getAttribute('data-dev-file'),
      tagName: target.tagName.toLowerCase(),
      text: target.innerText?.substring(0, 100) + (target.innerText?.length > 100 ? '...' : '') || '',
      classes: target.className,
      styles,
      rect,
      raw: {
        dataset: target.dataset,
        attrs: target.getAttributeNames().reduce((acc: any, name) => {
          acc[name] = target.getAttribute(name);
          return acc;
        }, {})
      }
    };
  };

  useEffect(() => {
    if (!enabled) {
      setHoveredRect(null);
      return;
    }

    const handleInteraction = (e: Event) => {
      // Always allow interaction with DevMode UI
      const target = e.target as HTMLElement;
      
      // Check if target is part of DevMode UI (has data-dev-ignore or is inside one)
      if (target.closest('[data-dev-ignore="true"]')) {
        return;
      }
      
      // Also check specific ant classes that might be part of our UI but not caught by attribute
      if (target.closest('.ant-modal-wrap') || target.closest('.ant-drawer') || target.closest('.ant-float-btn')) {
         // We need to be careful here. If the modal IS the inspector modal, we allow.
         // But checking 'data-dev-ignore' on the root of our components is safer.
         // Let's assume we put data-dev-ignore on our Modal/Drawer wrappers.
         // If we missed one, we might block ourselves.
         // But the requirement says: "3) Cuando Dev mode = ON: Congelar interacción normal..."
      }
      
      // If we are here, it's likely a normal UI element.
      // STOP EVERYTHING.
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      if (e.type === 'click' || e.type === 'mousedown' || e.type === 'pointerdown') {
        // Only trigger inspection on "down" or "click" to feel responsive
        if (e.type === 'click' || e.type === 'pointerdown') {
             const data = getElementInfo(target);
             setInspectData(data);
             setModalOpen(true);
             setHoveredRect(data.rect);
        }
      }
    };

    // Use capture to intercept everything before React or other listeners
    const events = ['click', 'mousedown', 'mouseup', 'pointerdown'];
    events.forEach(evt => document.addEventListener(evt, handleInteraction, true));

    return () => {
      events.forEach(evt => document.removeEventListener(evt, handleInteraction, true));
    };
  }, [enabled]);

  const copyToClipboard = () => {
    if (inspectData) {
      navigator.clipboard.writeText(JSON.stringify(inspectData, null, 2));
      message.success('Información copiada al portapapeles');
    }
  };

  return (
    <div className="dev-mode-system" data-dev-ignore="true">
      {/* 1) FAB - Always Visible */}
      <FloatButton
        type="primary"
        icon={<BugOutlined />}
        style={{ right: 24, bottom: 24 }}
        onClick={() => setControlPanelOpen(true)}
        tooltip="Inspector"
        badge={{ dot: enabled, color: '#52c41a' }}
        data-dev-ignore="true"
      />

      {/* 2) Control Panel (Drawer) - Persistent */}
      <Drawer
        title="Modo Desarrollador"
        placement="bottom"
        closable={true}
        onClose={() => setControlPanelOpen(false)}
        open={controlPanelOpen}
        height={180}
        mask={false} // Allow seeing the UI behind
        style={{ boxShadow: '0 -4px 12px rgba(0,0,0,0.15)' }}
        data-dev-ignore="true" // Ignore clicks inside drawer
        rootClassName="dev-mode-drawer" // For extra safety if needed
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', justifyContent: 'center' }} data-dev-ignore="true">
          <Space size="large" align="center">
            <Text strong style={{ fontSize: 16 }}>Estado:</Text>
            <Switch 
              checked={enabled} 
              onChange={setEnabled} 
              checkedChildren="ACTIVO" 
              unCheckedChildren="INACTIVO"
              style={{ transform: 'scale(1.2)' }}
            />
          </Space>
          
          <Alert
            message={enabled ? "Modo Inspección ACTIVO" : "Modo Inspección INACTIVO"}
            description={enabled 
              ? "Haz click en cualquier componente de la interfaz para ver sus detalles técnicos. La navegación está bloqueada." 
              : "Activa el switch para inspeccionar componentes."}
            type={enabled ? "success" : "info"}
            showIcon
            style={{ width: '100%', maxWidth: 600 }}
          />
        </div>
      </Drawer>

      {/* 3) Overlay Highlight */}
      {enabled && hoveredRect && modalOpen && (
        <div 
          style={{
            position: 'fixed',
            top: hoveredRect.top,
            left: hoveredRect.left,
            width: hoveredRect.width,
            height: hoveredRect.height,
            border: '2px solid #1890ff',
            backgroundColor: 'rgba(24, 144, 255, 0.2)',
            zIndex: 99999, // Very high
            pointerEvents: 'none',
            transition: 'all 0.1s ease',
            borderRadius: 4
          }}
        />
      )}

      {/* 4) Inspection Modal */}
      <Modal
        title={
          <Space>
            <BugOutlined />
            <span>Inspector de Componentes</span>
            {inspectData?.name && <Tag color="blue">{inspectData.name}</Tag>}
          </Space>
        }
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          setHoveredRect(null);
        }}
        footer={[
          <Button key="copy" icon={<CopyOutlined />} onClick={copyToClipboard}>
            Copiar JSON
          </Button>,
          <Button key="close" type="primary" onClick={() => {
            setModalOpen(false);
            setHoveredRect(null);
          }}>
            Cerrar
          </Button>
        ]}
        width={700}
        maskClosable={true}
        data-dev-ignore="true" // Critical to prevent inspecting the inspector
        wrapClassName="dev-inspector-modal-wrap"
        zIndex={100000} // Top most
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
                  <Descriptions.Item label="ID Lógico">{inspectData.id || '-'}</Descriptions.Item>
                  <Descriptions.Item label="Archivo">{inspectData.file ? <Tag color="geekblue">{inspectData.file}</Tag> : '-'}</Descriptions.Item>
                  <Descriptions.Item label="Tag HTML"><Tag color="magenta">{inspectData.tagName}</Tag></Descriptions.Item>
                  <Descriptions.Item label="Texto visible">
                    <Text ellipsis style={{ maxWidth: 400 }}>{inspectData.text || <Text type="secondary" italic>Vacío</Text>}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Clases CSS">
                    <Paragraph copyable={{ text: inspectData.classes }} style={{ marginBottom: 0, fontSize: 12 }}>{inspectData.classes || '-'}</Paragraph>
                  </Descriptions.Item>
                </Descriptions>
              )
            },
            {
              key: 'styles',
              label: 'Estilos',
              children: (
                <div style={{ maxHeight: 400, overflow: 'auto' }}>
                  {Object.keys(inspectData.styles).length > 0 ? (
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
                  ) : (
                    <Text type="secondary">No se detectaron estilos computados relevantes.</Text>
                  )}
                </div>
              )
            },
            {
              key: 'layout',
              label: 'Layout',
              children: (
                <Descriptions column={2} bordered size="small">
                  <Descriptions.Item label="X">{Math.round(inspectData.rect.x)}px</Descriptions.Item>
                  <Descriptions.Item label="Y">{Math.round(inspectData.rect.y)}px</Descriptions.Item>
                  <Descriptions.Item label="Width">{Math.round(inspectData.rect.width)}px</Descriptions.Item>
                  <Descriptions.Item label="Height">{Math.round(inspectData.rect.height)}px</Descriptions.Item>
                  <Descriptions.Item label="Top">{Math.round(inspectData.rect.top)}px</Descriptions.Item>
                  <Descriptions.Item label="Bottom">{Math.round(inspectData.rect.bottom)}px</Descriptions.Item>
                  <Descriptions.Item label="Left">{Math.round(inspectData.rect.left)}px</Descriptions.Item>
                  <Descriptions.Item label="Right">{Math.round(inspectData.rect.right)}px</Descriptions.Item>
                </Descriptions>
              )
            },
            {
              key: 'json',
              label: 'Raw JSON',
              children: (
                <div style={{ background: '#f5f5f5', padding: 12, borderRadius: 4, maxHeight: 400, overflow: 'auto' }}>
                  <pre style={{ margin: 0, fontSize: 11, fontFamily: 'monospace' }}>
                    {JSON.stringify(inspectData, null, 2)}
                  </pre>
                </div>
              )
            }
          ]} />
        )}
        </div>
      </Modal>
    </div>
  );
};
