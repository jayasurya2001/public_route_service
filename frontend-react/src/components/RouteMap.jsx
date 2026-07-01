import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import { useEffect } from 'react';
import { STATION_COORDINATES } from '../data/coordinates';

// Helper component to auto-center map when coordinates change
const AutoCenterMap = ({ coordinates }) => {
  const map = useMap();
  useEffect(() => {
    if (coordinates.length > 0) {
      map.fitBounds(coordinates, { padding: [50, 50] });
    }
  }, [coordinates, map]);
  return null;
};

const RouteMap = ({ route }) => {
  // Default center (Bangalore)
  const defaultCenter = [12.9716, 77.5946];

  if (!route) {
    return (
      <div className="h-full w-full bg-slate-100 flex items-center justify-center border-l border-slate-200">
        <div className="text-center text-slate-500">
          <span className="text-4xl mb-3 block">🗺️</span>
          <p className="font-medium">Select a route to view it on the map.</p>
        </div>
      </div>
    );
  }

  // Extract all coordinates for the selected route
  let allCoords = [];
  let polylines = [];
  let markers = [];

  const colors = ['#3b82f6', '#10b981']; // Blue for first leg, Green for second leg

  route.legs.forEach((leg, idx) => {
    // Reconstruct the ordered array of stations in this leg
    const orderedStations = [leg.source, ...leg.intermediate_stops, leg.destination];
    
    let legCoords = [];
    
    orderedStations.forEach((station) => {
      // Backend capitalizes "title()", so "Cv Raman Nagar", "Mg Road", etc.
      // Need to normalize lookup or just use direct match if keys are title cased.
      // E.g. "Majestic" -> "Majestic", "Hsr Layout" -> "Hsr Layout"
      const coord = STATION_COORDINATES[station];
      if (coord) {
        legCoords.push(coord);
        allCoords.push(coord);
        
        // Add a marker for every station (or just key stations)
        const isTransferHub = route.is_transfer && station === route.transfer_hub;
        markers.push({
          position: coord,
          name: station,
          isTransfer: isTransferHub
        });
      }
    });

    if (legCoords.length > 1) {
      polylines.push({
        positions: legCoords,
        color: colors[idx % 2]
      });
    }
  });

  // Remove duplicate markers based on name
  const uniqueMarkers = markers.filter((v, i, a) => a.findIndex(t => (t.name === v.name)) === i);

  return (
    <div className="h-full w-full relative z-0">
      <MapContainer 
        center={defaultCenter} 
        zoom={12} 
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {polylines.map((poly, idx) => (
          <Polyline 
            key={idx}
            positions={poly.positions} 
            color={poly.color} 
            weight={5} 
            opacity={0.8}
          />
        ))}

        {uniqueMarkers.map((marker, idx) => (
          <Marker key={idx} position={marker.position}>
            <Popup>
              <div className="font-bold text-slate-800">{marker.name}</div>
              {marker.isTransfer && <div className="text-amber-600 text-xs font-semibold">Transfer Hub</div>}
            </Popup>
          </Marker>
        ))}

        {allCoords.length > 0 && <AutoCenterMap coordinates={allCoords} />}
      </MapContainer>
    </div>
  );
};

export default RouteMap;
