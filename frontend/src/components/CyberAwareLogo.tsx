import React from 'react';

interface CyberAwareLogoProps {
  width?: number;
  height?: number;
  className?: string;
  animated?: boolean;
}

const CyberAwareLogo: React.FC<CyberAwareLogoProps> = ({ 
  width = 200, 
  height = 200, 
  className = "",
  animated = false 
}) => {
  return (
    <div className={`cyber-aware-logo ${className} ${animated ? 'animate-pulse' : ''}`}>
      <div className="flex flex-col items-center justify-center">
        {/* Logo TNI AU */}
        <img 
          src="/tni-au-logo.png" 
          alt="Logo TNI AU" 
          width={width}
          height={height}
          className="object-contain"
        />
      </div>
    </div>
  );
};

export default CyberAwareLogo;
