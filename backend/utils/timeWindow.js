// Check if current time is within IST business hours (10 AM - 11 AM)
function isWithinPaymentWindow() {
  const now = new Date();
  // Convert to IST (UTC+5:30)
  const istTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const hour = istTime.getHours();

  return hour === 10; // Only between 10:00 AM and 10:59 AM
}

// Check if current time is within mobile login window (10 AM - 1 PM IST)
function isWithinMobileLoginWindow() {
  const now = new Date();
  const istTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const hour = istTime.getHours();

  return hour >= 10 && hour < 13; // 10:00 AM - 12:59 PM
}

// Get remaining time until next payment window (in minutes)
function getMinutesUntilNextPaymentWindow() {
  const now = new Date();
  const istTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const hour = istTime.getHours();
  const minutes = istTime.getMinutes();
  const seconds = istTime.getSeconds();

  let nextWindowHour = 10; // Next 10 AM
  if (hour >= 10) {
    // If it's already past 10 AM today, next window is tomorrow 10 AM
    nextWindowHour = 10 + 24;
  }

  const secondsUntilNextWindow = (nextWindowHour - hour) * 3600 - minutes * 60 - seconds;
  return Math.floor(secondsUntilNextWindow / 60);
}

module.exports = {
  isWithinPaymentWindow,
  isWithinMobileLoginWindow,
  getMinutesUntilNextPaymentWindow,
};
