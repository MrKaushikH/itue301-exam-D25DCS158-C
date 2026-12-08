const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");
const Customer = require("../models/Customer");
const calculateCharge = require("../utils/calculateCharge");
const generateTrackingId = require("../utils/generateTrackingId");
const parcelEvents = require("../events/parcelEvents");

const STATUS_FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

/**
 * Finds a parcel either by trackingId (e.g. SP...) or MongoDB ObjectId.
 */
async function findParcelByParam(id) {
  if (typeof id === "string" && id.startsWith("SP")) {
    return Parcel.findOne({ trackingId: id });
  }
  return Parcel.findById(id);
}

/**
 * POST /api/v1/parcels
 * Books a new parcel for the authenticated customer.
 */
async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(400).json({
        success: false,
        message: "Selected origin hub does not exist.",
      });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: "Selected origin hub is currently not operational.",
      });
    }

    // Always calculate charge on the backend; ignore any client-supplied charge
    const parsedWeight = Number(weightKg);
    const charge = calculateCharge(parsedWeight, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: parsedWeight,
      serviceType,
      charge,
      status: "booked",
    });

    const customer = await Customer.findById(req.user.id).select("email").lean();

    // Emit event asynchronously without awaiting notification completion
    parcelEvents.emit("parcel-booked", {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer ? customer.email : "customer@swiftparcel.local",
    });

    return res.status(201).json({
      success: true,
      message: "Parcel booked successfully.",
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/v1/parcels/my
 * Lists authenticated customer's parcels sorted newest first.
 */
async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate("originHubId", "name city")
      .lean();

    return res.status(200).json({
      success: true,
      data: parcels,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/v1/parcels/:id/cancel
 * Cancels a booked parcel belonging to the authenticated customer.
 */
async function cancelParcel(req, res, next) {
  try {
    const parcel = await findParcelByParam(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found.",
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only cancel your own parcels.",
      });
    }

    if (parcel.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: `Parcel cannot be cancelled because its current status is '${parcel.status}'.`,
      });
    }

    parcel.status = "cancelled";
    await parcel.save();
    await parcel.populate("originHubId", "name city");

    return res.status(200).json({
      success: true,
      message: "Parcel cancelled successfully.",
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/v1/parcels/:id/status
 * Agent-only endpoint to advance parcel status one step at a time.
 */
async function updateParcelStatus(req, res, next) {
  try {
    const { status: requestedStatus } = req.body || {};

    if (!requestedStatus) {
      return res.status(400).json({
        success: false,
        message: "Target status is required.",
      });
    }

    const parcel = await findParcelByParam(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found.",
      });
    }

    if (parcel.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cannot update status of a cancelled parcel.",
      });
    }

    if (parcel.status === "delivered") {
      return res.status(400).json({
        success: false,
        message: "Parcel is already delivered and cannot transition further.",
      });
    }

    const currentIndex = STATUS_FLOW.indexOf(parcel.status);
    const requestedIndex = STATUS_FLOW.indexOf(requestedStatus);

    if (requestedIndex === -1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status '${requestedStatus}'. Allowed transition statuses: ${STATUS_FLOW.join(", ")}.`,
      });
    }

    if (requestedIndex !== currentIndex + 1) {
      const expectedNext = STATUS_FLOW[currentIndex + 1];
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${requestedStatus}'. Next allowed status is '${expectedNext}'.`,
      });
    }

    parcel.status = requestedStatus;
    await parcel.save();
    await parcel.populate("originHubId", "name city");

    return res.status(200).json({
      success: true,
      message: `Parcel status updated to '${requestedStatus}'.`,
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
