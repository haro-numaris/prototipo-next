import React, { ReactNode } from 'react';

interface DevWrapProps {
  children: ReactNode;
  name: string;
  id?: string;
  file?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const DevWrap: React.FC<DevWrapProps> = ({ 
  children, 
  name, 
  id, 
  file, 
  className,
  style 
}) => {
  return (
    <div 
      data-dev-name={name}
      data-dev-id={id}
      data-dev-file={file}
      className={className}
      style={{ display: 'contents', ...style }} // display: contents to avoid affecting layout
    >
      {children}
    </div>
  );
};
