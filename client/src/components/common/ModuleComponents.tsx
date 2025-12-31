import React, { ReactNode, useState } from 'react';
import { Layout, Typography, Button, Space, Input, Select, Menu } from 'antd';
import { SearchOutlined, SettingOutlined, UserOutlined, BankOutlined, TeamOutlined, DownOutlined, UpOutlined, RightOutlined } from '@ant-design/icons';
import '../../styles/moduleTable.css'; // Import the CSS we just created

const { Title } = Typography;
const { Option } = Select;

// --- SHARED COMPONENTS ---

interface SidebarItem {
  key: string;
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  children?: SidebarItem[];
}

interface ModuleSidebarProps {
  title?: string;
  items: SidebarItem[];
  activeKey: string;
}

export const ModuleSidebar: React.FC<ModuleSidebarProps> = ({ title = 'Contenido', items, activeKey }) => {
  const [openKeys, setOpenKeys] = useState<string[]>(items.filter(i => i.children).map(i => i.key));

  const toggleOpen = (key: string) => {
    setOpenKeys(prev => 
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const renderItem = (item: SidebarItem, level = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isActive = activeKey === item.key;
    const isOpen = openKeys.includes(item.key);
    
    // Check if any child is active to highlight parent or expand
    const isChildActive = item.children?.some(child => child.key === activeKey);

    return (
      <div key={item.key}>
        <div
          onClick={() => {
            if (hasChildren) {
              toggleOpen(item.key);
            } else if (item.onClick) {
              item.onClick();
            }
          }}
          style={{
            padding: `10px 16px 10px ${16 + level * 20}px`,
            marginBottom: 4,
            cursor: 'pointer',
            borderRadius: 6,
            fontSize: 14,
            color: isActive || isChildActive ? '#1890ff' : '#333',
            background: isActive ? '#e6f7ff' : 'transparent',
            fontWeight: isActive || isChildActive ? 500 : 400,
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
          className="sidebar-item-hover"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {item.icon && <span style={{ fontSize: 16 }}>{item.icon}</span>}
            <span>{item.label}</span>
          </div>
          {hasChildren && (
            <span style={{ fontSize: 10, color: '#999' }}>
              {isOpen ? <UpOutlined /> : <DownOutlined />}
            </span>
          )}
        </div>
        
        {hasChildren && isOpen && (
          <div style={{ overflow: 'hidden' }}>
            {item.children!.map(child => renderItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ width: 250, background: '#fafafa', borderRight: '1px solid #f0f0f0', height: '100%', position: 'fixed', left: 0, top: 64, overflowY: 'auto', paddingTop: 24 }}>
      <div style={{ padding: '0 24px 12px', fontWeight: 600, fontSize: 12, color: '#1890ff', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <SettingOutlined />
        {title}
      </div>
      <div style={{ padding: '0 12px' }}>
        {items.map(item => renderItem(item))}
      </div>
      <style>{`
        .sidebar-item-hover:hover {
          background: #f5f5f5;
          color: #1890ff !important;
        }
      `}</style>
    </div>
  );
};

interface ModulePageHeaderProps {
  title: string;
  primaryAction?: {
    label: string;
    onClick: () => void;
    icon?: ReactNode;
  };
  searchBar?: ReactNode;
  children?: ReactNode; // For filters row
}

export const ModulePageHeader: React.FC<ModulePageHeaderProps> = ({ title, primaryAction, searchBar, children }) => {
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
        <Title level={4} style={{ margin: 0, fontWeight: 600 }}>{title}</Title>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {searchBar}
          {primaryAction && (
            <Button 
              type="primary" 
              onClick={primaryAction.onClick} 
              icon={primaryAction.icon}
              style={{ 
                borderRadius: 4, 
                height: 32, 
                padding: '0 16px', 
                fontWeight: 500,
                background: '#2f54eb', // Adjust to match the "Crear Unidad" blue exactly if needed
                borderColor: '#2f54eb'
              }}
            >
              {primaryAction.label}
            </Button>
          )}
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
      height: '100%', // Take full height of parent
      overflow: 'hidden', // Contain table scroll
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
}

export const ModuleFormPage: React.FC<ModuleFormPageProps> = ({ 
  title, 
  secondaryTitle, 
  onCancel, 
  onSave, 
  saveLabel = 'Guardar', 
  children 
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
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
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
        background: '#fafafa' 
      }}>
        <div style={{ 
          maxWidth: '100%', 
          background: '#fff', 
          borderRadius: 8, 
          border: '1px solid #f0f0f0',
          padding: 24,
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
        }}>
          {children}
        </div>
      </div>
    </div>
  );
};
