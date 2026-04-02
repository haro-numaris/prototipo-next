import React from 'react';
import { Tooltip } from 'antd';
import { Bus, OctagonAlert, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMonitoringStore } from '../../lib/monitoringStore';

const CollapsibleMenu: React.FC = () => {
  const { activeSection, setActiveSection, sidebarCollapsed, setSidebarCollapsed } = useMonitoringStore();

  const items = [
    { key: 'unidades' as const, icon: Bus, label: 'Unidades' },
    { key: 'eventos' as const, icon: OctagonAlert, label: 'Eventos' },
    { key: 'zonas' as const, icon: MapPin, label: 'Zonas' },
  ];

  return (
    <div
      style={{
        width: 56,
        background: '#f9fafb',
        borderRight: '1px solid #d9d9d9',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative',
        flexShrink: 0,
      }}
      data-testid="collapsible-menu"
    >
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        paddingTop: 8,
      }}>
        {items.map((item) => {
          const isActive = activeSection === item.key;
          const Icon = item.icon;
          return (
            <Tooltip key={item.key} title={item.label} placement="right" color="#1F1F1F" mouseEnterDelay={0.5}>
              <div
                data-testid={`menu-${item.key}`}
                onClick={() => {
                  setActiveSection(item.key);
                  if (sidebarCollapsed) setSidebarCollapsed(false);
                }}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  background: isActive ? '#e2f6ff' : 'transparent',
                  transition: 'all 0.15s',
                  position: 'relative',
                }}
                onMouseEnter={e => {
                  if (!isActive) e.currentTarget.style.background = '#f1f5f9';
                }}
                onMouseLeave={e => {
                  if (!isActive) e.currentTarget.style.background = 'transparent';
                }}
              >
                <Icon size={20} color={isActive ? '#1867ff' : '#000000'} />
              </div>
            </Tooltip>
          );
        })}
      </div>

      <div style={{ flex: 1 }} />

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 0' }}>
        <Tooltip title={sidebarCollapsed ? 'Expandir panel' : 'Colapsar panel'} placement="right" color="#1F1F1F">
          <div
            data-testid="toggle-sidebar"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            style={{
              width: 32,
              height: 32,
              background: 'transparent',
              border: 'none',
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'opacity 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.opacity = '0.7'; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
          >
            {sidebarCollapsed ? <ChevronRight size={24} /> : <ChevronLeft size={24} />}
          </div>
        </Tooltip>
      </div>
    </div>
  );
};

export default CollapsibleMenu;
