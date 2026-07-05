const UAParser = require("ua-parser-js");

// Parse user agent to get device information
function parseUserAgent(userAgent) {
  const parser = new UAParser(userAgent);
  const result = parser.getResult();

  return {
    browser: result.browser.name || "Unknown",
    os: `${result.os.name || "Unknown"} ${result.os.version || ""}`.trim(),
    deviceType: getDeviceType(result.device),
  };
}

// Determine device type from device info
function getDeviceType(device) {
  if (device.type === "mobile") {
    return "mobile";
  }
  if (device.type === "tablet") {
    return "mobile"; // Treat tablets as mobile for this use case
  }
  return "desktop";
}

// Get geolocation info from IP (you can use ip-geolocation API)
// For simplicity, storing the IP and basic location info
function extractLocationInfo(ip) {
  // This would require an external IP geolocation service
  // For now, returning a basic structure
  return {
    country: "Unknown",
    city: "Unknown",
    latitude: null,
    longitude: null,
    ip: ip,
  };
}

module.exports = { parseUserAgent, getDeviceType, extractLocationInfo };
