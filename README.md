# Public Transport Route Service

A full-stack, enterprise-grade simulation of a centralized transit routing dashboard. Developed to provide seamless journey planning across multiple transit networks (such as Bus and Metro systems) in a metropolitan area like Bengaluru.

## 🚀 Features

*   **Intelligent Routing Engine**: Core backend algorithm capable of bidirectional direct routing and complex 1-hop transfer routing (multi-leg journeys) based on graph intersections.
*   **Interactive Geographic Map**: Fully integrated OpenStreetMap view utilizing Leaflet. Automatically traces and draws the computed direct routes and multi-leg transfer journeys across the city.
*   **Enterprise Dashboard UI**: A sleek, two-tone professional layout built with Tailwind CSS, featuring robust data density, split-pane route discovery, and crisp visual hierarchies.
*   **Transit Data Management Console**: An administrative view for real-time tracking of network metrics, active corridors, and a searchable static schedule repository.
*   **Mock Real-World Data Seed**: Pre-loaded with actual trunk and feeder transit lines (e.g., BMTC routes 401, 215, 60A and Metro Feeder lines).

## 🛠️ Technology Stack

### Backend
*   **Framework**: FastAPI (Python)
*   **Database**: SQLite via SQLAlchemy ORM
*   **Logic**: Custom bi-directional and transfer-graph transit engine

### Frontend
*   **Framework**: React (built with Vite)
*   **Styling**: Tailwind CSS v4
*   **Routing**: React Router DOM
*   **Mapping**: React-Leaflet (OpenStreetMap)
*   **Icons**: Lucide React

---

## 💻 Local Setup Instructions

This project is separated into a `backend` and a `frontend-react` workspace. You will need two terminal instances to run the application locally.

### 1. Backend Setup

Open a terminal and navigate to the `backend` directory:

```bash
cd backend
```

Ensure you have Python installed, then install the dependencies (it is recommended to use a virtual environment):

```bash
pip install fastapi uvicorn sqlalchemy pydantic
```

Run the FastAPI server:

```bash
uvicorn app:app --reload
```
*(The server will start on `http://127.0.0.1:8000`. The database `bengaluru_transit.db` will be seeded automatically on startup if it does not exist).*

### 2. Frontend Setup

Open a second terminal and navigate to the `frontend-react` directory:

```bash
cd frontend-react
```

Ensure you have Node.js installed, then install the required packages:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```
*(The frontend will start on `http://localhost:5173`).*

---

## 🗺️ Usage Guide

1.  **Route Discovery**: Navigate to the **Route Planner** via the sidebar. Enter a source hub (e.g., "Yelahanka") and a destination hub (e.g., "J.P. Nagar").
2.  **View Transfers**: The system will compute the most optimal path, calculating the combined fare and breaking the journey down into distinct legs if a transfer is required.
3.  **Map Tracing**: Click on any generated itinerary card. The interactive map on the right will automatically center and draw the exact path of the buses/trains, highlighting the transfer points!
4.  **Admin Console**: Switch to the **Data Console** module to view high-level metrics of the transit network and search the raw underlying schedule repository.

---
*Developed for a Final Year MCA Project simulation.*
