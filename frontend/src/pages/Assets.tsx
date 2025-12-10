import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Database, Plus, Server, AlertCircle, Check } from 'lucide-react';

interface Asset {
  id: number;
  name: string;
  asset_type: string;
  criticality_level: string;
  is_sole_source: boolean;
  description: string;
}

const Assets: React.FC = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [newAsset, setNewAsset] = useState({
    name: '',
    asset_type: 'clinical',
    criticality_level: 'medium',
    is_sole_source: false,
    description: ''
  });

  const fetchAssets = async () => {
    try {
      const response = await api.get('/assets');
      setAssets(response.data);
    } catch (error) {
      console.error("Error fetching assets", error);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/assets', newAsset);
      setNewAsset({
        name: '',
        asset_type: 'clinical',
        criticality_level: 'medium',
        is_sole_source: false,
        description: ''
      });
      fetchAssets();
    } catch (error) {
      console.error("Error creating asset", error);
    }
  };

  return (
    <div className="container">
// ...existing code...
      <div className="flex justify-between items-center mb-6">
        <h1>Assets Management</h1>
      </div>
      
      <div className="grid grid-cols-3 gap-8">
        <div className="card col-span-2">
          <h2 className="flex items-center gap-2 mb-6">
            <Database size={20} className="text-primary" />
            Asset Inventory
          </h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Asset Details</th>
                  <th>Type</th>
                  <th>Criticality</th>
                  <th>Redundancy</th>
                </tr>
              </thead>
              <tbody>
                {assets.map(asset => (
                  <tr key={asset.id}>
                    <td>
                      <div className="font-bold flex items-center gap-2 text-white">
                        <Server size={14} className="text-muted" />
                        {asset.name}
                      </div>
                      <div className="text-sm text-muted mt-1">{asset.description}</div>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                        {asset.asset_type.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td>
                      <span className={`badge severity-${asset.criticality_level}`}>
                        {asset.criticality_level}
                      </span>
                    </td>
                    <td>
                      {asset.is_sole_source ? (
                        <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.2)' }}>Sole Source</span>
                      ) : (
                        <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.2)' }}>Redundant</span>
                      )}
                    </td>
                  </tr>
                ))}
                {assets.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '3rem' }} className="text-muted">
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                        <AlertCircle size={32} />
                        No assets found. Register your first asset.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card h-fit">
          <h2 className="flex items-center gap-2 mb-6">
            <Plus size={20} className="text-primary" />
            Register New Asset
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group mb-4">
              <label>Asset Name</label>
              <input 
                type="text"
                placeholder="e.g. PCR Machine 01" 
                value={newAsset.name} 
                onChange={e => setNewAsset({...newAsset, name: e.target.value})} 
                required 
              />
            </div>
            
            <div className="form-group mb-4">
              <label>Type</label>
              <select 
                value={newAsset.asset_type} 
                onChange={e => setNewAsset({...newAsset, asset_type: e.target.value})}
              >
                <option value="clinical">Clinical</option>
                <option value="lab_instrument">Lab Instrument</option>
                <option value="biomanufacturing_controller">Biomanufacturing Controller</option>
                <option value="food_ag_system">Food/Ag System</option>
                <option value="it_infrastructure">IT Infrastructure</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div className="form-group mb-4">
              <label>Criticality</label>
              <select 
                value={newAsset.criticality_level} 
                onChange={e => setNewAsset({...newAsset, criticality_level: e.target.value})}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div className="form-group mb-4">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', color: 'var(--text-main)', textTransform: 'none' }}>
                <input 
                  type="checkbox" 
                  checked={newAsset.is_sole_source} 
                  onChange={e => setNewAsset({...newAsset, is_sole_source: e.target.checked})} 
                  style={{ width: '1.25rem', height: '1.25rem', margin: 0 }}
                /> 
                Is Sole Source?
              </label>
              <small className="text-muted" style={{ display: 'block', marginTop: '0.25rem', marginLeft: '2rem' }}>
                Check if this asset has no backup or is a single point of failure.
              </small>
            </div>

            <div className="form-group mb-6">
              <label>Description</label>
              <textarea 
                placeholder="Brief description of the asset's function..." 
                value={newAsset.description} 
                onChange={e => setNewAsset({...newAsset, description: e.target.value})} 
                rows={3}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              <Plus size={18} /> Create Asset
            </button>
          </form>
        </div>
      </div>
    </div>
// ...existing code...
  );
};

export default Assets;
