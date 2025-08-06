/**
 * Converts a date string from YYYY-MM-DD format to DD/MM/YYYY format
 * @param {string} dateString - Date string in YYYY-MM-DD format (e.g., "2025-06-11")
 * @returns {string} Formatted date string in DD/MM/YYYY format (e.g., "11/06/2025")
 */
export const formatDate = (dateString) => {
  try {
    // Split the date string into year, month, and day
    const [year, month, day] = dateString.split('-');
    
    // Return the formatted date string
    return `${day}/${month}/${year}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return dateString; // Return original string if there's an error
  }
};

/**
 * Converts a datetime string from YYYY-MM-DD HH:mm:ss format to DD/MM/YYYY HH:MM AM/PM format
 * @param {string} dateTimeString - Datetime string in YYYY-MM-DD HH:mm:ss format (e.g., "2025-06-11 13:44:19")
 * @returns {string} Formatted datetime string in DD/MM/YYYY HH:MM AM/PM format (e.g., "11/06/2025 01:44 PM")
 */
export const formatDateTime = (dateTimeString) => {
  try {
    // Split the datetime string into date and time components
    const [datePart, timePart] = dateTimeString.split(' ');
    const [year, month, day] = datePart.split('-');
    const [hours, minutes] = timePart.split(':');

    // Convert hours to 12-hour format and determine AM/PM
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12; // Convert 0 to 12 for 12 AM

    // Format the time with leading zeros for minutes
    const formattedMinutes = minutes.padStart(2, '0');
    
    // Return the formatted datetime string
    return `${day}/${month}/${year}\n${hour12}:${formattedMinutes} ${ampm}`;
  } catch (error) {
    console.error('Error formatting datetime:', error);
    return dateTimeString; // Return original string if there's an error
  }
}; 