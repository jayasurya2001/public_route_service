import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import RoutePlanner from './pages/RoutePlanner';
import AdminConsole from './pages/AdminConsole';

function App() {
  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden text-slate-900 antialiased">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar - Enterprise Light */}
        <nav className="bg-white border-b border-slate-200 px-6 py-3 flex justify-between items-center z-10 shadow-sm">
          <div className="flex items-center gap-3">
             <h1 className="text-lg font-semibold tracking-tight text-slate-800">Public Transport & Route Information Management Portal</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-sm font-medium text-slate-600">A</div>
          </div>
        </nav>
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Navigate to="/planner" replace />} />
            <Route path="/planner" element={<RoutePlanner />} />
            <Route path="/admin" element={<AdminConsole />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
