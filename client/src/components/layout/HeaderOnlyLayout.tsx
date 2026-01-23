import React from 'react';
import { Layout, Menu, Avatar, Button, Badge } from 'antd';
import { Outlet, useNavigate } from 'react-router-dom';
import { 
  UserOutlined, 
  QuestionCircleOutlined, 
  SettingOutlined,
  BellOutlined,
} from '@ant-design/icons';
import logoImage from '@assets/image_1767136106168.png';

const { Header, Content } = Layout;

const HeaderOnlyLayout: React.FC = () => {
  const navigate = useNavigate();

  const allTopMenuItems = [
    { key: 'monitoring', label: 'Monitoreo' },
    { key: 'units', label: 'Unidades' },
    { key: 'devices', label: 'Dispositivos' },
    { key: 'zones', label: 'Zonas' },
    { key: 'events', label: 'Eventos' },
    { key: 'reports', label: 'Reportes' },
    { key: 'users', label: 'Usuarios' },
  ];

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

  const selectedTopKey = 'users';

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
          <Button type="text" icon={<SettingOutlined style={{ fontSize: 18, color: '#595959' }} />} />
          <Button type="text" icon={<BellOutlined style={{ fontSize: 18, color: '#595959' }} />} />
          <div style={{ marginLeft: 8 }}>
            <Badge dot offset={[-6, 6]} color="#ff4d4f">
              <Avatar 
                icon={<UserOutlined />} 
                style={{ 
                  cursor: 'pointer', 
                  backgroundColor: '#d9d9d9',
                  color: '#fff' 
                }} 
              />
            </Badge>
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
