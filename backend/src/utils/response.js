/**
 * Standardized API Response format
 */
const sendResponse = (res, statusCode, success, message, data = {}, meta = {}) => {
  return res.status(statusCode).json({
    success,
    message,
    data,
    meta,
  });
};

module.exports = sendResponse;
