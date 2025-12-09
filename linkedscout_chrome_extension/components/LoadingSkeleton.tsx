import React from 'react';

export const LoadingSkeleton: React.FC = () => {
  return (
    <div className="space-y-4 w-full animate-pulse p-4">
      <div className="h-4 bg-[#0C342C] rounded w-3/4 opacity-50"></div>
      <div className="h-4 bg-[#0C342C] rounded w-1/2 opacity-50"></div>
      <div className="h-32 bg-[#0C342C] rounded-2xl w-full mt-6 border border-[#E3EF26]/10"></div>
      <div className="h-32 bg-[#0C342C] rounded-2xl w-full border border-[#E3EF26]/10"></div>
    </div>
  );
};