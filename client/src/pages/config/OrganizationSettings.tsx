import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Typography, Card, Form, Input, Select, Button, Upload, Row, Col, Alert, Modal, message, Space, Avatar 
} from 'antd';
import { 
  UploadOutlined, SaveOutlined, SafetyCertificateOutlined, WarningOutlined, UserOutlined 
} from '@ant-design/icons';
import { ModulePageHeader } from '../../components/common/ModuleComponents';
import { INITIAL_DATA, ORGANIZATION, User } from '../../lib/mockData';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

const OrganizationSettings: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  
  // Mock current user (Owner)
  // In a real app, this would come from auth context
  // We grab the first user who is marked as owner in our mock data
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_DATA.users.find(u => u.isOwner) || INITIAL_DATA.users[0]);
  
  // Organization state
  const [orgData, setOrgData] = useState(ORGANIZATION);
  const [loading, setLoading] = useState(false);

  // Transfer ownership state
  const [selectedSuccessor, setSelectedSuccessor] = useState<string | null>(null);

  // Filter potential successors: must be Admin and not the current user
  const potentialSuccessors = INITIAL_DATA.users.filter(u => 
    u.profileId === 'sys-admin' && u.id !== currentUser.id && u.status === 'active'
  );

  const handleSaveIdentity = (values: any) => {
    setLoading(true);
    setTimeout(() => {
      setOrgData({ ...orgData, ...values });
      setLoading(false);
      message.success('Configuración de organización actualizada correctamente');
    }, 1000);
  };

  const handleTransferOwnership = () => {
    if (!selectedSuccessor) return;
    
    const successor = INITIAL_DATA.users.find(u => u.id === selectedSuccessor);
    if (!successor) return;

    Modal.confirm({
      title: '¿Estás seguro de transferir la propiedad?',
      icon: <WarningOutlined style={{ color: 'red' }} />,
      content: (
        <div>
          <Paragraph>
            Estás a punto de transferir la propiedad de la cuenta a <strong>{successor.name}</strong>.
          </Paragraph>
          <Paragraph type="danger" strong>
            Esta acción es irreversible. Dejarás de tener acceso a la zona de riesgo y perderás los derechos de dueño.
          </Paragraph>
        </div>
      ),
      okText: 'Sí, transferir propiedad',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk() {
        // Simulate transfer logic
        message.loading({ content: 'Procesando transferencia...', key: 'transfer' });
        
        setTimeout(() => {
          // Update mock state locally for visual feedback
          const updatedUser = { ...currentUser, isOwner: false };
          setCurrentUser(updatedUser);
          
          message.success({ content: `Propiedad transferida a ${successor.name}`, key: 'transfer' });
          
          // Force page reload or redirect could happen here, but we'll just let React state update the view
          // The Risk Zone card should disappear
        }, 1500);
      }
    });
  };

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title="Organización" 
          backAction={() => navigate('/usuarios')}
        />
      </div>

      <div style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
        <div style={{ width: '100%' }}>
          
          {/* Identity Card */}
          <Card 
            id="identity"
            title="Identidad Corporativa" 
            bordered 
            style={{ marginBottom: 24, borderColor: '#f0f0f0', boxShadow: 'none' }}
          >
            <Form
              layout="vertical"
              initialValues={orgData}
              onFinish={handleSaveIdentity}
              form={form}
            >
              <Row gutter={[32, 24]} align="middle">
                <Col xs={24} sm={6} style={{ display: 'flex', justifyContent: 'center' }}>
                  <Form.Item label="Logo de la Empresa" style={{ textAlign: 'center', width: '100%' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                      <div style={{ 
                        width: 140, 
                        height: 140, 
                        border: '1px solid #f0f0f0', 
                        borderRadius: '50%',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        background: '#fafafa',
                        overflow: 'hidden',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                      }}>
                        <img 
                          src="https://via.placeholder.com/150?text=LOGO" 
                          alt="Logo" 
                          style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} 
                        />
                      </div>
                      <Upload showUploadList={false}>
                        <Button icon={<UploadOutlined />}>Cambiar Logo</Button>
                      </Upload>
                    </div>
                  </Form.Item>
                </Col>
                
                <Col xs={24} sm={18}>
                  <Row gutter={24}>
                    <Col span={24}>
                       <Form.Item 
                        label="Nombre de la Organización" 
                        name="name"
                        rules={[{ required: true, message: 'Por favor ingrese el nombre' }]}
                      >
                        <Input size="large" />
                      </Form.Item>
                    </Col>
                    
                    <Col span={24}>
                      <Form.Item 
                        label="Zona Horaria por defecto" 
                        name="timezone"
                        rules={[{ required: true, message: 'Por favor seleccione la zona horaria' }]}
                      >
                        <Select size="large">
                          <Option value="America/Mexico_City">America/Mexico_City (GMT-6)</Option>
                          <Option value="America/Bogota">America/Bogota (GMT-5)</Option>
                          <Option value="America/Argentina/Buenos_Aires">America/Argentina/Buenos_Aires (GMT-3)</Option>
                          <Option value="Europe/Madrid">Europe/Madrid (GMT+1)</Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    
                    <Col span={24} style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
                      <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={loading} size="large">
                        Guardar Cambios
                      </Button>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Form>
          </Card>

          {/* Risk Zone - Only for Owner */}
          {currentUser.isOwner ? (
            <Card 
              id="risk-zone"
              title={
                <Space>
                  <SafetyCertificateOutlined style={{ color: '#cf1322' }} />
                  <span style={{ color: '#cf1322' }}>Zona de Riesgo: Transferencia de Propiedad</span>
                </Space>
              }
              style={{ border: '1px solid #ffa39e', background: '#fff1f0', boxShadow: 'none' }}
              headStyle={{ borderBottom: '1px solid #ffa39e', background: '#fff1f0' }}
            >
              <Row gutter={24}>
                <Col span={24}>
                  <Alert
                    message="Acción Irreversible"
                    description="Esta acción transferirá todos los derechos de facturación y administración legal de la cuenta a otro usuario. Una vez confirmada, perderás tu estatus de Propietario."
                    type="error"
                    showIcon
                    style={{ marginBottom: 24 }}
                  />
                  
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Seleccionar Sucesor</Text>
                    <Paragraph type="secondary" style={{ marginBottom: 8 }}>
                      Solo usuarios con perfil de Administrador pueden recibir la propiedad.
                    </Paragraph>
                    <Select 
                      style={{ width: '100%' }} 
                      placeholder="Seleccionar un administrador..."
                      size="large"
                      onChange={setSelectedSuccessor}
                      value={selectedSuccessor}
                      optionLabelProp="label"
                    >
                      {potentialSuccessors.map(user => (
                        <Option key={user.id} value={user.id} label={user.name}>
                          <Space>
                            <Avatar size="small" icon={<UserOutlined />} />
                            {user.name} ({user.email})
                          </Space>
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <Button 
                      type="primary" 
                      danger 
                      size="large"
                      disabled={!selectedSuccessor}
                      onClick={handleTransferOwnership}
                    >
                      Transferir Propiedad
                    </Button>
                  </div>
                </Col>
              </Row>
            </Card>
          ) : (
            <Alert 
              message="Información"
              description="Solo el propietario de la cuenta puede ver las opciones de transferencia de propiedad."
              type="info"
              showIcon
            />
          )}

        </div>
      </div>
    </div>
  );
};

export default OrganizationSettings;
