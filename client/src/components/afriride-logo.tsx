import React from 'react';

export function AfriRideLogo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <div className={`inline-flex items-center ${className}`}>
      <div className="bg-green-600 p-2 rounded-lg mr-3">
        <svg 
          width={size} 
          height={size} 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="#f97316" 
          strokeWidth="2.5"
        >
          <path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/>
          <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 0 1 -2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z"/>
        </svg>
      </div>
      <span className="text-green-600 font-bold text-2xl">AfriRide</span>
    </div>
  );
}