import React, { useState, useEffect, useRef } from 'react';
import { FloatButton, Switch, Modal, Tabs, Typography, Button, Descriptions, Tag, Space, message } from 'antd';
import { CodeOutlined, CopyOutlined, HighlightOutlined, BugOutlined } from '@ant-design/icons';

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
      if (!enabled) return;

      // Check if interaction is within our Dev UI
      const target = e.target as HTMLElement;
      if (target.closest('.dev-mode-ui')) return;

      e.preventDefault();
      e.stopPropagation();

      if (e.type === 'click' || e.type === 'mousedown') {
        const data = getElementInfo(target);
        setInspectData(data);
        setModalOpen(true);
        // Keep highlight on the selected element
        setHoveredRect(data.rect);
      }
    };

    // Use capture to intercept everything
    document.addEventListener('click', handleInteraction, true);
    document.addEventListener('mousedown', handleInteraction, true);
    document.addEventListener('mouseup', handleInteraction, true);
    document.addEventListener('pointerdown', handleInteraction, true);

    // Optional: Highlight on hover logic could go here if requested, 
    // but requirements say highlight "selected" element while modal is open.
    // However, usually dev tools highlight on hover too. 
    // The requirement says: "3) Debe resaltarse el elemento seleccionado con un outline visible (overlay) mientras el modal está abierto."
    // So strictly sticking to that for now to avoid visual noise.

    return () => {
      document.removeEventListener('click', handleInteraction, true);
      document.removeEventListener('mousedown', handleInteraction, true);
      document.removeEventListener('mouseup', handleInteraction, true);
      document.removeEventListener('pointerdown', handleInteraction, true);
    };
  }, [enabled]);

  const copyToClipboard = () => {
    if (inspectData) {
      navigator.clipboard.writeText(JSON.stringify(inspectData, null, 2));
      message.success('Información copiada al portapapeles');
    }
  };

  return (
    <div className="dev-mode-ui">
      {/* Floating Action Button */}
      <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'end', gap: 8 }}>
        {enabled && <Tag color="processing">Dev mode ON</Tag>}
        <FloatButton.Group
          trigger="click"
          type="primary"
          style={{ right: 24, bottom: 24 }}
          icon={<BugOutlined />}
          tooltip={<div>Dev Mode</div>}
        >
          <div style={{ padding: 12, background: 'white', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.15)', display: 'flex', gap: 8, alignItems: 'center', whiteSpace: 'nowrap' }}>
            <Text strong>Dev Mode</Text>
            <Switch 
              checked={enabled} 
              onChange={setEnabled} 
              checkedChildren="ON"
              unCheckedChildren="OFF"
            />
          </div>
        </FloatButton.Group>
      </div>

      {/* Overlay Highlight */}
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
            zIndex: 9998,
            pointerEvents: 'none',
            transition: 'all 0.1s ease'
          }}
        />
      )}

      {/* Inspection Modal */}
      <Modal
        title={
          <Space>
            <BugOutlined />
            <span>Inspector de Componentes</span>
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
        width={600}
        maskClosable={true}
        className="dev-mode-ui"
      >
        {inspectData && (
          <Tabs items={[
            {
              key: 'summary',
              label: 'Resumen',
              children: (
                <Descriptions column={1} bordered size="small">
                  <Descriptions.Item label="Nombre">{inspectData.name || <Text type="secondary" italic>Sin nombre (no instrumentado)</Text>}</Descriptions.Item>
                  <Descriptions.Item label="ID Lógico">{inspectData.id || '-'}</Descriptions.Item>
                  <Descriptions.Item label="Archivo">{inspectData.file ? <Tag color="blue">{inspectData.file}</Tag> : '-'}</Descriptions.Item>
                  <Descriptions.Item label="Tag HTML"><Tag color="magenta">{inspectData.tagName}</Tag></Descriptions.Item>
                  <Descriptions.Item label="Texto visible">
                    <Text ellipsis style={{ maxWidth: 300 }}>{inspectData.text || <Text type="secondary" italic>Vacío</Text>}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Clases CSS">
                    <Paragraph copyable style={{ marginBottom: 0 }}>{inspectData.classes || '-'}</Paragraph>
                  </Descriptions.Item>
                </Descriptions>
              )
            },
            {
              key: 'styles',
              label: 'Estilos',
              children: (
                <div style={{ maxHeight: 300, overflow: 'auto' }}>
                  {Object.keys(inspectData.styles).length > 0 ? (
                    <Descriptions column={1} size="small" bordered>
                      {Object.entries(inspectData.styles).map(([key, val]) => (
                        <Descriptions.Item key={key} label={key}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {(key.toLowerCase().includes('color')) && (
                              <div style={{ width: 12, height: 12, background: val, border: '1px solid #ddd' }} />
                            )}
                            {val}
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
                </Descriptions>
              )
            },
            {
              key: 'json',
              label: 'Raw JSON',
              children: (
                <div style={{ background: '#f5f5f5', padding: 12, borderRadius: 4, maxHeight: 300, overflow: 'auto' }}>
                  <pre style={{ margin: 0, fontSize: 11 }}>
                    {JSON.stringify(inspectData, null, 2)}
                  </pre>
                </div>
              )
            }
          ]} />
        )}
      </Modal>
    </div>
  );
};
