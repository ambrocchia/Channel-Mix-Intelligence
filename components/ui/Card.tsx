
import React from 'react';

interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ title, children, className = '' }) => {
  return (
    <div className={`bg-surface rounded-lg shadow p-4 sm:p-6 ${className}`}>
      {title && <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-3">{title}</h3>}
      {children}
    </div>
  );
};
