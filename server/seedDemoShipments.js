import { buildDemoShipments } from "./demoShipments.js";
import { getRow, runQuery } from "./db.js";

const seedDemoShipments = async () => {
  const demoShipments = buildDemoShipments();

  for (const shipment of demoShipments) {
    await runQuery(
      `INSERT OR REPLACE INTO shipments
       (shipmentId, customer, origin, destination, status, bookingDate, eta, deliveredDate, delayDays, mode, customsHold)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        shipment.shipmentId,
        shipment.customer,
        shipment.origin,
        shipment.destination,
        shipment.status,
        shipment.bookingDate,
        shipment.eta,
        shipment.deliveredDate,
        shipment.delayDays,
        shipment.mode,
        shipment.customsHold ? 1 : 0
      ]
    );
  }

  const count = await getRow("SELECT count(*) as count FROM shipments");
  console.log(`Demo shipment seed complete. Total shipments in database: ${count.count}`);
};

seedDemoShipments()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Demo shipment seed failed:", error);
    process.exit(1);
  });
