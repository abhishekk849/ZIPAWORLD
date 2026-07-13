import { useState, useMemo } from "react";
import { formatDate } from "../utils/formatDate.js";


export function StatusChart({ statusMix }) {
  const [hoveredStatus, setHoveredStatus] = useState(null);
  
  const total = Object.values(statusMix).reduce((a, b) => a + b, 0) || 1;

  const statuses = [
    { label: "Booked", color: "var(--color-booked)" },
    { label: "Picked Up", color: "var(--color-picked)" },
    { label: "In Transit", color: "var(--color-transit)" },
    { label: "Customs Clearance", color: "var(--color-customs)" },
    { label: "Delivered", color: "var(--color-delivered)" },
    { label: "Delayed", color: "var(--color-delayed)" }
  ];

  return (
    <div className="status-stacked-chart-container">
      {/* Stacked Progress Bar */}
      <div className="status-stacked-bar">
        {statuses.map(({ label, color }) => {
          const count = statusMix[label] || 0;
          if (count === 0) return null;
          const sharePct = (count / total) * 100;

          const isHovered = hoveredStatus === label;
          const isAnyHovered = hoveredStatus !== null;
          const opacity = isAnyHovered && !isHovered ? 0.35 : 1;
          const scale = isHovered ? "scaleY(1.15)" : "scaleY(1)";
          const zIndex = isHovered ? 2 : 1;

          return (
            <div
              key={label}
              className="status-stacked-segment"
              style={{
                width: `${sharePct}%`,
                backgroundColor: color,
                opacity,
                transform: scale,
                zIndex,
                position: "relative"
              }}
              onMouseEnter={() => setHoveredStatus(label)}
              onMouseLeave={() => setHoveredStatus(null)}
              data-tooltip={`${label}: ${count} (${Math.round(sharePct)}%)`}
            >
              {sharePct >= 8 && (
                <span className="status-stacked-segment-text">
                  {Math.round(sharePct)}%
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Interactive Legend Grid */}
      <div className="status-stacked-legend-grid">
        {statuses.map(({ label, color }) => {
          const count = statusMix[label] || 0;
          const sharePct = Math.round((count / total) * 100);
          const isHovered = hoveredStatus === label;
          const hasNoItems = count === 0;

          return (
            <div
              key={label}
              className={`status-legend-card ${isHovered ? "highlighted" : ""} ${hasNoItems ? "zero-count" : ""}`}
              onMouseEnter={() => setHoveredStatus(label)}
              onMouseLeave={() => setHoveredStatus(null)}
            >
              <div className="status-legend-header">
                <span className="status-legend-dot" style={{ backgroundColor: color }} />
                <span className="status-legend-label">{label}</span>
              </div>
              <div className="status-legend-values">
                <span className="status-legend-count">{count}</span>
                <span className="status-legend-pct">{sharePct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ModeDonutChart({ stats, tradeLanes }) {
  const { counts, percentages } = stats;

  const modeDetails = [
    { name: "Air", count: counts.Air, pct: percentages.Air, color: "var(--color-booked)" },
    { name: "Ocean", count: counts.Ocean, pct: percentages.Ocean, color: "var(--color-customs)" },
    { name: "Road", count: counts.Road, pct: percentages.Road, color: "var(--color-delivered)" }
  ];

  const radius = 25;
  const strokeWidth = 18;
  const circ = 2 * Math.PI * radius; 

  let accumulatedPercent = 0;

  return (
    <div>
      <div className="donut-chart-wrapper">
        {/* SVG Circle Segments */}
        <div className="donut-svg-container">
          <svg viewBox="0 0 100 100" width="100%" height="100%">
            {modeDetails.map((mode) => {
              if (mode.count === 0) return null;
              const fraction = mode.count / stats.total;
              const strokeDasharray = `${fraction * circ} ${circ}`;
              const strokeDashoffset = -1 * (accumulatedPercent * circ);
              accumulatedPercent += fraction;

              return (
                <circle
                  key={mode.name}
                  className="donut-segment"
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="transparent"
                  stroke={mode.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 50 50)"
                />
              );
            })}
          </svg>
          <div className="donut-center-text">
            <span className="donut-center-value">{stats.total}</span>
            <span className="donut-center-label">Cargo</span>
          </div>
        </div>

        {/* Chart Legends Panel */}
        <div className="donut-legend">
          {modeDetails.map((mode) => (
            <div className="donut-legend-item" key={mode.name}>
              <div className="donut-legend-color" style={{ backgroundColor: mode.color }}></div>
              <span className="donut-legend-name">{mode.name}</span>
              <span className="donut-legend-count">{mode.count}</span>
              <span className="donut-legend-pct">{mode.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Trade Lanes volume list */}
      <div className="trade-lanes-summary">
        <span
          style={{
            fontSize: "10px",
            fontWeight: "800",
            textTransform: "uppercase",
            color: "var(--text-muted)"
          }}
        >
          Top Trade Lanes
        </span>
        {tradeLanes.map(([lane, count], index) => (
          <div className="trade-lane-row" key={lane}>
            <span className="trade-lane-name">
              {index + 1}. {lane}
            </span>
            <span className="trade-lane-volume">{count} cargo</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrendChart({ trendData }) {
  if (!trendData || trendData.length === 0) {
    return (
      <div style={{ color: "var(--text-muted)", fontSize: "12px" }}>No trend metrics loaded.</div>
    );
  }

  const width = 500;
  const height = 210;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 25;
  const paddingBottom = 30;

  const maxVal = Math.max(...trendData.map((d) => d[1]), 1);

  const points = trendData.map((d, index) => {
    const x = paddingLeft + (index * (width - paddingLeft - paddingRight)) / (trendData.length - 1);
    const y = paddingTop + (height - paddingTop - paddingBottom) * (1 - d[1] / maxVal);
    return { x, y, day: d[0], value: d[1] };
  });

  const pathD = points.reduce((acc, p, index) => {
    return acc + `${index === 0 ? "M" : "L"} ${p.x} ${p.y}`;
  }, "");

  const areaD =
    points.length > 0
      ? `${pathD} L ${points[points.length - 1].x} ${height - paddingBottom} L ${points[0].x} ${height - paddingBottom} Z`
      : "";

  return (
    <div className="chart-container-inner" style={{ minHeight: "210px" }}>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="210">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--orange-primary)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--orange-primary)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--orange-primary)" />
            <stop offset="100%" stopColor="#ffb280" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = paddingTop + ratio * (height - paddingTop - paddingBottom);
          return (
            <line
              key={i}
              x1={paddingLeft}
              y1={y}
              x2={width - paddingRight}
              y2={y}
              stroke="rgba(0, 0, 0, 0.05)"
              strokeDasharray="4 4"
            />
          );
        })}

        {/* Shaded Area under Curve */}
        {areaD && <path d={areaD} fill="url(#areaGrad)" />}

        {/* Main Line */}
        {pathD && <path d={pathD} fill="none" stroke="url(#lineGrad)" strokeWidth="3.5" />}

        {/* Node Points */}
        {points.map((p, i) => (
          <g key={i}>
            <circle
              cx={p.x}
              cy={p.y}
              r="4.5"
              fill="#ffffff"
              stroke="var(--orange-primary)"
              strokeWidth="2.5"
              style={{ filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.15))" }}
            />
            {/* Tooltip Count */}
            <text
              x={p.x}
              y={p.y - 12}
              fill="var(--text-main)"
              fontSize="10"
              fontWeight="900"
              textAnchor="middle"
            >
              {p.value}
            </text>
            {/* Day Label */}
            <text
              x={p.x}
              y={height - 8}
              fill="var(--text-muted)"
              fontSize="11"
              fontWeight="700"
              textAnchor="middle"
            >
              {p.day}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function CustomerStatsList({ stats, totalCount }) {
  return (
    <div className="customer-bar-list">
      {stats.map((c) => {
        const sharePct = Math.round((c.total / totalCount) * 100);
        return (
          <div className="customer-bar-row" key={c.name}>
            <div className="customer-row-header">
              <span className="customer-row-name">{c.name}</span>
              <span className="customer-row-volume">
                <strong>{c.total}</strong> shipments ({sharePct}%)
              </span>
            </div>
            <div className="customer-progress-track">
              <div className="customer-progress-bar" style={{ width: `${sharePct}%` }} />
            </div>
            {c.delayed > 0 && (
              <span className="customer-delayed-tag">⚠️ {c.delayed} priority delays active</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ExceptionsListVisual({ exceptions }) {
  if (exceptions.length === 0) {
    return (
      <div
        style={{
          color: "var(--text-muted)",
          fontSize: "12px",
          textAlign: "center",
          padding: "20px 0"
        }}
      >
        ✓ No active exceptions. All shipments are within delivery SLA.
      </div>
    );
  }

  return (
    <div className="exceptions-mini-list">
      {exceptions.map((e) => {
        const isHold = !!e.customsHold;
        return (
          <div className={`exception-item-card ${isHold ? "hold-type" : ""}`} key={e.shipmentId}>
            <div className="exception-meta-left">
              <span className="exception-ship-id">{e.shipmentId}</span>
              <span className="exception-ship-cust">
                Account: {e.customer} ({e.mode})
              </span>
              <span className="exception-ship-lane">
                Route: {e.origin} → {e.destination} | ETA: {formatDate(e.eta)}
              </span>
            </div>
            {isHold ? (
              <span className="exception-badge-right hold-badge">⛓️ Customs Hold</span>
            ) : (
              <span className="exception-badge-right delay-badge">🚨 Delayed ({e.delayDays}d)</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
