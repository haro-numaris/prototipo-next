import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Form, Input, Button, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { authAPI } from '@/lib/api';
import { useAuthStore } from '@/lib/authStore';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setUser = useAuthStore((state: any) => state.setUser);

  const onFinish = async (values: { email: string; password: string }) => {
    setLoading(true);
    try {
      const user = await authAPI.login(values.email, values.password);
      setUser(user);
      message.success('¡Inicio de sesión exitoso!');
      navigate('/usuarios');
    } catch (error: any) {
      message.error(error.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px'
    }}>
      <Card
        style={{ width: '100%', maxWidth: 400 }}
        title={
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ margin: 0 }}>Numaris/NEXT</h2>
            <p style={{ margin: '8px 0 0', fontSize: 14, color: '#666' }}>
              Sistema de Gestión de Usuarios
            </p>
          </div>
        }
      >
        <Form
          name="login"
          onFinish={onFinish}
          autoComplete="off"
          layout="vertical"
          size="large"
        >
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Por favor ingrese su email' },
              { type: 'email', message: 'Email no válido' }
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="usuario@empresa.com"
              data-testid="input-email"
            />
          </Form.Item>

          <Form.Item
            label="Contraseña"
            name="password"
            rules={[{ required: true, message: 'Por favor ingrese su contraseña' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Contraseña"
              data-testid="input-password"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loading}
              data-testid="button-login"
            >
              Iniciar Sesión
            </Button>
          </Form.Item>
        </Form>

        <div style={{ marginTop: 16, textAlign: 'center', fontSize: 12, color: '#999' }}>
          <p style={{ margin: 0 }}>Demo: ana.lopez@empresa.com</p>
          <p style={{ margin: 0 }}>Contraseña: password123</p>
        </div>
      </Card>
    </div>
  );
}
