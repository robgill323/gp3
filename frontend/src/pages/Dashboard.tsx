import React, { useEffect, useState } from 'react';
import api from '../services/api';
import ThreatMap from '../components/ThreatMap';
import { 
  RefreshCw, 
  ShieldAlert, 
  Globe, 
  Server, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Search,
  Terminal,
  FileText,
  X,
  Download
} from 'lucide-react';

interface TriageFinding {
  id: number;
  final_score: number;
  cyber_risk_score: number;
  bio_impact_score: number;
  severity_label: string;
  recommended_action: string;
  explanation: string;
  log_event: {
    source_ip: string;
    event_type: string;
    timestamp: string;
    raw_data?: string;
  };
  asset: {
    name: string;
    asset_type: string;
    criticality_level: string;
    is_sole_source: boolean;
    description?: string;
  };
  ip_intel: {
    country: string;
    asn_description: string;
    reputation_score: number;
    is_known_malicious: boolean;
    last_updated: string;
  };
}

const ScoreMeter = ({ score, color, label }: { score: number, color: string, label: string }) => {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex items-center justify-center">
        <svg width="70" height="70" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="35" cy="35" r={radius} stroke="#1e293b" strokeWidth="5" fill="transparent" />
          <circle 
            cx="35" cy="35" r={radius} 
            stroke={color} 
            strokeWidth="5" 
            fill="transparent" 
            strokeDasharray={circumference} 
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease-out' }}
          />
        </svg>
        <span className="absolute text-lg font-bold text-white">{score}</span>
      </div>
      <span className="text-[10px] uppercase tracking-widest text-muted font-semibold">{label}</span>
    </div>
  );
};

