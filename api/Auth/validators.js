import Joi from "joi";

const emailRegex =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;


async function login(req, res, next) {
  const schema = Joi.object({
    email: Joi.string()
      .required()
      .lowercase()
      .regex(emailRegex)
      .message("Please Provide a Valid Email ID")
      .trim(),
    password: Joi.string().required(),
  }).options({ stripUnknown: true });
  ;
  req.body = await schema.validateAsync(req.body);
  return next();
}

export default {
  login,
};
