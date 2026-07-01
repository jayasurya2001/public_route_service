from sqlalchemy.orm import Session
from models import TransitRoute

def get_route_segment(route, start_idx, end_idx, all_points):
    """Helper to extract segment details depending on direction."""
    if start_idx < end_idx:
        stops_traversed = end_idx - start_idx
        intermediate = [p.title() for p in all_points[start_idx+1:end_idx]]
    else:
        stops_traversed = start_idx - end_idx
        # Reversed intermediate stops
        intermediate = [p.title() for p in all_points[end_idx+1:start_idx]][::-1]
        
    computed_fare = route.base_fare + (stops_traversed * 5.0)
    
    return {
        "route_id": route.id,
        "transport_type": route.transport_type,
        "route_no_or_line": route.route_no_or_line,
        "source": all_points[start_idx].title(),
        "destination": all_points[end_idx].title(),
        "computed_fare": computed_fare,
        "frequency_mins": route.frequency_mins,
        "intermediate_stops": intermediate
    }

def find_routes(db: Session, source: str, destination: str):
    source = source.lower().strip()
    destination = destination.lower().strip()
    
    all_routes = db.query(TransitRoute).all()
    viable_options = []
    
    # 1. Search for direct routes
    for route in all_routes:
        r_source = route.source.lower()
        r_dest = route.destination.lower()
        stops = [s.strip().lower() for s in route.intermediate_stops.split(',')] if route.intermediate_stops else []
        all_points = [r_source] + stops + [r_dest]
        
        try:
            source_idx = all_points.index(source)
            dest_idx = all_points.index(destination)
            
            segment = get_route_segment(route, source_idx, dest_idx, all_points)
            viable_options.append({
                "is_transfer": False,
                "total_fare": segment["computed_fare"],
                "legs": [segment]
            })
        except ValueError:
            pass
            
    # 2. If no direct routes, search for 1-stop transfers
    if not viable_options:
        source_routes = []
        dest_routes = []
        
        for route in all_routes:
            r_source = route.source.lower()
            r_dest = route.destination.lower()
            stops = [s.strip().lower() for s in route.intermediate_stops.split(',')] if route.intermediate_stops else []
            all_points = [r_source] + stops + [r_dest]
            
            if source in all_points:
                source_routes.append((route, all_points))
            if destination in all_points:
                dest_routes.append((route, all_points))
                
        # Find intersections
        for s_route, s_points in source_routes:
            for d_route, d_points in dest_routes:
                if s_route.id == d_route.id:
                    continue # Handled by direct routes
                    
                s_set = set(s_points)
                d_set = set(d_points)
                common_stations = s_set.intersection(d_set)
                
                common_stations.discard(source)
                common_stations.discard(destination)
                
                if common_stations:
                    # Pick the first common station as transfer hub
                    transfer_hub = list(common_stations)[0]
                    
                    s_source_idx = s_points.index(source)
                    s_transfer_idx = s_points.index(transfer_hub)
                    
                    d_transfer_idx = d_points.index(transfer_hub)
                    d_dest_idx = d_points.index(destination)
                    
                    leg1 = get_route_segment(s_route, s_source_idx, s_transfer_idx, s_points)
                    leg2 = get_route_segment(d_route, d_transfer_idx, d_dest_idx, d_points)
                    
                    viable_options.append({
                        "is_transfer": True,
                        "total_fare": leg1["computed_fare"] + leg2["computed_fare"],
                        "transfer_hub": transfer_hub.title(),
                        "legs": [leg1, leg2]
                    })
                    
    # Sort by total fare
    viable_options.sort(key=lambda x: x["total_fare"])
    return viable_options[:10]
