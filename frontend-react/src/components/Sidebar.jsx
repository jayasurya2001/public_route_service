import { NavLink } from 'react-router-dom';
import { Map, Database, Bus } from 'lucide-react';

const Sidebar = () => {
  return (
    <aside className="w-64 bg-[#0f172a] text-slate-400 flex flex-col border-r border-slate-800 z-20">
      <div className="px-6 py-5 border-b border-slate-800 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white shadow-sm">
          <Bus size={18} />
        </div>
        <span className="font-bold text-slate-100 text-sm tracking-wide">BTP SYSTEM</span>
      </div>
      
      <nav className="flex-1 py-4 px-3 space-y-1">
        <div className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-2">Modules</div>
        <NavLink 
          to="/planner"
          className={({ isActive }) => 
            `flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              isActive 
                ? 'bg-blue-600/10 text-blue-400' 
                : 'hover:bg-slate-800 hover:text-slate-200'
            }`
          }
        >
          <Map size={18} />
          Route Planner
        </NavLink>
        
        <NavLink 
          to="/admin"
          className={({ isActive }) => 
            `flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              isActive 
                ? 'bg-blue-600/10 text-blue-400' 
                : 'hover:bg-slate-800 hover:text-slate-200'
            }`
          }
        >
          <Database size={18} />
          Data Console
        </NavLink>
      </nav>
      
      <div className="p-4 border-t border-slate-800 text-[11px] font-medium text-slate-500">
        BTP Core v1.2 &copy; 2026
      </div>
    </aside>
  );
};

export default Sidebar;
