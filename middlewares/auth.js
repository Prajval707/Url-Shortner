const { getUser } = require("../services/auth");

function checkforAuthentication(req, res, next) {
  const token =
    req.cookies?.token || req.get("authorization")?.split(" ")[1];

  // default
  req.user = null;
  res.locals.user = null; // 🔥 IMPORTANT

  if (!token) {
    return next();
  }

  const user = getUser(token);

  if (!user) {
    return next();
  }

  req.user = user;
  res.locals.user = user; // 🔥 IMPORTANT

  return next();
}

function restrictTo(roles = []) {
  return function (req, res, next) {
    if (!req.user) {
      return res.redirect("/login");
    }

    if (!req.user.role) {
      return res.status(403).send("Unauthorized: role not assigned");
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).send("Unauthorized");
    }

    return next();
  };
}

module.exports = { checkforAuthentication, restrictTo };
