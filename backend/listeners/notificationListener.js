const parcelEvents = require("../events/parcelEvents");

let isRegistered = false;

/**
 * Registers the asynchronous notification listener once at server startup.
 */
function registerNotificationListener() {
  if (isRegistered) {
    return;
  }
  isRegistered = true;

  parcelEvents.on("parcel-booked", async (payload) => {
    try {
      const { trackingId, destinationCity, customerEmail } = payload || {};
      const startTime = new Date().toISOString();
      console.log(
        `[NOTIFY] start [${startTime}] Sending SMS notification to ${customerEmail} for parcel ${trackingId} -> ${destinationCity}`
      );

      // Simulate asynchronous SMS gateway delay (2 seconds)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const doneTime = new Date().toISOString();
      console.log(
        `[NOTIFY] done [${doneTime}] SMS notification sent for parcel ${trackingId}`
      );
    } catch (err) {
      console.error("[NOTIFY] error", err.message);
    }
  });
}

module.exports = registerNotificationListener;
