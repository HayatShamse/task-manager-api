import HttpError from "../errors.js";

function requireKey(req, res, next) {
  const apiKey = req.headers["x-api-key"];

  if (apiKey !== process.env.API_KEY) {
    return next(
      new HttpError(401, "Unauthorized")
    );
  }

  next();
}

export default requireKey;