
import React from 'react';

const Logo: React.FC<{ active?: boolean }> = ({ active = true }) => {
  return (
    <div className={`flex items-center gap-3 select-none mb-12 ${active ? 'opacity-100' : 'opacity-20'}`}>
      <div className="w-1.5 h-1.5 rounded-full bg-current animate-pulse shadow-sm" />
      <span className="mono text-xs uppercase tracking-[0.4em] font-light">Sinal</span>
    </div>
  );
};

export default Logo;
