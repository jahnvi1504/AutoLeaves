// utils/helpers.js
function calculateDays(startDate, endDate) {
    // A simple calculation that counts calendar days (inclusive of both start and end)
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Calculate time difference in milliseconds
    const timeDiff = end.getTime() - start.getTime();

    // Calculate days difference
    // +1 because leave is usually inclusive of the last day
    const days = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; 

    // NOTE: For a production app, you would need a more complex function 
    // that excludes weekends and public holidays.
    return days;
}

module.exports = { calculateDays };