const Dashboard: React.FC = () => {
  const [findings, setFindings] = useState<TriageFinding[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState<string>('');
  const [filterAssetType, setFilterAssetType] = useState<string>('');
  const [selectedFinding, setSelectedFinding] = useState<TriageFinding | null>(null);

  const fetchFindings = async () => {
    try {
      const params: any = {};
      if (filterSeverity) params.severity = filterSeverity;
      
      const response = await api.get('/triage/findings', { params });
      let data = response.data;
      
      if (filterAssetType) {
        data = data.filter((f: TriageFinding) => f.asset.asset_type === filterAssetType);
      }
      
      setFindings(data);
    } catch (error) {
      console.error("Error fetching findings", error);
    }
  };

  useEffect(() => {
    fetchFindings();
  }, [filterSeverity, filterAssetType]);

  const runTriage = async () => {
    setLoading(true);
    try {
      await api.post('/triage/run');
      await fetchFindings();
    } catch (error) {
      console.error("Error running triage", error);
    } finally {
      setLoading(false);
    }
  };

  const enrichIP = async (ip: string) => {
    try {
      await api.post(`/ipintel/enrich/${ip}`);
      await fetchFindings();
    } catch (error) {
      console.error("Error enriching IP", error);
    }
  };

  const handleMapIpClick = (ip: string) => {
    // Find the most recent finding for this IP
    const finding = findings.find(f => f.log_event.source_ip === ip);
    if (finding) {
      setSelectedFinding(finding);
    } else {
      console.log("No finding found for IP:", ip);
    }
  };

  useEffect(() => {
    fetchFindings();
  }, []);

  const detailsRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedFinding && detailsRef.current) {
      detailsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [selectedFinding]);

  return (
    <div className="container">
      <div className="mb-8">
        <ThreatMap onIpClick={handleMapIpClick} />
      </div>

      {selectedFinding && (
        <div ref={detailsRef} className="mb-12 scroll-mt-24 animate-in fade-in slide-in-from-top-4 duration-500">
          <div 
            className="bg-slate-900 border border-slate-700 rounded-xl w-full shadow-2xl overflow-hidden" 
          >
            <div className="bg-slate-900/95 backdrop-blur border-b border-slate-800 p-6 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <FileText className="text-primary" />
                <h2 className="text-xl font-bold m-0">Incident Report #{selectedFinding.id}</h2>
              </div>
              <div className="flex gap-2">
                <button className="btn btn-secondary" onClick={() => window.print()}>
                  <Download size={16} /> Export PDF
                </button>
                <button className="btn btn-secondary" onClick={() => setSelectedFinding(null)}>
                  <X size={16} /> Close
                </button>
              </div>
            </div>
            
            <div className="p-8 space-y-6">
              {/* Top Stats Row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                   <ScoreMeter score={selectedFinding.final_score} color="white" label="Total Risk" />
                </div>
                <div style={{ background: 'rgba(30, 41, 59, 0.3)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid rgba(51, 65, 85, 0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                   <ScoreMeter score={selectedFinding.cyber_risk_score} color="var(--primary)" label="Cyber Risk" />
                </div>
                <div style={{ background: 'rgba(30, 41, 59, 0.3)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid rgba(51, 65, 85, 0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                   <ScoreMeter score={selectedFinding.bio_impact_score} color="var(--accent-purple)" label="Bio Impact" />
                </div>
                <div style={{ background: 'rgba(30, 41, 59, 0.3)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid rgba(51, 65, 85, 0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                   <div style={{ position: 'absolute', inset: 0, opacity: 0.1, background: getColor(selectedFinding.severity_label) }}></div>
                   <span className="text-[10px] text-muted uppercase tracking-widest mb-1">Severity</span>
                   <span className="text-xl font-bold uppercase" style={{ color: getColor(selectedFinding.severity_label) }}>{selectedFinding.severity_label}</span>
                </div>
              </div>

              {/* AI Analysis Section */}
              <div style={{ background: 'rgba(30, 41, 59, 0.2)', padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid rgba(51, 65, 85, 0.5)' }}>
                <h3 className="text-xs uppercase tracking-widest text-muted mb-3 flex items-center gap-2">
                    <Search size={14} className="text-primary" /> AI Risk Assessment
                </h3>
                <p className="text-lg text-slate-200 leading-relaxed font-light" style={{ color: '#e2e8f0' }}>
                    {selectedFinding.explanation}
                </p>
                <div className="flex gap-3 mt-4">
                    <span className="badge severity-high">High Confidence</span>
                </div>
              </div>

              {/* Technical Deep Dive */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                {/* Source Intel */}
                <div style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid var(--border)' }}>
                    <h4 className="text-white text-sm font-semibold mb-4 flex items-center gap-2 border-b border-slate-800 pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
                        <Globe size={14} className="text-primary" /> Source Intelligence
                    </h4>
                    <div className="space-y-3 text-sm" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div className="flex justify-between items-center"><span className="text-muted">IP Address</span> <span className="font-mono text-white" style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '0.125rem 0.5rem', borderRadius: '0.25rem' }}>{selectedFinding.log_event.source_ip}</span></div>
                        <div className="flex justify-between items-center"><span className="text-muted">Location</span> <span className="text-white">{selectedFinding.ip_intel.country}</span></div>
                        <div className="flex justify-between items-center"><span className="text-muted">ASN</span> <span className="text-white text-right truncate" style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={selectedFinding.ip_intel.asn_description}>{selectedFinding.ip_intel.asn_description}</span></div>
                        <div className="flex justify-between items-center"><span className="text-muted">Reputation</span> <span className={selectedFinding.ip_intel.reputation_score > 50 ? "text-red-400 font-bold" : "text-emerald-400 font-bold"} style={{ color: selectedFinding.ip_intel.reputation_score > 50 ? '#f87171' : '#34d399' }}>{selectedFinding.ip_intel.reputation_score}/100</span></div>
                    </div>
                </div>

                {/* Asset Context */}
                <div style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid var(--border)' }}>
                    <h4 className="text-white text-sm font-semibold mb-4 flex items-center gap-2 border-b border-slate-800 pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
                        <Server size={14} style={{ color: 'var(--accent-purple)' }} /> Asset Context
                    </h4>
                    <div className="space-y-3 text-sm" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div className="flex justify-between items-center"><span className="text-muted">Asset Name</span> <span className="text-white font-medium">{selectedFinding.asset.name}</span></div>
                        <div className="flex justify-between items-center"><span className="text-muted">Type</span> <span className="text-white">{selectedFinding.asset.asset_type}</span></div>
                        <div className="flex justify-between items-center"><span className="text-muted">Criticality</span> <span className={`uppercase text-[10px] font-bold px-2 py-0.5 rounded`} style={{ border: '1px solid var(--border)', background: 'rgba(30, 41, 59, 0.5)' }}>{selectedFinding.asset.criticality_level}</span></div>
                        <div className="flex justify-between items-center"><span className="text-muted">Redundancy</span> <span className="text-white">{selectedFinding.asset.is_sole_source ? 'Sole Source' : 'Redundant'}</span></div>
                    </div>
                </div>
              </div>

              {/* Remediation */}
              <div style={{ background: 'rgba(6, 78, 59, 0.2)', border: '1px solid rgba(6, 78, 59, 0.3)', padding: '1.5rem', borderRadius: '0.75rem' }}>
                  <h4 className="text-emerald-400 font-bold mb-3 flex items-center gap-2 text-sm uppercase tracking-wider" style={{ color: '#34d399' }}>
                      <CheckCircle size={16} /> Recommended Response
                  </h4>
                  <p className="text-emerald-100/80 leading-relaxed" style={{ color: '#d1fae5' }}>
                      {selectedFinding.recommended_action}
                  </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Threat Triage</h1>
          <p className="text-muted">Real-time risk assessment of network events against critical bio-infrastructure.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <select 
              className="form-select" 
              value={filterSeverity} 
              onChange={e => setFilterSeverity(e.target.value)}
              style={{ paddingRight: '2.5rem', minWidth: '150px' }}
            >
              <option value="">All Severities</option>
              <option value="low">Low Risk</option>
              <option value="medium">Medium Risk</option>
              <option value="high">High Risk</option>
              <option value="critical">Critical Risk</option>
            </select>
          </div>
          
          <div style={{ position: 'relative' }}>
            <select 
              className="form-select" 
              value={filterAssetType} 
              onChange={e => setFilterAssetType(e.target.value)}
              style={{ paddingRight: '2.5rem', minWidth: '180px' }}
            >
              <option value="">All Asset Types</option>
              <option value="clinical">Clinical</option>
              <option value="lab_instrument">Lab Instrument</option>
              <option value="biomanufacturing_controller">Biomanufacturing</option>
              <option value="food_ag_system">Food/Ag System</option>
              <option value="it_infrastructure">IT Infrastructure</option>
            </select>
          </div>

          <button className="btn btn-primary" onClick={runTriage} disabled={loading}>
            <RefreshCw size={18} className={loading ? "spin" : ""} />
            {loading ? 'Analyzing...' : 'Run Analysis'}
          </button>
        </div>
      </div>

      {findings.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem', borderStyle: 'dashed' }}>
          <div style={{ display: 'inline-flex', padding: '1rem', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', marginBottom: '1rem' }}>
            <ShieldAlert size={48} className="text-primary" />
          </div>
          <h3 className="text-muted">No Active Threats Detected</h3>
          <p className="text-muted" style={{ maxWidth: '400px', margin: '0 auto' }}>
            System is monitoring. Upload new network logs to generate a risk assessment.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '2rem' }}>
          {findings.map((finding) => (
            <div 
              key={finding.id} 
              className="card group" 
              onClick={() => setSelectedFinding(finding)}
              style={{ 
                borderLeft: `4px solid ${getColor(finding.severity_label)}`,
                background: 'linear-gradient(145deg, var(--bg-card) 0%, rgba(30, 41, 59, 0.5) 100%)',
                padding: 0,
                overflow: 'hidden',
                boxShadow: '0 10px 30px -5px rgba(0, 0, 0, 0.3)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', minHeight: '350px' }}>
                {/* Left Column: Context (Asset & Source) */}
                <div style={{ 
                  background: 'rgba(15, 23, 42, 0.6)', 
                  borderRight: '1px solid var(--border)',
                  padding: '2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2rem',
                  backdropFilter: 'blur(10px)'
                }}>
                  {/* Source IP */}
                  <div>
                    <div className="text-sm text-muted uppercase tracking-wider mb-3 font-bold flex items-center gap-2">
                      <Globe size={14} className="text-primary" /> Source Identity
                    </div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-mono text-xl text-white tracking-tight">{finding.log_event.source_ip}</div>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem', height: 'auto' }}
                        onClick={(e) => { e.stopPropagation(); enrichIP(finding.log_event.source_ip); }}
                        title="Enrich IP Data"
                      >
                        <RefreshCw size={12} />
                      </button>
                    </div>
                    <div className="text-sm text-muted space-y-2 bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                      <div className="flex items-center gap-3">
                        <span style={{ width: '20px', textAlign: 'center' }}>🏳️</span> 
                        <span className="text-slate-300">{finding.ip_intel.country || 'Unknown'}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span style={{ width: '20px', textAlign: 'center' }}>🏢</span> 
                        <span className="truncate text-slate-300" title={finding.ip_intel.asn_description}>{finding.ip_intel.asn_description || 'Unknown ASN'}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span style={{ width: '20px', textAlign: 'center' }}>🛡️</span> 
                        <span className="text-slate-300">Reputation: <span className={finding.ip_intel.reputation_score > 50 ? 'text-red-400' : 'text-green-400'}>{finding.ip_intel.reputation_score}/100</span></span>
                      </div>
                    </div>
                  </div>

                  <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, var(--border), transparent)' }}></div>

                  {/* Target Asset */}
                  <div>
                    <div className="text-sm text-muted uppercase tracking-wider mb-3 font-bold flex items-center gap-2">
                      <Server size={14} className="text-primary" /> Target Asset
                    </div>
                    <div className="font-bold text-white text-lg mb-1">{finding.asset.name}</div>
                    <div className="text-sm text-muted mb-3 font-mono">{finding.asset.asset_type}</div>
                    <div className="flex flex-wrap gap-2">
                      <span className={`badge severity-${finding.asset.criticality_level}`}>
                        {finding.asset.criticality_level} Crit
                      </span>
                      {finding.asset.is_sole_source && (
                        <span className="badge" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}>Sole Source</span>
                      )}
                    </div>
                  </div>

                  <div style={{ marginTop: 'auto' }}>
                    <div className="text-xs text-muted font-mono flex items-center gap-2 opacity-60">
                      <Activity size={12} />
                      {new Date(finding.log_event.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Right Column: Analysis & Action */}
                <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column' }}>
                  {/* Header: Scores & Severity */}
                  <div className="flex justify-between items-start mb-8 pb-6 border-b border-slate-800">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`badge severity-${finding.severity_label}`} style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem' }}>
                          {finding.severity_label} SEVERITY
                        </span>
                        <span className="text-muted text-xs font-mono uppercase tracking-wider border border-slate-700 px-2 py-0.5 rounded">{finding.log_event.event_type}</span>
                      </div>
                      <h2 style={{ margin: 0, fontSize: '1.75rem', color: 'white', letterSpacing: '-0.02em' }}>Threat Analysis</h2>
                      <div className="text-sm text-primary mt-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        View Full Report <FileText size={12} />
                      </div>
                    </div>

                    <div className="flex gap-8 bg-slate-900/30 p-4 rounded-xl border border-slate-800/50">
                      <ScoreMeter score={finding.cyber_risk_score} color="var(--primary)" label="Cyber Risk" />
                      <div className="w-px bg-slate-800 self-stretch"></div>
                      <ScoreMeter score={finding.bio_impact_score} color="var(--accent-purple)" label="Bio Impact" />
                      <div className="w-px bg-slate-800 self-stretch"></div>
                      <div className="flex flex-col items-center justify-center px-4">
                        <div className="text-4xl font-bold text-white leading-none mb-1">{finding.final_score}</div>
                        <div className="text-[10px] text-muted uppercase tracking-widest">Total Score</div>
                      </div>
                    </div>
                  </div>

                  {/* Explanation */}
                  <div className="mb-8 flex-grow">
                    <h4 className="text-xs text-muted uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Search size={14} className="text-primary" /> AI Assessment
                    </h4>
                    <div className="text-slate-300 leading-relaxed text-lg font-light border-l-2 border-slate-700 pl-4">
                      "{finding.explanation}"
                    </div>
                  </div>

                  {/* Action & Log */}
                  <div className="grid grid-cols-2 gap-6 mt-auto">
                    <div>
                      <h4 className="text-xs text-muted uppercase tracking-widest mb-3 flex items-center gap-2">
                        <CheckCircle size={14} className="text-emerald-500" /> Recommended Action
                      </h4>
                      <div style={{ 
                        background: 'rgba(16, 185, 129, 0.05)', 
                        border: '1px solid rgba(16, 185, 129, 0.2)',
                        padding: '1.25rem', 
                        borderRadius: '0.75rem',
                        color: '#d1fae5',
                        fontSize: '0.9rem',
                        lineHeight: '1.5'
                      }}>
                        {finding.recommended_action}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs text-muted uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Terminal size={14} className="text-slate-400" /> Raw Event Log
                      </h4>
                      <div style={{ 
                        background: '#020617', 
                        padding: '1rem', 
                        borderRadius: '0.75rem', 
                        fontFamily: 'JetBrains Mono, monospace', 
                        fontSize: '0.75rem',
                        color: '#94a3b8',
                        border: '1px solid #1e293b',
                        height: '100px',
                        overflowY: 'auto',
                        whiteSpace: 'pre-wrap'
                      }}>
                        <span className="text-emerald-500">$</span> {finding.log_event.raw_data || 'No raw data available.'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

function getColor(severity: string) {
  switch (severity) {
    case 'low': return '#10b981';
    case 'medium': return '#f59e0b';
    case 'high': return '#ef4444';
    case 'critical': return '#dc2626';
    default: return '#94a3b8';
  }
}

export default Dashboard;
