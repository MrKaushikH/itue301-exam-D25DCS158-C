/**
 * Calculates parcel shipping charge in INR, rounded to the nearest rupee.
 * Formula: (50 + 20 * weightKg) * (serviceType === "express" ? 1.5 : 1)
 */
function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * Number(weightKg);
  const multiplier = serviceType === "express" ? 1.5 : 1;
  return Math.round(base * multiplier);
}

module.exports = calculateCharge;
