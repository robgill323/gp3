import React from 'react';
import { NavLink } from 'react-router-dom';
import { Shield, LayoutDashboard, Database, Upload } from 'lucide-react';

const Navbar: React.FC = () => {
  return (
    <nav>
      <div className="nav-content">
        <NavLink to="/" className="nav-brand">
          <Shield className="w-6 h-6 text-primary" color="#3b82f6" />
          <span>Bio-IP Triage</span>
        </NavLink>
        <div className="nav-links">
          <NavLink to="/" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </div>
          </NavLink>
          <NavLink to="/assets" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Database size={18} />
              <span>Assets</span>
            </div>
          </NavLink>
          <NavLink to="/upload" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Upload size={18} />
              <span>Ingest Logs</span>
            </div>
          </NavLink>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
