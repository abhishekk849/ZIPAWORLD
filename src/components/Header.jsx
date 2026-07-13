import React from "react";
import zipaworldLogo from "../assets/zipaworld-logo.png";

export function Header({
  user,
  activeFiltersCount,
  resetAllFilters,
  handleAddShipment,
  handleExportCSV,
  handleLogout
}) {
  return (
    <header className="top-ribbon">
      <div className="brand-section">
        <div className="logo-container">
          <img src={zipaworldLogo} alt="Zipaworld Logo" />
        </div>
        <div className="brand-divider"></div>
        <div className="brand-title-wrap">
          <span className="brand-title">Daily Operations Hub</span>
          <span className="brand-subtitle">Executive Logistics Dashboard</span>
        </div>
      </div>

      <div className="ribbon-actions">
        <div className="user-profile-badge">
          <div className="user-profile-icon">{user.name.charAt(0).toUpperCase()}</div>
          <div className="user-profile-info">
            <strong>{user.name}</strong>
            <span>Role: {user.role}</span>
          </div>
        </div>

        {activeFiltersCount > 0 && (
          <button className="ribbon-btn" onClick={resetAllFilters}>
            🧹 Clear Slicers ({activeFiltersCount})
          </button>
        )}

        {(user.role === "Administrator" || user.role === "Operations") && (
          <button className="ribbon-btn ribbon-btn-primary" onClick={handleAddShipment}>
            + Create Shipment
          </button>
        )}

        <button className="ribbon-btn" onClick={handleExportCSV}>
          📥 Export CSV
        </button>

        <button className="ribbon-btn ribbon-btn-logout" onClick={handleLogout}>
          Log Out
        </button>
      </div>
    </header>
  );
}
