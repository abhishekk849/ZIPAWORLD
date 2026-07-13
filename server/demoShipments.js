const customers = [
  "Apex Exports",
  "Blue Harbor Foods",
  "Northstar Retail",
  "Orbit Pharma",
  "Trident Machines",
  "Metro Textiles",
  "Crescent Auto",
  "Summit Electronics",
  "GreenLeaf Organics",
  "Prime Steel Works",
  "Nova Lifestyle",
  "Eastern Spices Co.",
  "Velocity Sports",
  "Urban Furnishings",
  "Medix Supplies"
];

const routes = [
  ["Delhi", "Dubai", "Air"],
  ["Mumbai", "Singapore", "Ocean"],
  ["Bengaluru", "London", "Air"],
  ["Hyderabad", "Frankfurt", "Air"],
  ["Chennai", "Colombo", "Road"],
  ["Pune", "Doha", "Air"],
  ["Kolkata", "Bangkok", "Ocean"],
  ["Jaipur", "Riyadh", "Road"],
  ["Delhi", "Toronto", "Air"],
  ["Ahmedabad", "Muscat", "Ocean"],
  ["Goa", "Sydney", "Air"],
  ["Surat", "Kuwait City", "Road"],
  ["Noida", "Amsterdam", "Air"],
  ["Ludhiana", "Jeddah", "Ocean"],
  ["Indore", "Nairobi", "Air"],
  ["Nagpur", "Hong Kong", "Ocean"],
  ["Kochi", "Jakarta", "Ocean"],
  ["Gurugram", "Paris", "Air"]
];

const statusCycle = [
  "Booked",
  "Picked Up",
  "In Transit",
  "Customs Clearance",
  "Delivered",
  "Delayed",
  "In Transit",
  "Delivered"
];

const dateFromOffset = (baseDate, offsetDays) => {
  const date = new Date(`${baseDate}T00:00:00`);
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split("T")[0];
};

export const buildDemoShipments = (count = 72, baseDate = "2026-06-16") => {
  return Array.from({ length: count }, (_, index) => {
    const shipmentNumber = 10245 + index;
    const [origin, destination, mode] = routes[index % routes.length];
    const status = statusCycle[index % statusCycle.length];
    const bookingDate = dateFromOffset(baseDate, -((index % 18) + 1));
    const eta = dateFromOffset(bookingDate, 4 + (index % 7));
    const isDelivered = status === "Delivered";
    const isDelayed = status === "Delayed" || index % 13 === 0;
    const customsHold = status === "Customs Clearance" || index % 11 === 0 ? 1 : 0;
    const delayDays = isDelayed || customsHold ? (index % 5) + 1 : 0;

    return {
      shipmentId: `ZPW-${shipmentNumber}`,
      customer: customers[index % customers.length],
      origin,
      destination,
      status,
      bookingDate,
      eta,
      deliveredDate: isDelivered ? dateFromOffset(eta, index % 2) : null,
      delayDays,
      mode,
      customsHold
    };
  });
};
