
import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  hideText?: boolean;
}

const Logo: React.FC<LogoProps> = ({ className = "", size = 32, hideText = false }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div 
        className="relative flex items-center justify-center bg-orange-500 rounded-xl shadow-lg shadow-orange-500/20"
        style={{ width: size, height: size }}
      >
        <svg 
          viewBox="0 0 24 24" 
          fill="none" 
          className="text-white" 
          style={{ width: size * 0.6, height: size * 0.6 }}
          stroke="currentColor" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        >
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
          <path d="m12 12 1 3h-2l1 3" className="text-orange-200" />
        </svg>
      </div>
      {!hideText && (
        <span className="text-xl font-black tracking-tight text-inherit">
          Bharat<span className="text-orange-500">POS</span>
        </span>
      )}
    </div>
  );
};

export default Logo;
