# Bio-IP Triage Dashboard

A real-time cybersecurity threat intelligence dashboard for monitoring and analyzing malicious network traffic targeting critical bio-infrastructure assets.

## Features

- 🌍 **Global Threat Map** - Interactive world map showing real-time threat origins
- 📊 **Threat Intelligence Panel** - Statistics on top source countries and networks
- 🎯 **Risk Assessment** - AI-powered scoring of cyber and bio-impact risks
- 📋 **Incident Reports** - Detailed analysis and recommended actions
- 🔄 **Real-time Traffic Generation** - Simulated network events for demonstration

## Quick Start

### Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd bio-ip-triage
   ```

2. **Install backend dependencies:**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. **Install frontend dependencies:**
   ```bash
   cd ../frontend
   npm install
   ```

## Running the Application

You'll need **3 terminals** to run the full system:

### Terminal 1: Backend Server
```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
- Starts the FastAPI backend server
- Available at: http://localhost:8000
- API docs at: http://localhost:8000/docs

### Terminal 2: Frontend Server
```bash
cd frontend
npm run dev
```
- Starts the React development server
- Available at: http://localhost:5173 (or next available port)
- The dashboard will be accessible in your web browser

### Terminal 3: Traffic Generator (Optional)
```bash
cd backend
python3 traffic_generator.py
```
- Generates simulated network traffic and threats
- Creates realistic threat data for demonstration
- Run this to populate the map with active threats

## Using the Dashboard

1. **View the Threat Map:** The main dashboard shows a world map with threat markers
2. **Click on Threats:** Click any red marker on the map to view detailed incident reports
3. **Monitor Statistics:** The right panel shows real-time statistics about threat sources
4. **Run Analysis:** Use the "Run Analysis" button to trigger threat assessment
5. **Filter Results:** Use dropdown filters to focus on specific threat types or severity levels

## Project Structure

```
bio-ip-triage/
├── backend/                 # Python FastAPI backend
│   ├── app/
│   │   ├── main.py         # FastAPI application entry point
│   │   ├── models.py       # Database models
│   │   ├── schemas.py      # Pydantic schemas
│   │   ├── database.py     # Database configuration
│   │   └── routes/         # API route handlers
│   ├── requirements.txt    # Python dependencies
│   ├── traffic_generator.py # Threat simulation script
│   └── clear_db.py        # Database cleanup utility
├── frontend/               # React TypeScript frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/         # Main application pages
│   │   └── services/      # API client services
│   ├── package.json       # Node.js dependencies
│   └── vite.config.ts     # Vite build configuration
└── sample_logs.csv        # Sample data for testing
```

## API Endpoints

- `GET /assets` - List all infrastructure assets
- `GET /ipintel` - Get IP intelligence data
- `GET /ipintel/stats` - Get threat statistics for the map
- `POST /logs/upload` - Upload network log files
- `GET /triage/findings` - Get threat analysis results
- `POST /triage/run` - Trigger threat analysis
- `DELETE /logs/clear` - Clear all threat data

## Database Management

### Clear All Data
```bash
cd backend
python3 clear_db.py
```

### Seed Initial Data
```bash
cd backend
python3 seed.py
```

## Development Notes

- The application uses SQLite for data storage (local file-based database)
- The map component filters out Antarctica for better visualization
- Threat markers are color-coded by risk score (green = low, red = high)
- The traffic generator creates realistic geo-distributed threats
- All timestamps are in UTC

## Troubleshooting

### Backend won't start
- Ensure Python 3.8+ is installed
- Check that port 8000 is available
- Verify all dependencies are installed: `pip install -r requirements.txt`

### Frontend won't start
- Ensure Node.js 16+ is installed
- Try clearing node_modules: `rm -rf node_modules && npm install`
- Check that the port (5173) is available

### No data showing on map
- Make sure the backend is running first
- Run the traffic generator to populate data
- Check browser console for any API connection errors

### Map interaction not working
- Ensure the backend API is accessible
- Check that threat data exists (run traffic generator)
- Try clicking directly on the red threat markers

## License

This project is for educational and demonstration purposes.
