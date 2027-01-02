/** Where same-day delivery goes. */
export const areas = [
  "Lekki",
  "Victoria Island",
  "Ikoyi",
  "Surulere",
  "Yaba",
  "Ikeja",
];
export const areaList = `${areas.slice(0, -1).join(", ")} and ${areas.at(-1)}`;
export const orderBefore = "7:00 PM";
export const pickupHours = "8:30 AM to 8:30 PM";
