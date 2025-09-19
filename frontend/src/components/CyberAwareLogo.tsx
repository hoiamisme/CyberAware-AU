import React from 'react';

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
    <div className={`cyber-aware-logo ${className} ${animated ? 'animate-pulse' : ''}`}>
      <svg
        width={width}
        height={height}
        viewBox="0 0 400 400"
        className="object-contain w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Background Circle */}
        <defs>
          <radialGradient id="bgGradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="50%" stopColor="#1e40af" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </radialGradient>
          <linearGradient id="shieldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="50%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#0ea5e9" />
          </linearGradient>
          <linearGradient id="textGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        
        {/* Background */}
        <circle cx="200" cy="200" r="195" fill="url(#bgGradient)" stroke="#3b82f6" strokeWidth="2"/>
        
        {/* Shield Icon */}
        <path
          d="M200 50 L260 80 L260 160 Q260 190 240 210 Q220 230 200 240 Q180 230 160 210 Q140 190 140 160 L140 80 Z"
          fill="url(#shieldGradient)"
          stroke="#ffffff"
          strokeWidth="3"
        />
        
        {/* Lock in Shield */}
        <rect x="180" y="140" width="40" height="30" rx="5" fill="#ffffff" />
        <path
          d="M185 140 L185 125 Q185 115 195 115 Q205 115 205 125 L205 140"
          fill="none"
          stroke="#1e40af"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="200" cy="155" r="3" fill="#1e40af" />
        
        {/* TNI AU Wings */}
        <path
          d="M120 120 Q100 110 90 130 Q100 140 120 135 L140 140 Q160 135 170 125 Q160 115 140 120 Z"
          fill="#fbbf24"
          stroke="#d97706"
          strokeWidth="2"
        />
        <path
          d="M280 120 Q300 110 310 130 Q300 140 280 135 L260 140 Q240 135 230 125 Q240 115 260 120 Z"
          fill="#fbbf24"
          stroke="#d97706"
          strokeWidth="2"
        />
        
        {/* Cyber Circuit Lines */}
        <g stroke="#06b6d4" strokeWidth="2" fill="none" opacity="0.7">
          <circle cx="120" cy="200" r="8" />
          <circle cx="280" cy="200" r="8" />
          <circle cx="200" cy="300" r="8" />
          <line x1="128" y1="200" x2="180" y2="240" />
          <line x1="272" y1="200" x2="220" y2="240" />
          <line x1="200" y1="292" x2="200" y2="270" />
        </g>
        
        {/* Text: CYBER-AWARE */}
        <text
          x="200"
          y="290"
          textAnchor="middle"
          fontSize="32"
          fontWeight="bold"
          fill="url(#textGradient)"
          fontFamily="Arial, sans-serif"
        >
          CYBER-AWARE
        </text>
        
        {/* Text: TNI AU */}
        <text
          x="200"
          y="320"
          textAnchor="middle"
          fontSize="24"
          fontWeight="bold"
          fill="#ffffff"
          fontFamily="Arial, sans-serif"
        >
          TNI AU
        </text>
        
        {/* Text: LMS */}
        <text
          x="200"
          y="345"
          textAnchor="middle"
          fontSize="16"
          fontWeight="normal"
          fill="#a3a3a3"
          fontFamily="Arial, sans-serif"
        >
          Learning Management System
        </text>
        
        {/* Animated Pulse Ring (if animated) */}
        {animated && (
          <circle
            cx="200"
            cy="200"
            r="190"
            fill="none"
            stroke="#06b6d4"
            strokeWidth="2"
            opacity="0.5"
          >
            <animate
              attributeName="r"
              values="190;200;190"
              dur="2s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.5;0.2;0.5"
              dur="2s"
              repeatCount="indefinite"
            />
          </circle>
        )}
      </svg>
    </div>
  );
};

export default CyberAwareLogo;