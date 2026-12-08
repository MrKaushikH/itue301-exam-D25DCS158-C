/**
 * Generates a unique tracking ID using SP + timestamp + 3 random digits.
 */
function generateTrackingId() {
  const timestamp = Date.now();
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${timestamp}${randomDigits}`;
}

module.exports = generateTrackingId;
