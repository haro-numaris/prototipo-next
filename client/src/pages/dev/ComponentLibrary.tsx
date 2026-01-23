import React, { useState, useMemo } from 'react';
import { Layout, Menu, Input, Tabs, Card, Button, Modal, Typography, Tag, Badge, Empty, Tooltip } from 'antd';
import { 
  SearchOutlined, 
  CodeOutlined, 
  ExpandOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import { 
  Layers, Users, Shield, Ticket, LogIn, 
  LayoutGrid, FileText, FormInput, PanelLeft, ChevronDown
} from 'lucide-react';

const { Sider, Content } = Layout;
const { Text, Title, Paragraph } = Typography;

interface ComponentItem {
  key: string;
  title: string;
  description: string;
  filePath: string;
}

interface FlowComponents {
  modals: ComponentItem[];
  forms: ComponentItem[];
  inputs: ComponentItem[];
  panels: ComponentItem[];
  dropdowns: ComponentItem[];
}

interface Flow {
  key: string;
  label: string;
  icon: React.ReactNode;
  components: FlowComponents;
}

const FLOWS: Flow[] = [
  {
    key: 'users-module',
    label: 'Módulo de Usuarios',
    icon: <Users size={16} />,
    components: {
      modals: [
        { key: 'profile-detail-modal', title: 'ProfileDetailModal', description: 'Modal para ver detalles de un perfil con permisos', filePath: 'pages/config/UserEdit.tsx' },
        { key: 'new-access-rule-modal', title: 'NewAccessRuleModal', description: 'Modal para crear nueva regla de acceso', filePath: 'components/config/NewAccessRuleModal.tsx' },
      ],
      forms: [
        { key: 'user-invite-form', title: 'UserInviteForm', description: 'Formulario para invitar nuevos usuarios', filePath: 'pages/config/UserInvite.tsx' },
        { key: 'user-edit-form', title: 'UserEditForm', description: 'Formulario para editar usuarios existentes', filePath: 'pages/config/UserEdit.tsx' },
        { key: 'profile-form', title: 'ProfileForm', description: 'Formulario para crear/editar perfiles', filePath: 'pages/config/ProfileFormPage.tsx' },
      ],
      inputs: [
        { key: 'profile-permissions', title: 'ProfilePermissions', description: 'Matriz de permisos para perfiles', filePath: 'components/config/ProfilePermissions.tsx' },
        { key: 'access-control-form', title: 'AccessControlForm', description: 'Control de acceso con reglas y restricciones', filePath: 'components/config/AccessControlForm.tsx' },
      ],
      panels: [
        { key: 'user-detail-panel', title: 'UserDetailPanel', description: 'Panel de detalle de usuario', filePath: 'pages/config/UserDetail.tsx' },
        { key: 'profile-detail-panel', title: 'ProfileDetailPanel', description: 'Panel de detalle de perfil', filePath: 'pages/config/ProfileDetail.tsx' },
      ],
      dropdowns: [
        { key: 'user-actions-dropdown', title: 'UserActionsDropdown', description: 'Menú de acciones para usuarios', filePath: 'pages/config/UsersList.tsx' },
      ],
    },
  },
  {
    key: 'access-control',
    label: 'Control de Acceso',
    icon: <Shield size={16} />,
    components: {
      modals: [
        { key: 'transfer-modal', title: 'TransferModal', description: 'Modal para seleccionar registros con transfer', filePath: 'pages/config/ScopeFormPage.tsx' },
      ],
      forms: [
        { key: 'scope-form', title: 'ScopeFormPage', description: 'Formulario completo para reglas de acceso', filePath: 'pages/config/ScopeFormPage.tsx' },
      ],
      inputs: [
        { key: 'tag-selector', title: 'TagSelector', description: 'Selector de etiquetas con popover', filePath: 'pages/config/ScopeFormPage.tsx' },
        { key: 'record-selector', title: 'RecordSelector', description: 'Selector de registros específicos', filePath: 'pages/config/ScopeFormPage.tsx' },
      ],
      panels: [
        { key: 'scope-detail', title: 'ScopeDetail', description: 'Detalle de regla de acceso', filePath: 'pages/config/ScopeDetail.tsx' },
      ],
      dropdowns: [],
    },
  },
  {
    key: 'support-tickets',
    label: 'Tickets de Soporte',
    icon: <Ticket size={16} />,
    components: {
      modals: [],
      forms: [
        { key: 'support-session-new', title: 'SupportSessionNew', description: 'Crear nueva sesión de soporte', filePath: 'pages/config/SupportSessionNew.tsx' },
      ],
      inputs: [],
      panels: [
        { key: 'support-session-detail', title: 'SupportSessionDetail', description: 'Detalle de sesión con chat', filePath: 'pages/config/SupportSessionDetail.tsx' },
      ],
      dropdowns: [],
    },
  },
  {
    key: 'login-flow',
    label: 'Flujo de Login',
    icon: <LogIn size={16} />,
    components: {
      modals: [],
      forms: [
        { key: 'login-form', title: 'LoginForm', description: 'Formulario de inicio de sesión', filePath: 'pages/Login.tsx' },
      ],
      inputs: [],
      panels: [],
      dropdowns: [],
    },
  },
];

const CATEGORY_TABS = [
  { key: 'all', label: 'Todos', icon: <LayoutGrid size={14} /> },
  { key: 'modals', label: 'Modales', icon: <FileText size={14} /> },
  { key: 'forms', label: 'Formularios', icon: <FormInput size={14} /> },
  { key: 'inputs', label: 'Inputs', icon: <FormInput size={14} /> },
  { key: 'panels', label: 'Paneles', icon: <PanelLeft size={14} /> },
  { key: 'dropdowns', label: 'Dropdowns', icon: <ChevronDown size={14} /> },
];

const ComponentLibrary: React.FC = () => {
  const [searchValue, setSearchValue] = useState('');
  const [selectedFlow, setSelectedFlow] = useState<string>('users-module');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [codeModalOpen, setCodeModalOpen] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState<ComponentItem | null>(null);

  const filteredFlows = useMemo(() => {
    if (!searchValue.trim()) return FLOWS;
    
    const searchLower = searchValue.toLowerCase();
    return FLOWS.filter(flow => {
      if (flow.label.toLowerCase().includes(searchLower)) return true;
      
      const allComponents = [
        ...flow.components.modals,
        ...flow.components.forms,
        ...flow.components.inputs,
        ...flow.components.panels,
        ...flow.components.dropdowns,
      ];
      
      return allComponents.some(comp => 
        comp.title.toLowerCase().includes(searchLower) ||
        comp.description.toLowerCase().includes(searchLower)
      );
    });
  }, [searchValue]);

  const currentFlow = FLOWS.find(f => f.key === selectedFlow);

  const getComponentsForCategory = (flow: Flow, category: string): ComponentItem[] => {
    if (category === 'all') {
      return [
        ...flow.components.modals,
        ...flow.components.forms,
        ...flow.components.inputs,
        ...flow.components.panels,
        ...flow.components.dropdowns,
      ];
    }
    return flow.components[category as keyof FlowComponents] || [];
  };

  const getCategoryBadge = (category: keyof FlowComponents): string => {
    switch (category) {
      case 'modals': return 'Modal';
      case 'forms': return 'Form';
      case 'inputs': return 'Input';
      case 'panels': return 'Panel';
      case 'dropdowns': return 'Dropdown';
      default: return '';
    }
  };

  const getCategoryColor = (category: string): string => {
    switch (category) {
      case 'modals': return 'blue';
      case 'forms': return 'green';
      case 'inputs': return 'orange';
      case 'panels': return 'purple';
      case 'dropdowns': return 'cyan';
      default: return 'default';
    }
  };

  const getComponentCategory = (component: ComponentItem, flow: Flow): string => {
    if (flow.components.modals.some(c => c.key === component.key)) return 'modals';
    if (flow.components.forms.some(c => c.key === component.key)) return 'forms';
    if (flow.components.inputs.some(c => c.key === component.key)) return 'inputs';
    if (flow.components.panels.some(c => c.key === component.key)) return 'panels';
    if (flow.components.dropdowns.some(c => c.key === component.key)) return 'dropdowns';
    return '';
  };

  const handleViewCode = (component: ComponentItem) => {
    setSelectedComponent(component);
    setCodeModalOpen(true);
  };

  const componentsToShow = currentFlow ? getComponentsForCategory(currentFlow, selectedCategory) : [];

  const menuItems = filteredFlows.map(flow => ({
    key: flow.key,
    icon: flow.icon,
    label: (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <span>{flow.label}</span>
        <Badge 
          count={Object.values(flow.components).flat().length} 
          style={{ backgroundColor: '#f0f0f0', color: '#666', fontSize: 11 }}
        />
      </div>
    ),
  }));

  return (
    <Layout style={{ minHeight: '100vh', background: '#fff' }}>
      <Sider 
        width={260} 
        style={{ 
          background: '#fff', 
          borderRight: '1px solid #E8E8E8',
          position: 'fixed',
          height: '100vh',
          left: 0,
          top: 0,
          overflow: 'auto'
        }}
      >
        <div style={{ padding: '20px 16px', borderBottom: '1px solid #E8E8E8' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Layers size={20} color="#1677FF" />
            <Title level={5} style={{ margin: 0 }}>Biblioteca de Componentes</Title>
          </div>
          <Input
            placeholder="Buscar componentes..."
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            allowClear
          />
        </div>
        
        <div style={{ padding: '8px 0' }}>
          <div style={{ padding: '8px 16px' }}>
            <Text type="secondary" style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase' }}>
              Flujos
            </Text>
          </div>
          <Menu
            mode="inline"
            selectedKeys={[selectedFlow]}
            onClick={({ key }) => setSelectedFlow(key)}
            items={menuItems}
            style={{ border: 'none' }}
          />
        </div>
      </Sider>
      
      <Content style={{ marginLeft: 260, padding: 24, background: '#fff', minHeight: '100vh' }}>
        {currentFlow ? (
          <>
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                <div style={{ 
                  width: 40, 
                  height: 40, 
                  borderRadius: 8, 
                  background: '#E6F4FF', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: '#1677FF'
                }}>
                  {currentFlow.icon}
                </div>
                <div>
                  <Title level={4} style={{ margin: 0 }}>{currentFlow.label}</Title>
                  <Text type="secondary">
                    {Object.values(currentFlow.components).flat().length} componentes
                  </Text>
                </div>
              </div>
            </div>

            <Tabs
              activeKey={selectedCategory}
              onChange={setSelectedCategory}
              items={CATEGORY_TABS.map(tab => ({
                key: tab.key,
                label: (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {tab.icon}
                    {tab.label}
                    <Badge 
                      count={tab.key === 'all' 
                        ? Object.values(currentFlow.components).flat().length 
                        : (currentFlow.components[tab.key as keyof FlowComponents] || []).length
                      }
                      style={{ backgroundColor: '#f5f5f5', color: '#666', marginLeft: 4 }}
                      size="small"
                    />
                  </span>
                ),
              }))}
              style={{ marginBottom: 24 }}
            />

            {componentsToShow.length > 0 ? (
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
                gap: 16 
              }}>
                {componentsToShow.map(component => {
                  const category = getComponentCategory(component, currentFlow);
                  return (
                    <Card
                      key={component.key}
                      hoverable
                      style={{ borderRadius: 8, border: '1px solid #E8E8E8' }}
                      bodyStyle={{ padding: 16 }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                        <div>
                          <Text strong style={{ fontSize: 15 }}>{component.title}</Text>
                          <Tag color={getCategoryColor(category)} style={{ marginLeft: 8, fontSize: 11 }}>
                            {getCategoryBadge(category as keyof FlowComponents)}
                          </Tag>
                        </div>
                      </div>
                      <Paragraph type="secondary" style={{ margin: '8px 0 12px', fontSize: 13 }}>
                        {component.description}
                      </Paragraph>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Tooltip title={component.filePath}>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            <FileTextOutlined style={{ marginRight: 4 }} />
                            {component.filePath.split('/').pop()}
                          </Text>
                        </Tooltip>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <Button 
                            size="small" 
                            icon={<CodeOutlined />}
                            onClick={() => handleViewCode(component)}
                          >
                            Ver código
                          </Button>
                          <Button 
                            size="small" 
                            icon={<ExpandOutlined />}
                            type="primary"
                          >
                            Preview
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Empty description="No hay componentes en esta categoría" />
            )}
          </>
        ) : (
          <Empty description="Selecciona un flujo del menú" />
        )}
      </Content>

      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CodeOutlined />
            <span>{selectedComponent?.title}</span>
          </div>
        }
        open={codeModalOpen}
        onCancel={() => setCodeModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setCodeModalOpen(false)}>
            Cerrar
          </Button>,
          <Button key="copy" type="primary" onClick={() => {
            navigator.clipboard.writeText(`// Ver archivo: ${selectedComponent?.filePath}`);
          }}>
            Copiar ruta
          </Button>
        ]}
        width={800}
      >
        {selectedComponent && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Text type="secondary">Ubicación del archivo:</Text>
              <div style={{ 
                background: '#f5f5f5', 
                padding: '8px 12px', 
                borderRadius: 6,
                fontFamily: 'monospace',
                marginTop: 4
              }}>
                client/src/{selectedComponent.filePath}
              </div>
            </div>
            <div>
              <Text type="secondary">Descripción:</Text>
              <Paragraph style={{ marginTop: 4 }}>
                {selectedComponent.description}
              </Paragraph>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default ComponentLibrary;
