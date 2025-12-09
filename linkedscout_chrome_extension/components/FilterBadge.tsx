import React from 'react';

interface FilterBadgeProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
}

export const FilterBadge: React.FC<FilterBadgeProps> = ({ label, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`
        px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 border shadow-sm
        ${isActive 
          ? 'bg-[#06231D] text-[#E3EF26] border-[#06231D]' 
          : 'bg-white/60 text-[#06231D] border-transparent hover:bg-white hover:scale-105'
        }
      `}
    >
      {label}
    </button>
  );
};