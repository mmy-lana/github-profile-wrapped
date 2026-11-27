import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-[#30363d] bg-[#0d1117] py-6 text-center text-xs text-gray-400">
      <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p>© {new Date().getFullYear()} GitHub Profile Wrapped. Powered by GitHub API.</p>
        <p className="flex items-center gap-1">
          Built with <span className="text-purple-400">React</span> & <span className="text-purple-400">Tailwind CSS</span>
        </p>
      </div>
    </footer>
  );
};