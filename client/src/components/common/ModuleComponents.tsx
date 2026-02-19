import React, { ReactNode, useState, useEffect } from 'react';
import { Layout, Typography, Button, Space, Input, Select, Tooltip } from 'antd';
import { SearchOutlined, DownOutlined, RightOutlined, ArrowLeftOutlined, PlusOutlined, MinusOutlined } from '@ant-design/icons';
import '../../styles/moduleTable.css'; // Import the CSS we just created

const { Title } = Typography;
const { Option } = Select;

// --- SHARED COMPONENTS ---

export interface SidebarItem {
  key: string;
  label: string;
  onClick?: () => void;
  type?: 'item';
  disabled?: boolean;
}

export interface SidebarGroup {
  key: string;
  label: string;
  type: 'group';
  children: SidebarItem[];
  disabled?: boolean;
  defaultExpanded?: boolean;
}

export type SidebarEntry = SidebarItem | SidebarGroup;

interface ModuleSidebarProps {
  title?: string;
  items: SidebarEntry[];
  activeKey: string;
  bannerHeight?: number;
}

export const ModuleSidebar: React.FC<ModuleSidebarProps> = ({ title = 'Contenido', items, activeKey, bannerHeight = 0 }) => {
  // Helper to find the group containing the active key
  const findActiveGroup = (items: SidebarEntry[], activeKey: string): string | undefined => {
    for (const item of items) {
      if (item.type === 'group') {
        const group = item as SidebarGroup;
        const hasActiveChild = group.children.some(child => child.key === activeKey);
        if (hasActiveChild) {
          return group.key;
        }
      }
    }
    return undefined;
  };

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => {
    const activeGroupKey = findActiveGroup(items, activeKey);
    const initial: Record<string, boolean> = {};
    for (const item of items) {
      if (item.type === 'group' && (item as SidebarGroup).defaultExpanded) {
        initial[(item as SidebarGroup).key] = true;
      }
    }
    if (activeGroupKey) {
      initial[activeGroupKey] = true;
    }
    return initial;
  });

  useEffect(() => {
    const activeGroupKey = findActiveGroup(items, activeKey);
    if (activeGroupKey) {
      setExpandedGroups(prev => prev[activeGroupKey] ? prev : { ...prev, [activeGroupKey]: true });
    }
  }, [activeKey, items]);

  const toggleGroup = (key: string) => {
    setExpandedGroups(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const renderItem = (item: SidebarItem) => (
    <div
      key={item.key}
      onClick={item.onClick}
      style={{
        padding: '10px 16px',
        marginBottom: 4,
        cursor: 'pointer',
        borderRadius: 6,
        fontSize: 14,
        color: activeKey === item.key ? '#262626' : 'rgba(0, 0, 0, .85)',
        background: activeKey === item.key ? '#f5f5f5' : 'transparent',
        fontWeight: activeKey === item.key ? 600 : 400,
        transition: 'all 0.2s',
      }}
      className="sidebar-item-hover"
    >
      {item.label}
    </div>
  );

  return (
    <div style={{ width: 250, background: '#fafafa', borderRight: '1px solid #f0f0f0', height: `calc(100% - ${64 + bannerHeight}px)`, position: 'fixed', left: 0, top: 64 + bannerHeight, overflowY: 'auto', paddingTop: 24 }}>
      <div style={{ padding: '0 24px 12px', fontWeight: 600, fontSize: 16, color: '#333' }}>
        {title}
      </div>
      <div style={{ padding: '0 12px' }}>
        {items.map(entry => {
          if (entry.type === 'group') {
             const group = entry as SidebarGroup;
             const isExpanded = expandedGroups[group.key];
             
             return (
               <div key={group.key} style={{ marginBottom: 4 }}>
                 <div 
                   onClick={() => toggleGroup(group.key)}
                   style={{ 
                     padding: '10px 16px', 
                     fontSize: 14, 
                     fontWeight: 600, 
                     color: 'rgba(0, 0, 0, .85)',
                     cursor: 'pointer',
                     display: 'flex',
                     justifyContent: 'space-between',
                     alignItems: 'center',
                     userSelect: 'none',
                     borderRadius: 6,
                     transition: 'all 0.2s',
                   }}
                   className="sidebar-group-header"
                 >
                   {group.label}
                   {isExpanded ? <MinusOutlined style={{ fontSize: 12, color: '#262626' }} /> : <PlusOutlined style={{ fontSize: 12, color: '#262626' }} />}
                 </div>
                 
                 {isExpanded && (
                   <div style={{ paddingLeft: 8 }}>
                     {group.children.map(child => renderItem(child))}
                   </div>
                 )}
               </div>
             );
          }
          return renderItem(entry as SidebarItem);
        })}
      </div>
      <style>{`
        .sidebar-item-hover:hover {
          background: #f5f5f5 !important;
          color: #333333 !important;
        }
        .sidebar-group-header:hover {
          background: #f0f0f0 !important;
          color: #333 !important;
        }
      `}</style>
    </div>
  );
};

interface ModulePageHeaderProps {
  title: ReactNode;
  primaryAction?: {
    label: string;
    onClick: () => void;
    icon?: ReactNode;
    disabled?: boolean;
    tooltip?: string;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
    icon?: ReactNode;
  };
  backAction?: () => void;
  extraAction?: ReactNode;
  searchBar?: ReactNode;
  children?: ReactNode;
}

export const ModulePageHeader: React.FC<ModulePageHeaderProps> = ({ title, primaryAction, secondaryAction, backAction, extraAction, searchBar, children }) => {
  return (
    <div style={{ marginBottom: 20 }}>
      {/* White Header Panel for Title and Action */}
      <div style={{ 
        background: '#fff', 
        padding: '16px 24px', 
        marginBottom: 20, 
        borderBottom: '1px solid #f0f0f0',
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginLeft: -24, // Negative margin to stretch to edges of content area
        marginRight: -24,
        marginTop: -24, // Negative margin to go to top
        position: 'sticky',
        top: 0, 
        zIndex: 99
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {backAction && (
            <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={backAction} 
              className="module-icon-button"
              style={{ borderRadius: 8 }}
            />
          )}
          <Title level={4} style={{ margin: 0, fontWeight: 600, fontSize: 18 }}>{title}</Title>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {searchBar}
          {secondaryAction && (
            <Button
              onClick={secondaryAction.onClick}
              icon={secondaryAction.icon}
              style={{
                borderRadius: 4,
                height: 32,
                padding: '0 16px',
                fontWeight: 500,
              }}
            >
              {secondaryAction.label}
            </Button>
          )}
          {primaryAction && (
            <Tooltip title={primaryAction.disabled ? primaryAction.tooltip : undefined}>
              <span>
                <Button 
                  type="primary" 
                  onClick={primaryAction.onClick} 
                  icon={primaryAction.icon}
                  disabled={primaryAction.disabled}
                  style={{ 
                    borderRadius: 4, 
                    height: 32, 
                    padding: '0 16px', 
                    fontWeight: 500,
                    background: primaryAction.disabled ? undefined : '#2f54eb',
                    borderColor: primaryAction.disabled ? undefined : '#2f54eb'
                  }}
                >
                  {primaryAction.label}
                </Button>
              </span>
            </Tooltip>
          )}
          {extraAction}
        </div>
      </div>
      
      {/* Filters Area (below white header, above panel) */}
      {children && (
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
          {children}
        </div>
      )}
    </div>
  );
};

interface ModulePanelProps {
  children: ReactNode;
  padding?: string | number;
}

export const ModulePanel: React.FC<ModulePanelProps> = ({ children, padding = 24 }) => {
  return (
    <div style={{ 
      background: '#fff', 
      borderRadius: 8, 
      border: '1px solid #f0f0f0', 
      padding: padding,
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {children}
    </div>
  );
};

interface ModuleFormPageProps {
  title: string;
  secondaryTitle?: ReactNode;
  onCancel: () => void;
  onSave: () => void;
  saveLabel?: string;
  children: ReactNode;
  noContainer?: boolean;
}

export const ModuleFormPage: React.FC<ModuleFormPageProps> = ({ 
  title, 
  secondaryTitle, 
  onCancel, 
  onSave, 
  saveLabel = 'Guardar', 
  children,
  noContainer = false
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{ 
        background: '#fff', 
        padding: '16px 24px', 
        borderBottom: '1px solid #f0f0f0',
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Title level={4} style={{ margin: 0, fontWeight: 600 }}>{title}</Title>
          {secondaryTitle}
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button onClick={onCancel}>Cancelar</Button>
          <Button type="primary" onClick={onSave} style={{ background: '#2f54eb', borderColor: '#2f54eb' }}>
            {saveLabel}
          </Button>
        </div>
      </div>

      {/* Content */}
      <div style={{ 
        flex: 1, 
        padding: 24, 
        overflowY: 'auto',
        background: '#fff' 
      }}>
        {noContainer ? (
          <div style={{ 
            maxWidth: '98%',
            margin: '0 auto',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 24
          }}>
            {children}
          </div>
        ) : (
          <div style={{ 
            maxWidth: '98%',
            margin: '0 auto',
            width: '100%', 
            background: '#fff', 
            borderRadius: 8, 
            border: '1px solid #f0f0f0',
            padding: 24,
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
          }}>
            {children}
          </div>
        )}
      </div>
    </div>
  );
};
