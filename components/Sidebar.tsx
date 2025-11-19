import React from 'react';
import { Bookmarks, History, Settings, Globe, Star } from 'lucide-react';

const Sidebar: React.FC = () => {
  return (
    <div className="w-16 md:w-64 bg-browser-surface border-r border-slate-700 flex flex-col h-full transition-all duration-300 group">
      <div className="p-4 flex items-center justify-center md:justify-start space-x-3 border-b border-slate-700 h-14">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/30 shrink-0">
            <Globe size={20} className="text-white" />
        </div>
        <span className="font-bold text-lg tracking-tight hidden md:block text-white">Nebula</span>
      </div>

      <div className="flex-1 py-4 space-y-2 overflow-y-auto">
        <div className="px-2 md:px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:block mb-2">
            Menu
        </div>
        
        <NavButton icon={<Globe size={20} />} label="Browse" active />
        <NavButton icon={<Bookmarks size={20} />} label="Bookmarks" />
        <NavButton icon={<History size={20} />} label="History" />
        
        <div className="my-4 border-t border-slate-700 mx-4 hidden md:block"></div>
        
        <div className="px-2 md:px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:block mb-2">
            Favorites
        </div>
        <div className="hidden md:block space-y-1">
            <FavoriteItem label="Tech News" />
            <FavoriteItem label="Stock Market" />
            <FavoriteItem label="AI Research" />
        </div>
      </div>

      <div className="p-2 md:p-4 border-t border-slate-700">
        <NavButton icon={<Settings size={20} />} label="Settings" />
      </div>
    </div>
  );
};

const NavButton: React.FC<{ icon: React.ReactNode, label: string, active?: boolean }> = ({ icon, label, active }) => (
    <button className={`w-full flex items-center space-x-3 p-2 rounded-md transition-colors duration-200 ${active ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'} justify-center md:justify-start`}>
        {icon}
        <span className="hidden md:block font-medium">{label}</span>
    </button>
);

const FavoriteItem: React.FC<{ label: string }> = ({ label }) => (
    <button className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors">
        <Star size={14} />
        <span>{label}</span>
    </button>
);

export default Sidebar;