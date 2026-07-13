import React from "react";

export function Navigation({ activeView, setActiveView }) {
  return (
    <nav className="page-tabs-bar" aria-label="Report Pages">
      <button
        className={`page-tab ${activeView === "dashboard" ? "active" : ""}`}
        onClick={() => setActiveView("dashboard")}
      >
        📊 Executive Overview
      </button>
      <button
        className={`page-tab ${activeView === "shipments" ? "active" : ""}`}
        onClick={() => setActiveView("shipments")}
      >
        📋 Shipment Ledger
      </button>
      <button
        className={`page-tab ${activeView === "reports" ? "active" : ""}`}
        onClick={() => setActiveView("reports")}
      >
        ✉️ Daily Summary
      </button>
    </nav>
  );
}
