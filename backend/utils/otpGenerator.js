// Generate a 6-digit OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Verify if OTP matches
function verifyOTP(storedOTP, providedOTP) {
  return storedOTP === providedOTP;
}

// Check if OTP has expired
function isOTPExpired(expiresAt) {
  return new Date() > new Date(expiresAt);
}

module.exports = { generateOTP, verifyOTP, isOTPExpired };
