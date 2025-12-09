import React, { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen w-full flex flex-col items-center font-sans selection:bg-[#E3EF26] selection:text-[#06231D]">
      <div className="w-full max-w-3xl flex flex-col min-h-screen">
        {children}
      </div>
    </div>
  );
};