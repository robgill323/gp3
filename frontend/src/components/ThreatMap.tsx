import React, { useEffect, useState } from 'react';
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from 'react-simple-maps';
import { scaleLinear } from 'd3-scale';
import { getIpIntel, getIpIntelStats } from '../services/api';
import { Globe, Shield, Server } from 'lucide-react';

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

interface IpIntel {
  id: number;
  ip: string;
  reputation_score: number;
  is_known_malicious: boolean;
  country: string;
  latitude: string;
  longitude: string;
  asn_description: string;
}

interface Stats {
  top_countries: { country: string; count: number }[];
  top_asns: { asn: string; count: number }[];
}

interface ThreatMapProps {
  onIpClick?: (ip: string) => void;
}

const ThreatMap: React.FC<ThreatMapProps> = ({ onIpClick }) => {
  console.log("Rendering ThreatMap Component v2"); // Debug log
  const [ips, setIps] = useState<IpIntel[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [position, setPosition] = useState({ coordinates: [0, 15], zoom: 1 });

  const fetchData = async () => {
    try {
      const [data, statsData] = await Promise.all([
        getIpIntel(),
        getIpIntelStats()
      ]);
      
      // Filter out IPs that don't have lat/long
      const validIps = data.filter((ip: IpIntel) => ip.latitude && ip.longitude);
      setIps(validIps);
      setStats(statsData);
    } catch (error) {
      console.error("Error fetching IP Intel data:", error);
    }
  };

  useEffect(() => {
    fetchData();
    // Refresh every 5 seconds to show new traffic
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleZoomIn = () => {
    if (position.zoom >= 4) return;
    setPosition((pos) => ({ ...pos, zoom: pos.zoom * 2 }));
  };

  const handleZoomOut = () => {
    if (position.zoom <= 1) return;
    setPosition((pos) => ({ ...pos, zoom: pos.zoom / 2 }));
  };

  const handleMoveEnd = (position: { coordinates: [number, number]; zoom: number }) => {
    setPosition(position);
  };

  const colorScale = scaleLinear<string>()
    .domain([0, 100])
    .range(["#4ade80", "#ef4444"]); // Green to Red

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-[500px]">
      {/* Map Section */}
      <div className="lg:col-span-3 bg-slate-900 rounded-lg overflow-hidden border border-slate-700 shadow-lg relative">
        <div className="absolute top-4 left-4 z-10 bg-slate-800/80 backdrop-blur p-2 rounded border border-slate-700">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Globe size={18} className="text-primary" /> Global Threat Origins
          </h3>
          <p className="text-xs text-muted">Live tracking of malicious traffic sources</p>
        </div>

        <div className="absolute bottom-4 right-4 z-10 flex flex-col gap-2">
          <button 
            className="btn btn-secondary w-8 h-8 flex items-center justify-center p-0"
            onClick={handleZoomIn}
          >
            +
          </button>
          <button 
            className="btn btn-secondary w-8 h-8 flex items-center justify-center p-0"
            onClick={handleZoomOut}
          >
            -
          </button>
        </div>

        <ComposableMap
          projection="geoMercator"
          projectionConfig={{
            scale: 140,
          }}
          className="w-full h-full bg-[#0f172a]"
        >
          <ZoomableGroup
            zoom={position.zoom}
            center={position.coordinates as [number, number]}
            onMoveEnd={handleMoveEnd}
            filterZoomEvent={(evt: any) => evt.type !== 'wheel'}
          >
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies
                  .filter(geo => geo.properties.name !== "Antarctica")
                  .map((geo) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill="#1e293b"
                    stroke="#334155"
                    strokeWidth={0.5}
                    style={{
                      default: { outline: "none" },
                      hover: { fill: "#334155", outline: "none" },
                      pressed: { outline: "none" },
                    }}
                  />
                ))
              }
            </Geographies>
            {ips.map((ip) => (
              <Marker 
                key={ip.id} 
                coordinates={[parseFloat(ip.longitude), parseFloat(ip.latitude)]}
                onClick={() => onIpClick && onIpClick(ip.ip)}
                style={{
                  default: { cursor: "pointer" },
                  hover: { cursor: "pointer" },
                  pressed: { cursor: "pointer" },
                }}
              >
                <circle
                  r={4 / position.zoom} // Scale marker size inversely with zoom
                  fill={colorScale(ip.reputation_score)}
                  stroke="#fff"
                  strokeWidth={1 / position.zoom}
                  className="animate-pulse"
                />
                <title>{`${ip.ip} (${ip.country}) - Score: ${ip.reputation_score}`}</title>
              </Marker>
            ))}
          </ZoomableGroup>
        </ComposableMap>
      </div>

      {/* Stats Panel */}
      <div className="bg-slate-900 border-l border-slate-700 shadow-2xl p-0 overflow-y-auto flex flex-col">
        <div className="p-4 bg-slate-800/50 border-b border-slate-700 sticky top-0 backdrop-blur-md z-10">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Shield size={16} className="text-emerald-400" /> Threat Intelligence
          </h4>
        </div>
        
        <div className="p-4 space-y-8">
          {/* Top Countries Section */}
          <div>
            <h5 className="text-[10px] text-slate-400 mb-3 font-bold uppercase tracking-widest flex items-center gap-2">
              <Globe size={12} /> Top Source Regions
            </h5>
            <div className="space-y-2">
              {stats?.top_countries.map((item, idx) => (
                <div key={idx} className="bg-slate-800/40 rounded border border-slate-700/50 p-2 hover:bg-slate-800 transition-colors">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-slate-200 flex items-center gap-2 font-medium text-sm">
                      <span className="text-lg leading-none">{getFlagEmoji(item.country)}</span> 
                      {item.country}
                    </span>
                    <span className="font-mono font-bold text-emerald-400 text-xs">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-1 w-full bg-slate-700/50 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
                      style={{ width: `${Math.min((item.count / (stats.top_countries[0]?.count || 1)) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
              {!stats?.top_countries.length && <div className="text-muted text-xs italic p-2">No data available</div>}
            </div>
          </div>

          {/* Top ASNs Section */}
          <div>
            <h5 className="text-[10px] text-slate-400 mb-3 font-bold uppercase tracking-widest flex items-center gap-2">
              <Server size={12} /> Top Networks (ASN)
            </h5>
            <div className="space-y-2">
              {stats?.top_asns.map((item, idx) => (
                <div key={idx} className="bg-slate-800/40 rounded border border-slate-700/50 p-2 hover:bg-slate-800 transition-colors">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-slate-200 truncate max-w-[140px] text-xs font-medium" title={item.asn}>
                      {item.asn}
                    </span>
                    <span className="font-mono font-bold text-blue-400 text-xs">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-1 w-full bg-slate-700/50 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]" 
                      style={{ width: `${Math.min((item.count / (stats.top_asns[0]?.count || 1)) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
              {!stats?.top_asns.length && <div className="text-muted text-xs italic p-2">No data available</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper to convert country code to flag emoji
function getFlagEmoji(countryCode: string) {
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char =>  127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

export default ThreatMap;
