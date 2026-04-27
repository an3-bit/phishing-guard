import React from 'react';
import { ShieldCheck } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="w-full bg-cyan-800 border-b border-cyan-900 sticky top-0 z-10 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          <div className="flex items-center space-x-2">
            <ShieldCheck className="h-8 w-8 text-white" />
            <span className="text-xl font-bold text-white flex items-baseline">
              PhishGuard <span className="text-cyan-300 text-2xl leading-none ml-0.5">.</span>
            </span>
          </div>

          <div className="flex items-center">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-cyan-900 text-cyan-100 border border-cyan-700 shadow-inner">
              Finance Security Tool
            </span>
          </div>
          
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
