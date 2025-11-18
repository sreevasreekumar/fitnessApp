import BadRequest from "../helper/exception/badRequest.js";
import Unauthorized from "../helper/exception/unauthorized.js";

export default function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 400;
  let name = err.name || "InternalServerError";
  let message = err.message || "Something went wrong.";

  if (err instanceof BadRequest || err instanceof Unauthorized) {
    return res.status(statusCode).json({
      success: false,
      statusCode,
      error: name,
      message,
    });
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    error: name,
    message,
  });
};

