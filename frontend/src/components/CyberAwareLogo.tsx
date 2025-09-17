import React from 'react';
import Image from 'next/image';

interface CyberAwareLogoProps {
  width?: number;
  height?: number;
  className?: string;
  animated?: boolean;
}

const CyberAwareLogo: React.FC<CyberAwareLogoProps> = ({ 
  width = 400, 
  height = 400, 
  className = "",
  animated = false 
}) => {
  return (
    <div className={`cyber-aware-logo ${className} ${animated ? 'animate-pulse-glow' : ''}`}>
      <Image
        src="/cyber-aware-logo.png"
        alt="CYBER-AWARE TNI AU LMS Logo"
        width={width}
        height={height}
        className="object-contain w-full h-full"
        priority
      />
    </div>
  );
};

export default CyberAwareLogo;