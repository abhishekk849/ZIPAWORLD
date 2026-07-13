import React from "react";

export function ShipmentModal({ shipment, onChange, onClose, onSave }) {
  const isEdit = !!shipment.shipmentId;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <header className="modal-header">
          <h3>{isEdit ? `Edit Shipment: ${shipment.shipmentId}` : "Create New Shipment"}</h3>
          <button className="modal-close-btn" onClick={onClose}>
            ✕
          </button>
        </header>
        <form onSubmit={onSave} className="modal-form">
          <label>
            Shipment ID
            <input
              type="text"
              required
              disabled={isEdit}
              placeholder="e.g. ZPW-10257"
              value={shipment.shipmentId}
              onChange={(e) => onChange("shipmentId", e.target.value.toUpperCase())}
            />
          </label>
          <label>
            Customer Account
            <input
              type="text"
              required
              placeholder="e.g. Apex Exports"
              value={shipment.customer}
              onChange={(e) => onChange("customer", e.target.value)}
            />
          </label>
          <label>
            Origin Port
            <input
              type="text"
              required
              placeholder="e.g. Delhi"
              value={shipment.origin}
              onChange={(e) => onChange("origin", e.target.value)}
            />
          </label>
          <label>
            Destination Port
            <input
              type="text"
              required
              placeholder="e.g. London"
              value={shipment.destination}
              onChange={(e) => onChange("destination", e.target.value)}
            />
          </label>
          <label>
            Transport Mode
            <select value={shipment.mode} onChange={(e) => onChange("mode", e.target.value)}>
              <option value="Air">Air</option>
              <option value="Ocean">Ocean</option>
              <option value="Road">Road</option>
            </select>
          </label>
          <label>
            Shipment Status
            <select value={shipment.status} onChange={(e) => onChange("status", e.target.value)}>
              <option value="Booked">Booked</option>
              <option value="Picked Up">Picked Up</option>
              <option value="In Transit">In Transit</option>
              <option value="Customs Clearance">Customs Clearance</option>
              <option value="Delivered">Delivered</option>
              <option value="Delayed">Delayed</option>
            </select>
          </label>
          <label>
            Booking Date
            <input
              type="date"
              required
              value={shipment.bookingDate}
              onChange={(e) => onChange("bookingDate", e.target.value)}
            />
          </label>
          <label>
            Estimated Delivery (ETA)
            <input
              type="date"
              required
              value={shipment.eta}
              onChange={(e) => onChange("eta", e.target.value)}
            />
          </label>
          <label>
            Actual Delivered Date
            <input
              type="date"
              value={shipment.deliveredDate || ""}
              onChange={(e) => onChange("deliveredDate", e.target.value)}
            />
          </label>
          <label>
            Delay (Days)
            <input
              type="number"
              min="0"
              value={shipment.delayDays}
              onChange={(e) => onChange("delayDays", parseInt(e.target.value) || 0)}
            />
          </label>
          <div className="span-full" style={{ marginTop: "6px" }}>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={!!shipment.customsHold}
                onChange={(e) => onChange("customsHold", e.target.checked ? 1 : 0)}
              />
              Active Customs Clearance Hold
            </label>
          </div>
          <div className="span-full modal-footer">
            <button type="button" className="ribbon-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="ribbon-btn ribbon-btn-primary">
              {isEdit ? "Update Record" : "Create Record"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
