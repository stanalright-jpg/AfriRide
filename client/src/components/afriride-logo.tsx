import React from 'react';

export function AfriRideLogo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <div className={`inline-flex items-center ${className}`}>
      <div className="bg-white/20 backdrop-blur-sm p-2 rounded-full mr-2">
        <svg 
          width={size} 
          height={size} 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="white" 
          strokeWidth="2"
        >
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
      </div>
      <span className="text-white font-bold text-2xl">AfriRide</span>
    </div>
  );
}