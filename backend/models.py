from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class TransitRoute(Base):
    __tablename__ = "transit_routes"

    id = Column(Integer, primary_key=True, index=True)
    transport_type = Column(String, index=True) # 'BMTC' or 'METRO'
    route_no_or_line = Column(String, index=True)
    source = Column(String, index=True)
    destination = Column(String, index=True)
    intermediate_stops = Column(String) # Comma-separated
    base_fare = Column(Float)
    frequency_mins = Column(Integer)

    schedules = relationship("Schedule", back_populates="route")

class Schedule(Base):
    __tablename__ = "schedules"

    id = Column(Integer, primary_key=True, index=True)
    route_id = Column(Integer, ForeignKey("transit_routes.id"))
    departure_time = Column(String) # HH:MM
    direction = Column(String)

    route = relationship("TransitRoute", back_populates="schedules")
