import HttpError from "../errors.js";

function validate(check) {
  return (req, res, next) => {
    const errors = check(req);

    if (errors.length > 0) {
      return next(
        new HttpError(400, "Validation failed", errors)
      );
    }

    next();
  };
}

export default validate;