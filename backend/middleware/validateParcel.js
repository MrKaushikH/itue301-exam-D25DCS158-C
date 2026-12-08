/**
 * Validates parcel booking payload before database queries.
 */
function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body || {};

  if (!originHubId || typeof originHubId !== "string" || !originHubId.trim()) {
    return res.status(400).json({
      success: false,
      message: "Origin hub is required.",
    });
  }

  if (typeof destinationCity !== "string" || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: "Destination city must be a non-empty string.",
    });
  }

  const parsedWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === "" ||
    Number.isNaN(parsedWeight) ||
    !Number.isFinite(parsedWeight) ||
    parsedWeight < 0.1 ||
    parsedWeight > 30
  ) {
    return res.status(400).json({
      success: false,
      message: "Weight must be a number between 0.1 and 30 kg.",
    });
  }

  if (serviceType !== "standard" && serviceType !== "express") {
    return res.status(400).json({
      success: false,
      message: "Service type must be either 'standard' or 'express'.",
    });
  }

  return next();
}

module.exports = validateParcel;
