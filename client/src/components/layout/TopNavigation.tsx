import React, { useState } from 'react';
import { Layout, Menu, Avatar, Button, Dropdown, theme, Badge } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  UserOutlined, 
  QuestionCircleOutlined, 
  SettingOutlined,
  BellOutlined,
} from '@ant-design/icons';
import logoImage from '@assets/image_1767136106168.png';

const { Header } = Layout;

const TopNavigation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  // Top Menu Items (Text only, no icons as per image)
  const allTopMenuItems = [
    { key: 'monitoring', label: 'Monitoreo' },
    { key: 'units', label: 'Unidades' },
    { key: 'devices', label: 'Dispositivos' },
    { key: 'zones', label: 'Zonas' },
    { key: 'events', label: 'Eventos' },
    { key: 'reports', label: 'Reportes' },
    { key: 'users', label: 'Usuarios', onClick: () => navigate('/usuarios') },
  ];

  // Logic to show only first 5 items, rest in "Menú" dropdown
  const visibleItems = allTopMenuItems.slice(0, 5);
  const overflowItems = allTopMenuItems.slice(5);

  const topMenuItems = [
    ...visibleItems,
    ...(overflowItems.length > 0 ? [{
      key: 'more-menu',
      label: 'Menú',
      children: overflowItems
    }] : [])
  ];

  // Determine selected top key based on path
  const currentPath = location.pathname;
  let selectedTopKey = '';
  if (currentPath.includes('/usuarios')) selectedTopKey = 'users';
  // Add other matches if routes existed...
  // Fallback to what mimics the prototype if needed, but for now 'users' is important.
  if (selectedTopKey === '' && currentPath.includes('/config')) selectedTopKey = 'reports'; // Keep mock behavior for old config

  return (
      <Header style={{ 
        display: 'flex', 
        alignItems: 'center', 
        background: '#fff', 
        borderBottom: '1px solid #f0f0f0',
        padding: '0 24px',
        height: 64,
        position: 'fixed',
        top: 0,
        width: '100%',
        zIndex: 100,
        justifyContent: 'space-between'
      }}>
        {/* Left: Logo */}
        <div className="demo-logo" style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
          <img src={logoImage} alt="Numaris Logo" style={{ height: 32 }} />
        </div>
        
        {/* Center/Right: Navigation */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', marginRight: 40 }}>
          <Menu
            mode="horizontal"
            selectedKeys={[selectedTopKey]}
            items={topMenuItems}
            style={{ 
              borderBottom: 'none', 
              lineHeight: '64px', 
              minWidth: 500,
              justifyContent: 'flex-end',
              background: 'transparent'
            }}
            disabledOverflow
          />
        </div>

        {/* Far Right: Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button type="text" icon={<QuestionCircleOutlined style={{ fontSize: 18, color: '#595959' }} />} />
          <Button type="text" icon={<SettingOutlined style={{ fontSize: 18, color: '#595959' }} />} />
          <Button type="text" icon={<BellOutlined style={{ fontSize: 18, color: '#595959' }} />} />
          <div style={{ marginLeft: 8 }}>
            <Badge dot offset={[-6, 6]} color="#ff4d4f">
              <Avatar 
                icon={<UserOutlined />} 
                style={{ 
                  cursor: 'pointer', 
                  backgroundColor: '#d9d9d9', // Light grey bg as per image
                  color: '#fff' 
                }} 
              />
            </Badge>
          </div>
        </div>
      </Header>
  );
};

export default TopNavigation;
