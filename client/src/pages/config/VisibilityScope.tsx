import React from 'react';
import { Typography, Card } from 'antd';

const { Title, Paragraph } = Typography;

const VisibilityScope: React.FC = () => {
  return (
    <div style={{ padding: 24, background: '#fff', borderRadius: 8 }}>
      <Title level={4}>Alcance de visibilidad</Title>
      <Paragraph>
        Configure las reglas y etiquetas globales que definen cómo se otorga el acceso a recursos por defecto.
      </Paragraph>
      <Card style={{ marginTop: 20 }}>
        <p>Catálogo de etiquetas de visibilidad (Próximamente)</p>
      </Card>
    </div>
  );
};

export default VisibilityScope;
