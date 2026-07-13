import React from "react";

export function KpiCard({ label, value, helper, type, alertActive }) {
  let typeClass = "kpi-card-total";
  if (type === "delivered") typeClass = "kpi-card-delivered";
  if (type === "transit") typeClass = "kpi-card-transit";
  if (type === "delayed") typeClass = "kpi-card-delayed";
  if (type === "customs") typeClass = "kpi-card-customs";

  return (
    <article className={`kpi-visual-card ${typeClass}`}>
      <p className="kpi-card-label">{label}</p>
      <div className="kpi-card-value-row">
        <span className="kpi-card-value">{value}</span>
        {alertActive && value > 0 && (
          <span className="kpi-card-indicator alert-active">⚠️ Attention</span>
        )}
      </div>
      {helper && <p className="kpi-card-subtext">{helper}</p>}
    </article>
  );
}
