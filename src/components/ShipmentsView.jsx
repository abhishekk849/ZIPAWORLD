import React from "react";
import { VisualPanel } from "./VisualPanel.jsx";
import { formatDate } from "../utils/formatDate.js";

export function StatusPill({ shipment }) {
  let statusClass = "booked";
  if (shipment.status === "Picked Up") statusClass = "picked-up";
  if (shipment.status === "In Transit") statusClass = "in-transit";
  if (shipment.status === "Customs Clearance") statusClass = "customs";
  if (shipment.status === "Delivered") statusClass = "delivered";
  if (shipment.status === "Delayed") statusClass = "delayed";

  return <span className={`badge-status ${statusClass}`}>{shipment.status}</span>;
}

export function ShipmentsView({
  shipments,
  user,
  onEditShipment,
  onExport,
  focusedVisual,
  setFocusedVisual
}) {
  const canEdit = user.role === "Administrator" || user.role === "Operations";

  return (
    <div className="ledger-view-wrapper">
      <VisualPanel
        visualId="visual-ledger"
        title="Shipment Ledger Grid"
        eyebrow="Transactions Visual"
        onExport={onExport}
        focusedVisual={focusedVisual}
        setFocusedVisual={setFocusedVisual}
      >
        <div className="ledger-table-controls" style={{ marginBottom: "12px" }}>
          <span className="ledger-records-count">{shipments.length} matching rows</span>
          <span style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: "600" }}>
            Sorted by Booking Date
          </span>
        </div>
        <div className="ledger-table-container">
          <table className="ledger-data-table">
            <thead>
              <tr>
                <th>Shipment ID</th>
                <th>Customer</th>
                <th>Origin</th>
                <th>Destination</th>
                <th>Mode</th>
                <th>Booking Date</th>
                <th>ETA</th>
                <th>Delivered Date</th>
                <th>Status</th>
                <th>Alert Status</th>
                {canEdit && <th style={{ textAlign: "center" }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {shipments.length ? (
                shipments.map((shipment) => (
                  <tr key={shipment.shipmentId}>
                    <td>
                      <span className="ledger-shipment-id">{shipment.shipmentId}</span>
                    </td>
                    <td style={{ fontWeight: "700" }}>{shipment.customer}</td>
                    <td>{shipment.origin}</td>
                    <td>{shipment.destination}</td>
                    <td>{shipment.mode}</td>
                    <td>{formatDate(shipment.bookingDate)}</td>
                    <td>{formatDate(shipment.eta)}</td>
                    <td>{formatDate(shipment.deliveredDate)}</td>
                    <td>
                      <StatusPill shipment={shipment} />
                    </td>
                    <td>
                      {shipment.customsHold ? (
                        <span className="exception-badge-right hold-badge">⛓️ Customs Hold</span>
                      ) : shipment.delayDays > 0 ? (
                        <span className="exception-badge-right delay-badge">
                          🚨 Delayed ({shipment.delayDays}d)
                        </span>
                      ) : (
                        <span
                          style={{
                            color: "var(--color-delivered)",
                            fontWeight: "700",
                            fontSize: "11px"
                          }}
                        >
                          ✓ Clear
                        </span>
                      )}
                    </td>
                    {canEdit && (
                      <td style={{ textAlign: "center" }}>
                        <button
                          className="ribbon-btn"
                          style={{ padding: "4px 10px", fontSize: "11px", minHeight: "auto" }}
                          onClick={() => onEditShipment(shipment)}
                        >
                          ⚙️ Edit
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={canEdit ? 11 : 10}
                    style={{ textAlign: "center", color: "var(--text-muted)", padding: "30px" }}
                  >
                    No shipments match the selected slicers.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </VisualPanel>
    </div>
  );
}
