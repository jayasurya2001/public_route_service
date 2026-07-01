import { useState, useEffect } from 'react';
import AutoCompleteInput from '../components/AutoCompleteInput';
import RouteMap from '../components/RouteMap';
import { Loader2, MapPin, ArrowRight, ArrowDown, Search } from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api';

const RoutePlanner = () => {
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [stations, setStations] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/stations`)
      .then(res => res.json())
      .then(data => setStations(data.stations || []))
      .catch(err => console.error("Error fetching stations:", err));
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setHasSearched(true);
    setRoutes([]);
    setSelectedRoute(null);
    
    try {
      const response = await fetch(`${API_BASE}/routes/search?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}`);
      const data = await response.json();
      setRoutes(data.options || []);
      if (data.options && data.options.length > 0) {
        setSelectedRoute(data.options[0]);
      }
    } catch (error) {
      console.error("Error searching routes:", error);
    } finally {
      setLoading(false);
    }
  };

  const LegView = ({ leg }) => {
    const isMetro = leg.transport_type === 'METRO';
    const badgeClass = isMetro ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-emerald-100 text-emerald-700 border-emerald-200';
    return (
      <div className="bg-white rounded-md border border-slate-200 p-3 shadow-sm">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2">
            <span className={`px-1.5 py-0.5 rounded border text-[10px] font-bold shadow-sm ${badgeClass}`}>
              {leg.transport_type}
            </span>
            <span className="font-semibold text-slate-800 text-sm">{leg.route_no_or_line}</span>
          </div>
          <div className="text-right">
            <div className="font-semibold text-slate-800 text-sm">₹{leg.computed_fare.toFixed(2)}</div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 bg-slate-50 px-2 py-1.5 rounded border border-slate-100">
          <div className="flex-1 truncate">{leg.source}</div>
          <ArrowRight className="w-3 h-3 text-slate-400 flex-shrink-0" />
          <div className="flex-1 truncate text-right">{leg.destination}</div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-full w-full bg-slate-50">
      {/* Left Panel: Search & Results */}
      <div className="w-full md:w-1/3 lg:w-[400px] p-5 overflow-y-auto border-r border-slate-200 bg-white flex flex-col">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-800">Route Discovery</h2>
          <p className="text-xs text-slate-500">Plan your transit journey across the network.</p>
        </div>
        
        <div className="bg-white p-4 rounded-md border border-slate-200 mb-5 shadow-sm">
          <form onSubmit={handleSearch} className="space-y-3">
            <AutoCompleteInput 
              id="source"
              label="Source Hub"
              placeholder="e.g. Majestic"
              value={source}
              onChange={setSource}
              stations={stations}
            />
            <AutoCompleteInput 
              id="destination"
              label="Destination Hub"
              placeholder="e.g. Whitefield"
              value={destination}
              onChange={setDestination}
              stations={stations}
            />
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-4 rounded-md transition shadow-sm flex items-center justify-center gap-2 mt-2">
              <Search className="w-4 h-4" /> Search Routes
            </button>
          </form>
        </div>

        <div className="flex-1">
          {loading && (
            <div className="flex flex-col items-center justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600 mb-2" />
              <p className="text-slate-500 font-medium text-xs">Computing optimal paths...</p>
            </div>
          )}

          {!loading && hasSearched && routes.length === 0 && (
            <div className="text-center py-10 bg-slate-50 rounded-md border border-slate-200 border-dashed">
              <MapPin className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-slate-500 font-medium text-xs">No viable routes found.</p>
            </div>
          )}

          {!loading && routes.length > 0 && (
            <div className="space-y-3 pb-6">
              <div className="flex justify-between items-end border-b border-slate-200 pb-2">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Suggested Itineraries</h3>
                <span className="text-[10px] font-semibold text-slate-400">{routes.length} options</span>
              </div>
              
              <div className="grid gap-3">
                {routes.map((opt, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => setSelectedRoute(opt)}
                    className={`border rounded-md shadow-sm overflow-hidden transition cursor-pointer ${
                      selectedRoute === opt ? 'ring-1 ring-blue-600 border-blue-600 bg-blue-50/30' : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="px-3 py-2 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                      <div className="font-semibold text-[11px] uppercase tracking-wide">
                        {opt.is_transfer ? (
                           <span className="flex items-center gap-1 text-amber-700">
                             Transfer via {opt.transfer_hub}
                           </span>
                        ) : (
                           <span className="text-emerald-700">
                             Direct Route
                           </span>
                        )}
                      </div>
                      <div className="text-sm font-bold text-slate-800">Total: ₹{opt.total_fare.toFixed(2)}</div>
                    </div>
                    
                    <div className="p-3 space-y-1">
                      {opt.legs.map((leg, legIdx) => (
                        <div key={legIdx}>
                          <LegView leg={leg} />
                          {opt.is_transfer && legIdx === 0 && (
                            <div className="flex justify-center my-1 text-slate-300">
                              <ArrowDown className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Panel: Map */}
      <div className="hidden md:block flex-1 bg-slate-200 relative border-l border-slate-200">
        <RouteMap route={selectedRoute} />
      </div>
    </div>
  );
};

export default RoutePlanner;
