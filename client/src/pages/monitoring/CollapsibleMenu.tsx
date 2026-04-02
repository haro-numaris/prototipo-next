import React from 'react';
import { Tooltip } from 'antd';
import { useMonitoringStore } from '../../lib/monitoringStore';

const UnidadesIcon: React.FC<{ size?: number; color?: string }> = ({ size = 20, color = '#000000' }) => (
  <svg width={size} height={size} viewBox="0 0 256 256" fill="none">
    <path d="M240,104H229.2L201.42,41.5A16,16,0,0,0,186.8,32H69.2a16,16,0,0,0-14.62,9.5L26.8,104H16a8,8,0,0,0,0,16h8v80a16,16,0,0,0,16,16H64a16,16,0,0,0,16-16V184h96v16a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V120h8a8,8,0,0,0,0-16ZM69.2,48H186.8l24.89,56H44.31ZM64,200H40V184H64Zm128,0V184h24v16Zm24-32H40V120H216ZM56,152a8,8,0,0,1,8-8H80a8,8,0,0,1,0,16H64A8,8,0,0,1,56,152Zm112,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H176A8,8,0,0,1,168,152Z" fill={color}/>
  </svg>
);

const EventosIcon: React.FC<{ size?: number; color?: string }> = ({ size = 20, color = '#000000' }) => (
  <svg width={size} height={size} viewBox="0 0 256 256" fill="none">
    <path d="M227.31,80.24,175.76,28.69A16,16,0,0,0,164.45,24H91.55a16,16,0,0,0-11.31,4.69L28.69,80.24A16,16,0,0,0,24,91.55v72.9a16,16,0,0,0,4.69,11.31l51.55,51.55A16,16,0,0,0,91.55,232h72.9a16,16,0,0,0,11.31-4.69l51.55-51.55A16,16,0,0,0,232,164.45V91.55A16,16,0,0,0,227.31,80.24ZM216,164.45,164.45,216H91.55L40,164.45V91.55L91.55,40h72.9L216,91.55ZM120,136V80a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,172Z" fill={color}/>
  </svg>
);

const ZonasIcon: React.FC<{ size?: number; color?: string }> = ({ size = 20, color = '#000000' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <path d="M8 1C5.243 1 3 3.243 3 6c0 3.5 5 9 5 9s5-5.5 5-9c0-2.757-2.243-5-5-5zm0 7a2 2 0 110-4 2 2 0 010 4z" fill={color}/>
    <path d="M8 14.5c3.5 0 6-1.119 6-2.5 0-.828-1.053-1.571-2.707-2.052" stroke={color} strokeWidth="1" fill="none" opacity="0.5"/>
  </svg>
);

const CollapsibleMenu: React.FC = () => {
  const { activeSection, setActiveSection, sidebarCollapsed, setSidebarCollapsed } = useMonitoringStore();

  const items = [
    { key: 'unidades' as const, Icon: UnidadesIcon, label: 'Unidades' },
    { key: 'eventos' as const, Icon: EventosIcon, label: 'Eventos' },
    { key: 'zonas' as const, Icon: ZonasIcon, label: 'Zonas' },
  ];

  return (
    <div
      style={{
        width: sidebarCollapsed ? 56 : 56,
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
                <item.Icon size={20} color={isActive ? '#1867ff' : '#000000'} />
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
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {sidebarCollapsed ? (
                <polyline points="9 18 15 12 9 6" />
              ) : (
                <polyline points="15 18 9 12 15 6" />
              )}
            </svg>
          </div>
        </Tooltip>
      </div>
    </div>
  );
};

export default CollapsibleMenu;
