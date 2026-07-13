// Format date in Indian style (DD-MMM-YYYY)
export const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(`${dateString}T00:00:00`);
  if (isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(date);
};

// Generate daily report summary in text format
export const generateDailyTextReport = (shipments, metrics, date) => {
  const delayedRecords = shipments.filter((s) => s.delayDays > 0);
  const customsRecords = shipments.filter((s) => s.customsHold);

  return [
    "==================================================",
    "          ZIPAWORLD DAILY SHIPMENT REPORT          ",
    "==================================================",
    `Date: ${formatDate(date)}`,
    `Generated At: ${new Date().toLocaleString("en-IN")}`,
    "",
    "---------------- SUMMARY METRICS ----------------",
    `Total Filtered Shipments : ${metrics.total}`,
    `Delivered Today          : ${metrics.deliveredToday}`,
    `In Transit               : ${metrics.inTransit}`,
    `Delayed                  : ${metrics.delayed}`,
    `Customs Hold             : ${metrics.customsHold}`,
    "",
    "-------------- PRIORITY FOLLOW-UPS --------------",
    ...(delayedRecords.length
      ? delayedRecords.map(
          (s) =>
            `- [${s.shipmentId}] ${s.customer} (${s.mode}): ${s.delayDays} day delay. Route: ${s.origin} -> ${s.destination}. Status: ${s.status}`
        )
      : ["- No delayed shipments"]),
    "",
    "-------------- CUSTOMS HOLD SHIPS --------------",
    ...(customsRecords.length
      ? customsRecords.map(
          (s) =>
            `- [${s.shipmentId}] ${s.customer} (${s.mode}): ETA ${formatDate(s.eta)}. Route: ${s.origin} -> ${s.destination}`
        )
      : ["- No shipments on customs hold"]),
    "=================================================="
  ].join("\n");
};

// Generate Excel-compatible CSV string
export const generateShipmentsCsv = (shipments) => {
  const headers = [
    "Shipment ID",
    "Customer",
    "Origin",
    "Destination",
    "Status",
    "Booking Date",
    "ETA",
    "Delivered Date",
    "Delay Days",
    "Mode",
    "Customs Hold"
  ];

  const rows = shipments.map((s) => [
    s.shipmentId,
    `"${(s.customer || "").replace(/"/g, '""')}"`,
    `"${(s.origin || "").replace(/"/g, '""')}"`,
    `"${(s.destination || "").replace(/"/g, '""')}"`,
    s.status,
    s.bookingDate,
    s.eta,
    s.deliveredDate || "",
    s.delayDays,
    s.mode,
    s.customsHold ? "Yes" : "No"
  ]);

  // Return UTF-8 BOM to make Excel open it correctly in double-byte characters
  return "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
};
