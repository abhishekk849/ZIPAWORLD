import { useState } from "react";

const cityCoords = {
  "Delhi": [480, 170],
  "Mumbai": [470, 195],
  "Bengaluru": [482, 215],
  "Hyderabad": [488, 202],
  "Chennai": [495, 215],
  "Pune": [473, 198],
  "Kolkata": [520, 180],
  "Jaipur": [472, 178],
  "Ahmedabad": [460, 185],
  "Goa": [472, 210],
  "Surat": [467, 190],
  "Noida": [483, 168],
  "Ludhiana": [475, 160],
  "Indore": [480, 188],
  "Nagpur": [490, 195],
  "Kochi": [480, 225],
  "Gurugram": [478, 171],
  "Dubai": [440, 175],
  "Singapore": [545, 228],
  "London": [360, 100],
  "Frankfurt": [382, 112],
  "Colombo": [496, 232],
  "Doha": [435, 178],
  "Bangkok": [540, 205],
  "Riyadh": [430, 185],
  "Toronto": [180, 120],
  "Muscat": [445, 182],
  "Sydney": [680, 310],
  "Kuwait City": [432, 175],
  "Amsterdam": [375, 105],
  "Jeddah": [422, 192],
  "Nairobi": [420, 240],
  "Hong Kong": [565, 190],
  "Jakarta": [550, 245],
  "Paris": [370, 110]
};

function getCoords(city) {
  if (cityCoords[city]) return cityCoords[city];
  let hashX = 0;
  let hashY = 0;
  for (let i = 0; i < city.length; i++) {
    hashX += city.charCodeAt(i) * (i + 1);
    hashY += city.charCodeAt(i) * (i + 2);
  }
  const x = 400 + (hashX % 160) - 80;
  const y = 180 + (hashY % 100) - 50;
  return [x, y];
}

function formatTooltipDate(dateString) {
  if (!dateString) return "—";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).format(new Date(`${dateString}T00:00:00`));
  } catch {
    return dateString;
  }
}

