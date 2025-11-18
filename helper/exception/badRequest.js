export default class BadRequest extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'BadRequest';
    this.code = code;
    this.statusCode = 400;
    Error.captureStackTrace(this, this.constructor);
  }
}
 

