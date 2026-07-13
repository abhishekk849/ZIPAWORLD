import React from "react";

export function Filters({ filters, onFilterChange }) {
  const statuses = [
    "Booked",
    "Picked Up",
    "In Transit",
    "Customs Clearance",
    "Delivered",
    "Delayed"
  ];

  return (
    <>
      {/* 1. Date Slicer */}
      <div className="slicer-visual">
        <div className="slicer-title-wrap">
          <label>Active Report Date</label>
        </div>
        <input
          type="date"
          className="slicer-date-control"
          value={filters.date}
          onChange={(e) => onFilterChange("date", e.target.value)}
        />
      </div>

      {/* 2. Text Search Slicer */}
      <div className="slicer-visual">
        <div className="slicer-title-wrap">
          <label>Search Text</label>
          {filters.search && (
            <button className="slicer-reset" onClick={() => onFilterChange("search", "")}>
              ✕
            </button>
          )}
        </div>
        <input
          type="text"
          className="slicer-search-box"
          placeholder="ID, customer, port..."
          value={filters.search}
          onChange={(e) => onFilterChange("search", e.target.value)}
        />
      </div>

      {/* 3. Shipment Status Single-Select Checklist Slicer */}
      <div className="slicer-visual">
        <div className="slicer-title-wrap">
          <label>Status Slicer</label>
          {filters.status !== "all" && (
            <button className="slicer-reset" onClick={() => onFilterChange("status", "all")}>
              ✕
            </button>
          )}
        </div>
        <ul className="slicer-options-list">
          <li
            className={`slicer-option-item ${filters.status === "all" ? "selected" : ""}`}
            onClick={() => onFilterChange("status", "all")}
          >
            <div className="slicer-radio-indicator"></div>
            <span className="slicer-option-label">All Statuses</span>
          </li>
          {statuses.map((status) => (
            <li
              key={status}
              className={`slicer-option-item ${filters.status === status ? "selected" : ""}`}
              onClick={() => onFilterChange("status", status)}
            >
              <div className="slicer-radio-indicator"></div>
              <span className="slicer-option-label">{status}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 4. Transport Mode Tiles Slicer */}
      <div className="slicer-visual">
        <div className="slicer-title-wrap">
          <label>Transit Mode Slicer</label>
        </div>
        <div className="slicer-tiles-grid">
          <button
            className={`slicer-tile-btn ${filters.mode === "all" ? "selected" : ""}`}
            onClick={() => onFilterChange("mode", "all")}
          >
            All Modes
          </button>
          <button
            className={`slicer-tile-btn ${filters.mode === "Air" ? "selected" : ""}`}
            onClick={() => onFilterChange("mode", "Air")}
          >
            ✈️ Air
          </button>
          <button
            className={`slicer-tile-btn ${filters.mode === "Ocean" ? "selected" : ""}`}
            onClick={() => onFilterChange("mode", "Ocean")}
          >
            🚢 Ocean
          </button>
          <button
            className={`slicer-tile-btn ${filters.mode === "Road" ? "selected" : ""}`}
            onClick={() => onFilterChange("mode", "Road")}
          >
            Truck Road
          </button>
        </div>
      </div>

      {/* 5. Alerts Dimension Slicer */}
      <div className="slicer-visual">
        <div className="slicer-title-wrap">
          <label>Alert Filters</label>
          {filters.alert !== "all" && (
            <button className="slicer-reset" onClick={() => onFilterChange("alert", "all")}>
              ✕
            </button>
          )}
        </div>
        <ul className="slicer-options-list">
          <li
            className={`slicer-option-item ${filters.alert === "all" ? "selected" : ""}`}
            onClick={() => onFilterChange("alert", "all")}
          >
            <div className="slicer-radio-indicator"></div>
            <span className="slicer-option-label">All Active Cargo</span>
          </li>
          <li
            className={`slicer-option-item ${filters.alert === "delayed" ? "selected" : ""}`}
            onClick={() => onFilterChange("alert", "delayed")}
          >
            <div className="slicer-radio-indicator"></div>
            <span className="slicer-option-label">🚨 Delayed Only</span>
          </li>
          <li
            className={`slicer-option-item ${filters.alert === "customs" ? "selected" : ""}`}
            onClick={() => onFilterChange("alert", "customs")}
          >
            <div className="slicer-radio-indicator"></div>
            <span className="slicer-option-label">⛓️ Customs Hold Only</span>
          </li>
        </ul>
      </div>
    </>
  );
}
