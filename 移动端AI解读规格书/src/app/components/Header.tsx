import React, { useState } from 'react';
import { ChevronLeft, MoreHorizontal } from 'lucide-react';

interface HeaderProps {
  title?: string;
  onBack?: () => void;
}

export const Header = ({ title = "AI智能助手", onBack }: HeaderProps) => {
  return (
    <div className="sticky top-0 z-10 flex items-center justify-between h-14 bg-white border-b border-gray-100 px-4">
      <div className="flex items-center gap-2">
        <button onClick={onBack} className="p-1 -ml-1">
          <ChevronLeft className="w-6 h-6 text-gray-800" />
        </button>
        <h1 className="text-lg font-medium text-gray-900">{title}</h1>
      </div>
      <MoreHorizontal className="w-6 h-6 text-gray-800" />
    </div>
  );
};