export function ShipmentMap({ shipments, onFilterCity }) {
  const [hoveredItem, setHoveredItem] = useState(null);

  const activeShipments = shipments.filter((s) => s.status !== "Delivered");

  const routesMap = {};
  const citiesMap = {};

  activeShipments.forEach((s) => {
    const routeKey = `${s.origin}→${s.destination}`;
    if (!routesMap[routeKey]) {
      routesMap[routeKey] = {
        origin: s.origin,
        destination: s.destination,
        count: 0,
        delayed: 0,
        customsHold: 0,
        shipments: []
      };
    }
    routesMap[routeKey].count++;
    if (s.delayDays > 0) routesMap[routeKey].delayed++;
    if (s.customsHold) routesMap[routeKey].customsHold++;
    routesMap[routeKey].shipments.push(s);

    [s.origin, s.destination].forEach((city) => {
      const isOrigin = city === s.origin;
      if (!citiesMap[city]) {
        citiesMap[city] = {
          name: city,
          isOrigin,
          activeCount: 0,
          delayed: 0,
          customsHold: 0
        };
      }
      citiesMap[city].activeCount++;
      if (s.delayDays > 0) citiesMap[city].delayed++;
      if (s.customsHold) citiesMap[city].customsHold++;
    });
  });

  const routesList = Object.values(routesMap);
  const citiesList = Object.values(citiesMap);

  const handleMouseMove = (e, itemType, itemData) => {
    const rect = e.currentTarget.ownerSVGElement.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setHoveredItem({ type: itemType, data: itemData, x, y });
  };

  const handleMouseLeave = () => {
    setHoveredItem(null);
  };

  return (
    <div className="shipment-map-container" style={{ position: "relative", width: "100%", height: "340px", background: "#f8fafc", borderRadius: "6px", overflow: "hidden", border: "1px solid var(--border-color)" }}>
      <svg viewBox="0 0 800 350" width="100%" height="100%" className="shipment-map-svg">
        {/* Background Continents */}
        <g className="map-continents" fill="#e2e8f0" opacity="0.6">
          <polygon points="80,50 240,50 220,130 150,140 110,100" /> {/* North America */}
          <polygon points="170,160 210,180 190,270 150,220" /> {/* South America */}
          <polygon points="360,175 435,175 460,220 440,285 390,295 365,240" /> {/* Africa */}
          <polygon points="310,70 600,60 740,90 750,170 600,220 540,250 490,240 450,150 330,130" /> {/* Eurasia */}
          <polygon points="460,170 510,170 525,200 490,235 465,210" fill="#cbd5e1" /> {/* India */}
          <polygon points="640,280 710,280 725,330 655,330" /> {/* Australia */}
        </g>

        {/* Grid lines for coordinate mapping */}
        <g stroke="rgba(203, 213, 225, 0.2)" strokeWidth="0.5" strokeDasharray="3,3">
          <line x1="0" y1="87.5" x2="800" y2="87.5" />
          <line x1="0" y1="175" x2="800" y2="175" />
          <line x1="0" y1="262.5" x2="800" y2="262.5" />
          <line x1="200" y1="0" x2="200" y2="350" />
          <line x1="400" y1="0" x2="400" y2="350" />
          <line x1="600" y1="0" x2="600" y2="350" />
        </g>

        {/* Route Lines */}
        <g className="map-routes">
          {routesList.map((route) => {
            const [x1, y1] = getCoords(route.origin);
            const [x2, y2] = getCoords(route.destination);
            const cx = (x1 + x2) / 2;
            const cy = Math.min(y1, y2) - 35; // Curve arc
            const pathD = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;

            let strokeColor = "rgba(148, 163, 184, 0.4)"; // Default light grey-blue
            let strokeClass = "route-line-normal";

            if (route.delayed > 0) {
              strokeColor = "rgba(168, 0, 0, 0.6)"; // Delayed Red
              strokeClass = "route-line-delayed";
            } else if (route.customsHold > 0) {
              strokeColor = "rgba(255, 140, 0, 0.6)"; // Customs Orange
              strokeClass = "route-line-customs";
            }

            return (
              <g key={`${route.origin}-${route.destination}`}>
                {/* Visual line */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="1.5"
                  className={`route-path ${strokeClass}`}
                />

                {/* Animated Cargo Pulse */}
                <circle r="3.5" fill={route.delayed > 0 ? "var(--color-delayed)" : route.customsHold > 0 ? "var(--color-customs)" : "var(--color-booked)"}>
                  <animateMotion path={pathD} dur="4s" repeatCount="indefinite" />
                </circle>

                {/* Wide invisible path for hover detection */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="transparent"
                  strokeWidth="8"
                  style={{ cursor: "pointer" }}
                  onMouseMove={(e) => handleMouseMove(e, "route", route)}
                  onMouseLeave={handleMouseLeave}
                />
              </g>
            );
          })}
        </g>

        {/* City Nodes */}
        <g className="map-cities">
          {citiesList.map((city) => {
            const [x, y] = getCoords(city.name);
            const hasDelay = city.delayed > 0;
            const hasHold = city.customsHold > 0;

            let dotColor = "var(--color-booked)";
            let ringColor = "transparent";
            let animateClass = "";

            if (hasDelay) {
              dotColor = "var(--color-delayed)";
              ringColor = "rgba(168, 0, 0, 0.4)";
              animateClass = "city-pulse-delayed";
            } else if (hasHold) {
              dotColor = "var(--color-customs)";
              ringColor = "rgba(255, 140, 0, 0.4)";
              animateClass = "city-pulse-customs";
            } else if (city.isOrigin) {
              dotColor = "var(--orange-primary)";
            }

            return (
              <g
                key={city.name}
                transform={`translate(${x}, ${y})`}
                style={{ cursor: "pointer" }}
                onClick={() => onFilterCity(city.name)}
                onMouseMove={(e) => handleMouseMove(e, "city", city)}
                onMouseLeave={handleMouseLeave}
              >
                {/* Blinking Alert Ring */}
                {ringColor !== "transparent" && (
                  <circle
                    r="9"
                    fill="none"
                    stroke={ringColor}
                    strokeWidth="2"
                    className={animateClass}
                  />
                )}

                {/* Center dot */}
                <circle r="4.5" fill={dotColor} stroke="#ffffff" strokeWidth="1" />
                
                {/* Minimal label for active alerts */}
                {(city.activeCount > 2 || hasDelay || hasHold) && (
                  <text
                    y="12"
                    fontSize="8"
                    fontWeight="700"
                    textAnchor="middle"
                    fill="var(--text-main)"
                    style={{ pointerEvents: "none", textShadow: "0 1px 2px #ffffff" }}
                  >
                    {city.name}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Floating Interactive Tooltip */}
      {hoveredItem && (
        <div
          className="map-floating-tooltip"
          style={{
            position: "absolute",
            left: `${hoveredItem.x + 10}px`,
            top: `${hoveredItem.y + 10}px`,
            backgroundColor: "var(--bg-dark)",
            color: "#ffffff",
            padding: "8px 12px",
            borderRadius: "4px",
            fontSize: "11px",
            boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
            zIndex: 100,
            pointerEvents: "none",
            lineHeight: "1.3"
          }}
        >
          {hoveredItem.type === "route" ? (
            <>
              <div style={{ fontWeight: "800", borderBottom: "1px solid rgba(255,255,255,0.2)", paddingBottom: "3px", marginBottom: "3px" }}>
                📍 {hoveredItem.data.origin} → {hoveredItem.data.destination}
              </div>
              <div>Active Shipments: <strong>{hoveredItem.data.count}</strong></div>
              {hoveredItem.data.delayed > 0 && <div style={{ color: "#ffb2b2" }}>🚨 SLA Delays: {hoveredItem.data.delayed}</div>}
              {hoveredItem.data.customsHold > 0 && <div style={{ color: "#ffd8b2" }}>⛓️ Customs Holds: {hoveredItem.data.customsHold}</div>}
            </>
          ) : (
            <>
              <div style={{ fontWeight: "800", borderBottom: "1px solid rgba(255,255,255,0.2)", paddingBottom: "3px", marginBottom: "3px" }}>
                🏢 {hoveredItem.data.name} ({hoveredItem.data.isOrigin ? "Origin" : "Destination"})
              </div>
              <div>Active Shipments: <strong>{hoveredItem.data.activeCount}</strong></div>
              {hoveredItem.data.delayed > 0 && <div style={{ color: "#ffb2b2" }}>🚨 Delayed: {hoveredItem.data.delayed}</div>}
              {hoveredItem.data.customsHold > 0 && <div style={{ color: "#ffd8b2" }}>⛓️ Customs Hold: {hoveredItem.data.customsHold}</div>}
              <div style={{ fontSize: "9px", color: "var(--orange-hover)", marginTop: "4px", fontWeight: "700" }}>
                👉 Click to filter report
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
