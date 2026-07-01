import { useState, useEffect, useRef } from 'react';

const AutoCompleteInput = ({ id, label, placeholder, value, onChange, stations }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filteredStations, setFilteredStations] = useState([]);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (value) {
      const filtered = stations.filter(station => 
        station.toLowerCase().includes(value.toLowerCase()) && station !== value
      );
      setFilteredStations(filtered);
    } else {
      setFilteredStations([]);
    }
  }, [value, stations]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const handleSelect = (station) => {
    onChange(station);
    setIsOpen(false);
  };

  return (
    <div className="flex-1 relative" ref={wrapperRef}>
      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">{label}</label>
      <input 
        type="text" 
        id={id}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm text-slate-800 shadow-sm" 
        placeholder={placeholder} 
        required 
      />
      {isOpen && filteredStations.length > 0 && (
        <ul className="absolute z-50 w-full bg-white border border-slate-200 mt-1 rounded-md shadow-lg max-h-48 overflow-y-auto">
          {filteredStations.map((station, index) => (
            <li 
              key={index}
              className="px-3 py-2 hover:bg-blue-50 cursor-pointer text-slate-700 text-sm font-medium transition"
              onClick={() => handleSelect(station)}
            >
              {station}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AutoCompleteInput;
