import React, { useEffect } from 'react';
import { Layout, Menu, Avatar, Button } from 'antd';
import { Outlet, useNavigate } from 'react-router-dom';
import { 
  UserOutlined, 
  QuestionCircleOutlined, 
  SettingOutlined,
} from '@ant-design/icons';
import NotificationBell from './NotificationBell';
import logoImage from '@assets/image_1767136106168.png';
import { useCustomModulesStore } from '../../lib/customModulesStore';

const { Header, Content } = Layout;

const MAX_VISIBLE = 7;

const HeaderOnlyLayout: React.FC = () => {
  const navigate = useNavigate();
  const { modules, fetchModules } = useCustomModulesStore();

  useEffect(() => {
    fetchModules();
  }, []);

  const activeModules = modules.filter(m => m.status === 'ACTIVE');
  const customModuleMenuItems = activeModules.map(m => ({
    key: `custom-module-${m.id}`,
    label: m.moduleName,
    onClick: () => navigate(`/modulos/${m.id}/registros`),
  }));

  const allTopMenuItems = [
    { key: 'monitoring', label: 'Monitoreo', onClick: () => navigate('/monitoreo') },
    { key: 'units', label: 'Unidades', onClick: () => navigate('/contenido/unidades') },
    { key: 'devices', label: 'Dispositivos', onClick: () => navigate('/contenido/dispositivos') },
    { key: 'zones', label: 'Zonas', onClick: () => navigate('/contenido/zonas') },
    { key: 'events', label: 'Eventos', onClick: () => navigate('/eventos') },
    ...customModuleMenuItems,
    { key: 'reports', label: 'Reportes', onClick: () => navigate('/reportes') },
    { key: 'rules', label: 'Reglas', onClick: () => navigate('/reglas') },
  ];

  const visibleItems = allTopMenuItems.slice(0, MAX_VISIBLE);
  const overflowItems = allTopMenuItems.slice(MAX_VISIBLE);

  const topMenuItems = [
    ...visibleItems,
    ...(overflowItems.length > 0 ? [{
      key: 'more-menu',
      label: 'Más',
      children: overflowItems
    }] : [])
  ];

  const pathname = window.location.pathname;
  const selectedTopKey = pathname.startsWith('/monitoreo') ? 'monitoring' : 'users';

  return (
    <Layout style={{ minHeight: '100vh', background: '#fff' }}>
      <Header style={{ 
        display: 'flex', 
        alignItems: 'center', 
        background: '#fff', 
        borderBottom: '1px solid #f0f0f0',
        padding: '0 24px',
        height: 64,
        position: 'fixed',
        width: '100%',
        zIndex: 100,
        justifyContent: 'space-between'
      }}>
        <div className="demo-logo" style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => navigate('/usuarios')}>
          <img src={logoImage} alt="Numaris Logo" style={{ height: 32 }} />
        </div>
        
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

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button type="text" icon={<QuestionCircleOutlined style={{ fontSize: 18, color: '#595959' }} />} />
          <Button type="text" icon={<SettingOutlined style={{ fontSize: 18, color: '#595959' }} />} onClick={() => navigate('/config/notificaciones')} />
          <NotificationBell />
          <div style={{ marginLeft: 8 }}>
            <Avatar 
                icon={<UserOutlined />} 
                style={{ 
                  cursor: 'pointer', 
                  backgroundColor: '#d9d9d9',
                  color: '#fff' 
                }} 
              />
          </div>
        </div>
      </Header>
      
      <Layout style={{ marginTop: 64, background: '#fff', height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
        <Content style={{ background: '#fff', height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default HeaderOnlyLayout;
