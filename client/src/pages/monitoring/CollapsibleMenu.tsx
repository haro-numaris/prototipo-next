import React from 'react';
import { Tooltip } from 'antd';
import { Car, AlertTriangle, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMonitoringStore } from '../../lib/monitoringStore';

const CollapsibleMenu: React.FC = () => {
  const { activeSection, setActiveSection, sidebarCollapsed, setSidebarCollapsed } = useMonitoringStore();

  const items = [
    { key: 'unidades' as const, icon: Car, label: 'Unidades' },
    { key: 'eventos' as const, icon: AlertTriangle, label: 'Eventos' },
    { key: 'zonas' as const, icon: MapPin, label: 'Zonas' },
  ];

  return (
    <div
      style={{
        width: 48,
        background: '#fff',
        borderRight: '1px solid #e8e8e8',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 8,
        zIndex: 11,
        flexShrink: 0,
      }}
      data-testid="collapsible-menu"
    >
      {items.map((item) => {
        const isActive = activeSection === item.key;
        const Icon = item.icon;
        return (
          <Tooltip key={item.key} title={item.label} placement="right">
            <div
              data-testid={`menu-${item.key}`}
              onClick={() => {
                setActiveSection(item.key);
                if (sidebarCollapsed) setSidebarCollapsed(false);
              }}
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                background: isActive ? '#F0F5FF' : 'transparent',
                color: isActive ? '#1867FF' : '#6b7280',
                marginBottom: 4,
                position: 'relative',
                transition: 'all 0.15s',
              }}
            >
              <Icon size={20} />
            </div>
          </Tooltip>
        );
      })}

      <div style={{ flex: 1 }} />

      <Tooltip title={sidebarCollapsed ? 'Expandir' : 'Colapsar'} placement="right">
        <div
          data-testid="toggle-sidebar"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#6b7280',
            marginBottom: 8,
          }}
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </div>
      </Tooltip>
    </div>
  );
};

export default CollapsibleMenu;
