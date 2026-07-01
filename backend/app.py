from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import database
import models
import transit_engine

# Initialize database
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Bengaluru Transit Portal")

# Bypass CORS restrictions globally
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency wrapper
def get_db_session():
    with database.get_db() as db:
        yield db

@app.on_event("startup")
def seed_data():
    with database.get_db() as db:
        if db.query(models.TransitRoute).first() is None:
            routes = [
                models.TransitRoute(
                    transport_type="BMTC",
                    route_no_or_line="500-D",
                    source="Silk Board",
                    destination="Hebbal",
                    intermediate_stops="HSR Layout,Agara,Bellandur,Marathahalli,KR Puram,Kalyan Nagar",
                    base_fare=15.0,
                    frequency_mins=10
                ),
                models.TransitRoute(
                    transport_type="BMTC",
                    route_no_or_line="335-E",
                    source="Majestic",
                    destination="Kadugodi",
                    intermediate_stops="Corporation,Richmond Circle,Domlur,Marathahalli,Whitefield",
                    base_fare=20.0,
                    frequency_mins=15
                ),
                models.TransitRoute(
                    transport_type="METRO",
                    route_no_or_line="Purple Line",
                    source="Majestic",
                    destination="Whitefield",
                    intermediate_stops="Vidhana Soudha,MG Road,Indiranagar,Baiyappanahalli,KR Puram,Garudacharapalya",
                    base_fare=10.0,
                    frequency_mins=5
                ),
                models.TransitRoute(
                    transport_type="METRO",
                    route_no_or_line="Green Line",
                    source="Nagasandra",
                    destination="Silk Institute",
                    intermediate_stops="Yeshwanthpur,Rajajinagar,Majestic,National College,Jayanagar,Yelachenahalli",
                    base_fare=10.0,
                    frequency_mins=6
                ),
                models.TransitRoute(
                    transport_type="BMTC",
                    route_no_or_line="V-500D (AC)",
                    source="Silk Board",
                    destination="Hebbal",
                    intermediate_stops="HSR Layout,Agara,Bellandur,Marathahalli,KR Puram,Kalyan Nagar",
                    base_fare=35.0,
                    frequency_mins=15
                ),
                models.TransitRoute(
                    transport_type="BMTC",
                    route_no_or_line="KIA-8 (Airport AC)",
                    source="Electronic City",
                    destination="Kempegowda International Airport",
                    intermediate_stops="Silk Board,HSR Layout,Bellandur,Marathahalli,KR Puram,Hebbal",
                    base_fare=250.0,
                    frequency_mins=30
                ),
                models.TransitRoute(
                    transport_type="METRO",
                    route_no_or_line="Yellow Line",
                    source="RV Road",
                    destination="Bommasandra",
                    intermediate_stops="Ragigudda,Jayadeva,BTM Layout,Silk Board,Electronic City",
                    base_fare=10.0,
                    frequency_mins=5
                ),
                models.TransitRoute(
                    transport_type="BMTC",
                    route_no_or_line="201",
                    source="Srinagar",
                    destination="Domlur",
                    intermediate_stops="Basavanagudi,Jayanagar,Dairy Circle,Koramangala,Indiranagar",
                    base_fare=15.0,
                    frequency_mins=20
                ),
                models.TransitRoute(
                    transport_type="BMTC",
                    route_no_or_line="401",
                    source="Yelahanka",
                    destination="Vijayanagar",
                    intermediate_stops="Vidyaranyapura,BEL Circle,Mathikere,Yeshwanthpur,Rajajinagar",
                    base_fare=20.0,
                    frequency_mins=12
                ),
                models.TransitRoute(
                    transport_type="BMTC",
                    route_no_or_line="215",
                    source="Majestic",
                    destination="J.P. Nagar",
                    intermediate_stops="Corporation,Lalbagh,Basavanagudi,Jayanagar",
                    base_fare=15.0,
                    frequency_mins=15
                ),
                models.TransitRoute(
                    transport_type="BMTC",
                    route_no_or_line="60-A",
                    source="Vijayanagar",
                    destination="Jayanagar",
                    intermediate_stops="Attiguppe,Nayandahalli,Banashankari",
                    base_fare=15.0,
                    frequency_mins=20
                ),
                models.TransitRoute(
                    transport_type="METRO",
                    route_no_or_line="Metro Feeder (MF-1)",
                    source="Baiyappanahalli",
                    destination="CV Raman Nagar",
                    intermediate_stops="Kaggadasapura,DRDO Township",
                    base_fare=10.0,
                    frequency_mins=15
                )
            ]
            db.add_all(routes)
            db.commit()
            
            # Add some dummy schedules
            for route in db.query(models.TransitRoute).all():
                schedules = [
                    models.Schedule(route_id=route.id, departure_time="08:00", direction="forward"),
                    models.Schedule(route_id=route.id, departure_time="08:15", direction="forward"),
                    models.Schedule(route_id=route.id, departure_time="08:30", direction="forward")
                ]
                db.add_all(schedules)
            db.commit()

@app.get("/api/routes/search")
async def search_routes(source: str, destination: str, db: Session = Depends(get_db_session)):
    options = transit_engine.find_routes(db, source, destination)
    # Fetch schedules for options
    for opt in options:
        for leg in opt["legs"]:
            schedules = db.query(models.Schedule).filter(models.Schedule.route_id == leg["route_id"]).all()
            leg["departures"] = [s.departure_time for s in schedules]
    return {"options": options}

@app.get("/api/admin/metrics")
async def get_metrics(db: Session = Depends(get_db_session)):
    routes = db.query(models.TransitRoute).all()
    
    bmtc_count = sum(1 for r in routes if r.transport_type == 'BMTC')
    metro_count = sum(1 for r in routes if r.transport_type == 'METRO')
    
    total_fare = sum(r.base_fare for r in routes)
    avg_fare = total_fare / len(routes) if routes else 0
    
    # Count unique hubs
    hubs = set()
    for r in routes:
        hubs.add(r.source.lower())
        hubs.add(r.destination.lower())
        if r.intermediate_stops:
            for stop in r.intermediate_stops.split(','):
                hubs.add(stop.strip().lower())
                
    
    return {
        "total_bmtc_routes": bmtc_count,
        "active_metro_corridors": metro_count,
        "network_coverage_hubs": len(hubs),
        "average_base_fare": round(avg_fare, 2),
        "all_routes": [
            {
                "id": r.id,
                "type": r.transport_type,
                "line": r.route_no_or_line,
                "source": r.source,
                "destination": r.destination,
                "frequency": r.frequency_mins
            } for r in routes
        ]
    }

@app.get("/api/stations")
async def get_stations(db: Session = Depends(get_db_session)):
    routes = db.query(models.TransitRoute).all()
    stations = set()
    for r in routes:
        stations.add(r.source.title())
        stations.add(r.destination.title())
        if r.intermediate_stops:
            for stop in r.intermediate_stops.split(','):
                stations.add(stop.strip().title())
    return {"stations": sorted(list(stations))}
