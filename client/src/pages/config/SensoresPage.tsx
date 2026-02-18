import React from 'react';
import { Typography, Empty } from 'antd';
import { ModulePageHeader } from '../../components/common/ModuleComponents';
import { ConfigCard } from '../../components/common/ConfigComponents';

const { Text } = Typography;

const SensoresPage: React.FC = () => {
  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader title="Sensores" />
      </div>
      <div style={{ padding: '0 24px 24px 24px', overflowY: 'auto', flex: 1 }}>
        <ConfigCard>
          <Empty
            description={<Text style={{ color: '#667085' }}>La configuración de sensores estará disponible próximamente.</Text>}
            data-testid="text-empty-sensores"
          />
        </ConfigCard>
      </div>
    </div>
  );
};

export default SensoresPage;
