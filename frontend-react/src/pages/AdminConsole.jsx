import { useState, useEffect } from 'react';
import { Search, Database, Layers, CheckCircle } from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api';

const AdminConsole = () => {
  const [metrics, setMetrics] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/admin/metrics`)
      .then(res => res.json())
      .then(data => setMetrics(data))
      .catch(err => console.error("Error fetching metrics:", err));
  }, []);

  const filteredRoutes = metrics?.all_routes.filter(route => 
    route.line.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.destination.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="p-6 max-w-6xl mx-auto w-full">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Data Console</h2>
          <p className="text-sm text-slate-500">Manage and monitor the transit route repository.</p>
        </div>
      </div>
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="bg-white p-5 rounded-md shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">BMTC Routes</div>
            <div className="text-3xl font-bold text-slate-800">{metrics?.total_bmtc_routes || '-'}</div>
          </div>
          <div className="w-10 h-10 rounded bg-emerald-50 text-emerald-600 flex items-center justify-center"><CheckCircle size={20} /></div>
        </div>
        <div className="bg-white p-5 rounded-md shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">Metro Corridors</div>
            <div className="text-3xl font-bold text-slate-800">{metrics?.active_metro_corridors || '-'}</div>
          </div>
          <div className="w-10 h-10 rounded bg-blue-50 text-blue-600 flex items-center justify-center"><Layers size={20} /></div>
        </div>
        <div className="bg-white p-5 rounded-md shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">Network Hubs</div>
            <div className="text-3xl font-bold text-slate-800">{metrics?.network_coverage_hubs || '-'}</div>
          </div>
          <div className="w-10 h-10 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center"><Database size={20} /></div>
        </div>
      </div>

      {/* Global Searchable Data Grid */}
      <div className="bg-white rounded-md shadow-sm border border-slate-200 flex flex-col h-[500px]">
        <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center">
          <h3 className="font-semibold text-slate-800 text-sm">Static Schedule Repository</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Filter repository..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-1.5 border border-slate-300 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 w-64 shadow-sm"
            />
          </div>
        </div>
        <div className="overflow-y-auto flex-1 bg-white">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3 font-semibold text-xs uppercase tracking-wider">Mode</th>
                <th className="px-5 py-3 font-semibold text-xs uppercase tracking-wider">Line/Route</th>
                <th className="px-5 py-3 font-semibold text-xs uppercase tracking-wider">Terminals (Source ↔ Dest)</th>
                <th className="px-5 py-3 font-semibold text-xs uppercase tracking-wider">Freq</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRoutes.map((route, idx) => {
                const isMetro = route.type === 'METRO';
                const badgeClass = isMetro ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200';
                
                return (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded-[4px] text-[10px] font-bold border ${badgeClass}`}>
                        {route.type}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-800">{route.line}</td>
                    <td className="px-5 py-3 text-slate-600">{route.source} ↔ {route.destination}</td>
                    <td className="px-5 py-3 text-slate-600 font-medium">{route.frequency}m</td>
                  </tr>
                );
              })}
              {filteredRoutes.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-slate-500 text-sm">
                    No routes match your search query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminConsole;
