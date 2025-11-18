import { goodResponse, failedResponse } from "../../helper/response.js";
import service from "./service.js";

const login = async (req, res) => {
  try {
    const result = await service.login(req.body);
    return res.json(goodResponse({ result }, result.message));
  } catch (error) {
    const message = error.message || "LOGIN_ERROR";
    const statusCode = error.statusCode || 400;
    const errorName = error.code;
    console.error("Login error:", error);
    return res.json(failedResponse(message, statusCode, errorName));
  }
};

export default {
  login,
};
