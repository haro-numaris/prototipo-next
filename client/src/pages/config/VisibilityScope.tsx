import React from 'react';
import { Typography, Card } from 'antd';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

const { Title, Paragraph } = Typography;

const VisibilityScope: React.FC = () => {
  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader title="Alcance de visibilidad" />
      </div>
      
      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <ModulePanel>
          <div style={{ maxWidth: 800 }}>
            <Title level={5} style={{ marginTop: 0 }}>Configuración global</Title>
            <Paragraph style={{ color: '#666' }}>
              Configure las reglas y etiquetas globales que definen cómo se otorga el acceso a recursos por defecto.
              Estos ajustes determinan qué información pueden ver los usuarios cuando tienen acceso restringido.
            </Paragraph>
            <Card style={{ marginTop: 20, background: '#fafafa', border: '1px dashed #d9d9d9' }} bordered={false}>
              <div style={{ textAlign: 'center', padding: '20px 0', color: '#999' }}>
                <p>Catálogo de etiquetas de visibilidad (Próximamente)</p>
                <p style={{ fontSize: 12 }}>Aquí podrá gestionar las etiquetas disponibles para segmentar la flota.</p>
              </div>
            </Card>
          </div>
        </ModulePanel>
      </div>
    </div>
  );
};

export default VisibilityScope;
