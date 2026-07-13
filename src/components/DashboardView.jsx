import { useMemo } from "react";
import { KpiCard } from "./KpiCard.jsx";
import { VisualPanel } from "./VisualPanel.jsx";
import { ShipmentMap } from "./ShipmentMap.jsx";
import {
  StatusChart,
  ModeDonutChart,
  TrendChart,
  CustomerStatsList,
  ExceptionsListVisual
} from "./Charts.jsx";

export function DashboardView({
  dashboardData,
  shipments,
  onExport,
  focusedVisual,
  setFocusedVisual,
  onFilterChange
}) {
  const { metrics, statusMix, trend } = dashboardData;

  const exceptionsList = useMemo(() => {
    return shipments.filter((s) => s.delayDays > 0 || s.customsHold);
  }, [shipments]);

  const modeShareStats = useMemo(() => {
    const counts = { Air: 0, Ocean: 0, Road: 0 };
    shipments.forEach((s) => {
      if (s.mode in counts) {
        counts[s.mode]++;
      }
    });
    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    return {
      total,
      counts,
      percentages: {
        Air: Math.round((counts.Air / total) * 100),
        Ocean: Math.round((counts.Ocean / total) * 100),
        Road: Math.round((counts.Road / total) * 100)
      }
    };
  }, [shipments]);

  const topTradeLanes = useMemo(() => {
    const lanes = {};
    shipments.forEach((s) => {
      const key = `${s.origin} → ${s.destination}`;
      lanes[key] = (lanes[key] || 0) + 1;
    });
    return Object.entries(lanes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [shipments]);

  const customerVolumeStats = useMemo(() => {
    const custMap = {};
    shipments.forEach((s) => {
      if (!custMap[s.customer]) {
        custMap[s.customer] = { name: s.customer, total: 0, delayed: 0 };
      }
      custMap[s.customer].total++;
      if (s.delayDays > 0 || s.customsHold) {
        custMap[s.customer].delayed++;
      }
    });
    return Object.values(custMap)
      .sort((a, b) => b.total - a.total)
      .slice(0, 4);
  }, [shipments]);

  const activeAlertsCount = metrics.delayed + metrics.customsHold;

  return (
    <>
      {/* Overview Canvas Banner */}
      <section className="report-canvas-summary-band">
        <div className="canvas-summary-text">
          <h2>Daily Shipment Operations Overview</h2>
          <p>
            Monitor logistics performance, transit volume, exception incidents, and delivery status
            across active lanes.
          </p>
        </div>
        <div className="canvas-summary-badge">
          <strong>{activeAlertsCount}</strong>
          <span>Priority Incidents</span>
        </div>
      </section>

      {/* KPI Cards Visual */}
      <section className="kpi-cards-grid" aria-label="Shipment KPIs">
        <KpiCard
          label="Total Cargo Records"
          value={metrics.total}
          helper="Total shipments in scope"
          type="total"
        />
        <KpiCard
          label="Delivered Today"
          value={metrics.deliveredToday}
          helper="Successfully completed"
          type="delivered"
        />
        <KpiCard
          label="In Transit Cargo"
          value={metrics.inTransit}
          helper="Moving across routes"
          type="transit"
        />
        <KpiCard
          label="SLA Delays"
          value={metrics.delayed}
          helper="Delayed schedule"
          type="delayed"
          alertActive={true}
        />
        <KpiCard
          label="Customs Clearance"
          value={metrics.customsHold}
          helper="On customs hold"
          type="customs"
          alertActive={true}
        />
      </section>

      {/* Visuals Containers Grid */}
      <div className="visuals-container-grid">
        {/* Visual: Live Shipment Route Monitor */}
        <div style={{ gridColumn: "span 12" }}>
          <VisualPanel
            visualId="visual-map"
            title="Live Cargo Route Monitor"
            eyebrow="Geographic Tracker"
            onExport={onExport}
            focusedVisual={focusedVisual}
            setFocusedVisual={setFocusedVisual}
          >
            <ShipmentMap shipments={shipments} onFilterCity={(city) => onFilterChange("search", city)} />
          </VisualPanel>
        </div>

        {/* Left Column: Shipment Status Mix & Operations Volume Trend */}
        <div style={{ gridColumn: "span 7", display: "flex", flexDirection: "column", gap: "16px" }}>
          <VisualPanel
            visualId="visual-1"
            title="Shipment Status Mix"
            eyebrow=" "
            onExport={onExport}
            focusedVisual={focusedVisual}
            setFocusedVisual={setFocusedVisual}
          >
            <StatusChart statusMix={statusMix} />
          </VisualPanel>

          <VisualPanel
            visualId="visual-2"
            title="7-Day Operations Volume Trend"
            eyebrow=" "
            onExport={onExport}
            focusedVisual={focusedVisual}
            setFocusedVisual={setFocusedVisual}
          >
            <TrendChart trendData={trend} />
          </VisualPanel>
        </div>

        {/* Right Column: Transit Mode Breakdown & Busiest Customer Accounts */}
        <div style={{ gridColumn: "span 5", display: "flex", flexDirection: "column", gap: "16px" }}>
          <VisualPanel
            visualId="visual-4"
            title="Transit Mode Breakdown"
            eyebrow=" "
            onExport={onExport}
            focusedVisual={focusedVisual}
            setFocusedVisual={setFocusedVisual}
          >
            <ModeDonutChart stats={modeShareStats} tradeLanes={topTradeLanes} />
          </VisualPanel>

          <VisualPanel
            visualId="visual-5"
            title="Busiest Customer Accounts"
            eyebrow=""
            onExport={onExport}
            focusedVisual={focusedVisual}
            setFocusedVisual={setFocusedVisual}
          >
            <CustomerStatsList stats={customerVolumeStats} totalCount={shipments.length} />
          </VisualPanel>
        </div>

        {/* Visual 3: Exceptions Monitor */}
        <div style={{ gridColumn: "span 12" }}>
          <VisualPanel
            visualId="visual-3"
            title="Operations Exception Tracker"
            eyebrow=""
            onExport={onExport}
            focusedVisual={focusedVisual}
            setFocusedVisual={setFocusedVisual}
          >
            <ExceptionsListVisual exceptions={exceptionsList} />
          </VisualPanel>
        </div>
      </div>
    </>
  );
}
