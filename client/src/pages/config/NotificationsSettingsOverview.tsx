import React, { useState } from 'react';
import { Typography, Card, Tag, Button, message, Collapse } from 'antd';
import {
  BellOutlined, MailOutlined, MobileOutlined, DesktopOutlined,
  CopyOutlined, WarningOutlined, ClockCircleOutlined, ThunderboltOutlined,
  ArrowRightOutlined, InfoCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text, Paragraph } = Typography;

const variables = [
  '{{event_message}}', '{{unit_name}}', '{{unit_id}}', '{{device_name}}', '{{device_id}}',
  '{{zone_name}}', '{{zone_id}}', '{{rule_name}}', '{{rule_id}}',
  '{{severity}}', '{{timestamp}}', '{{context_url}}', '{{count}}', '{{speed}}',
];

const NotificationsSettingsOverview: React.FC = () => {
  const navigate = useNavigate();

  const copyVariable = (v: string) => {
    navigator.clipboard.writeText(v);
    message.success(`Variable ${v} copiada`);
  };

  const sectionCard = { border: '1px solid #f0f0f0', borderRadius: 8, marginBottom: 16 };

  return (
    <div style={{ padding: 24, overflow: 'auto', height: '100%' }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }} data-testid="text-page-title">Notificaciones</Title>
        <Text type="secondary" data-testid="text-page-subtitle">
          Resumen de la configuración de notificaciones del sistema V1
        </Text>
      </div>

      <Card style={sectionCard} data-testid="card-channels">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <BellOutlined style={{ color: '#1867FF', fontSize: 18 }} />
          <Title level={5} style={{ margin: 0 }}>Canales soportados (V1)</Title>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {[
            { icon: <DesktopOutlined style={{ fontSize: 24, color: '#1867FF' }} />, title: 'Web (In-app)', desc: 'Centro de notificaciones en la plataforma. Siempre activo.' },
            { icon: <MobileOutlined style={{ fontSize: 24, color: '#52c41a' }} />, title: 'Push Móvil', desc: 'Notificaciones push a dispositivos iOS y Android.' },
            { icon: <MailOutlined style={{ fontSize: 24, color: '#faad14' }} />, title: 'Email', desc: 'Correo electrónico con plantillas personalizables.' },
          ].map((ch) => (
            <div key={ch.title} style={{ padding: 16, background: '#fafafa', borderRadius: 8, textAlign: 'center' }}>
              {ch.icon}
              <Text strong style={{ display: 'block', marginTop: 8 }}>{ch.title}</Text>
              <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginTop: 4 }}>{ch.desc}</Text>
            </div>
          ))}
        </div>
      </Card>

      <Card style={sectionCard} data-testid="card-event-message">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <ThunderboltOutlined style={{ color: '#722ed1', fontSize: 18 }} />
          <Title level={5} style={{ margin: 0 }}>Mensaje de evento (en reglas)</Title>
        </div>
        <Paragraph style={{ color: '#595959', marginBottom: 16 }}>
          Al configurar una regla, el usuario escribe un único mensaje de evento y selecciona los canales por los que desea recibir la notificación. 
          Este mensaje se reutiliza en todos los canales seleccionados.
        </Paragraph>

        <Collapse
          ghost
          style={{ marginBottom: 16 }}
          items={[{
            key: 'examples',
            label: <Text strong style={{ color: '#722ed1' }}>Ver ejemplo sugerido</Text>,
            children: (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ padding: 12, background: '#f9f0ff', border: '1px solid #d3adf7', borderRadius: 8 }}>
                  <Text strong style={{ display: 'block', marginBottom: 4 }}>Telemetría</Text>
                  <Text style={{ color: '#595959', fontSize: 13 }}>
                    Exceso de velocidad detectado en {'{{unit_name}}'}. Velocidad: {'{{speed}}'}. Regla: {'{{rule_name}}'}.
                  </Text>
                </div>
                <div style={{ padding: 12, background: '#f9f0ff', border: '1px solid #d3adf7', borderRadius: 8 }}>
                  <Text strong style={{ display: 'block', marginBottom: 4 }}>Zona</Text>
                  <Text style={{ color: '#595959', fontSize: 13 }}>
                    {'{{unit_name}}'} ha salido de la zona {'{{zone_name}}'}. Regla: {'{{rule_name}}'}.
                  </Text>
                </div>
              </div>
            ),
          }]}
        />

        <Text strong style={{ display: 'block', marginBottom: 8 }}>Variables disponibles</Text>
        <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginBottom: 12 }}>
          Haz clic en una variable para copiarla al portapapeles
        </Text>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {variables.map((v) => (
            <Tag
              key={v}
              style={{ cursor: 'pointer', borderColor: '#d3adf7', background: '#f9f0ff', borderRadius: 4, fontSize: 12 }}
              onClick={() => copyVariable(v)}
              data-testid={`tag-copy-${v.replace(/[{}]/g, '')}`}
            >
              <CopyOutlined style={{ color: '#722ed1', marginRight: 4, fontSize: 10 }} />
              <span style={{ color: '#722ed1' }}>{v}</span>
            </Tag>
          ))}
        </div>
      </Card>

      <Card style={sectionCard} data-testid="card-dedupe">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <ClockCircleOutlined style={{ color: '#1867FF', fontSize: 18 }} />
          <Title level={5} style={{ margin: 0 }}>Deduplicación y Cooldown</Title>
        </div>
        <Paragraph style={{ color: '#595959' }}>
          Cuando una misma regla genera eventos repetidos para la misma unidad en un período corto, 
          el sistema agrupa las notificaciones automáticamente e incrementa un contador de ocurrencias.
          Esto evita saturar a los usuarios con alertas duplicadas.
        </Paragraph>
        <div style={{ background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 8, padding: 12 }}>
          <Text style={{ color: '#389e0d', fontSize: 13 }}>
            <InfoCircleOutlined style={{ marginRight: 6 }} />
            Ejemplo: Si "Exceso de velocidad" se activa 5 veces en 10 minutos para la misma unidad, 
            el usuario recibe una sola notificación con el indicador "×5".
          </Text>
        </div>
      </Card>

      <Card style={sectionCard} data-testid="card-length">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <WarningOutlined style={{ color: '#faad14', fontSize: 18 }} />
          <Title level={5} style={{ margin: 0 }}>Recomendaciones de longitud</Title>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div style={{ padding: 16, background: '#fff7e6', border: '1px solid #ffe58f', borderRadius: 8 }}>
            <MobileOutlined style={{ color: '#faad14', fontSize: 20 }} />
            <Text strong style={{ display: 'block', marginTop: 8 }}>Push Móvil</Text>
            <Text style={{ fontSize: 13 }}>Máximo recomendado: <strong>120 caracteres</strong></Text>
            <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginTop: 4 }}>
              Los mensajes más largos se truncan en la notificación del dispositivo.
            </Text>
          </div>
          <div style={{ padding: 16, background: '#fff7e6', border: '1px solid #ffe58f', borderRadius: 8 }}>
            <MailOutlined style={{ color: '#faad14', fontSize: 20 }} />
            <Text strong style={{ display: 'block', marginTop: 8 }}>Asunto de Email</Text>
            <Text style={{ fontSize: 13 }}>Recomendado: <strong>≤ 78 caracteres</strong></Text>
            <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginTop: 4 }}>
              Asuntos más largos pueden cortarse en algunos clientes de correo.
            </Text>
          </div>
        </div>
      </Card>

      <Card style={sectionCard} data-testid="card-links">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <ArrowRightOutlined style={{ color: '#1867FF', fontSize: 18 }} />
          <Title level={5} style={{ margin: 0 }}>Enlaces rápidos</Title>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <Button
            type="primary"
            ghost
            icon={<BellOutlined />}
            onClick={() => navigate('/notificaciones')}
            data-testid="button-go-notifications"
          >
            Ir al Centro de Notificaciones
          </Button>
          <Button
            type="primary"
            ghost
            icon={<ThunderboltOutlined />}
            onClick={() => navigate('/reglas')}
            data-testid="button-go-rules"
          >
            Ir a Reglas
          </Button>
          <Button
            type="default"
            icon={<MailOutlined />}
            onClick={() => navigate('/usuarios/plantillas-email')}
            data-testid="button-go-templates"
          >
            Plantillas de Email
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default NotificationsSettingsOverview;
