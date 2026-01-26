import React from 'react';
import { Button, Typography } from 'antd';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface CustomPaginationProps {
  current: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
  itemName?: string;
  style?: React.CSSProperties;
}

export const CustomPagination: React.FC<CustomPaginationProps> = ({
  current,
  pageSize,
  total,
  onChange,
  itemName = 'Items',
  style
}) => {
  const start = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const end = Math.min(current * pageSize, total);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const handlePrev = () => {
    if (current > 1) {
      onChange(current - 1);
    }
  };

  const handleNext = () => {
    if (current < totalPages) {
      onChange(current + 1);
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      gap: 16,
      ...style 
    }}>
      <Button 
        type="text"
        icon={<LeftOutlined style={{ fontSize: 12 }} />} 
        onClick={handlePrev}
        disabled={current === 1}
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: '#F5F5F5',
          border: '1px solid #F0F0F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: current === 1 ? '#bfbfbf' : '#595959'
        }}
      />
      
      <Text style={{ fontSize: 14, color: '#1F1F1F' }}>
        {total === 0 ? `0 ${itemName}` : `${start} - ${end} ${itemName}`}
      </Text>

      <Button 
        type="text"
        icon={<RightOutlined style={{ fontSize: 12 }} />} 
        onClick={handleNext}
        disabled={current === totalPages}
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: '#F5F5F5',
          border: '1px solid #F0F0F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: current === totalPages ? '#bfbfbf' : '#595959'
        }}
      />
    </div>
  );
};
