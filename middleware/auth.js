import jwt from "jsonwebtoken";
import service from "../api/Auth/service.js";
import Unauthorized from "../helper/exception/unauthorized.js";

export async function verifyToken(req, audience) {
  let token = req.header("Authorization");
  console.log(token,"TOKEN");
  
  if (!token) {
    throw new Unauthorized("Access denied. No token provided.");
  }

  token = token.replace("Bearer ", "");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      audience: "loginAccess",
    });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new Unauthorized("JWT expired", 401);
    } else if (error.name === "JsonWebTokenError") {
      throw new Unauthorized("Invalid token", 401);
    } else {
      throw new Unauthorized("Token verification failed", 401);
    }
  }
  if (!decoded) {
    throw new Unauthorized("Invalid token.");
  }

  req.user = await service.findUserById(decoded.id);

  if (!req.user) {
    throw new Unauthorized("Invalid token.");
  }


  req.token = token;
}

async function auth(req, res, next) {
  await verifyToken(req, "access");
  return next();
}

export default auth;
