const jwt = require("jsonwebtoken");


function auth(req, res, next) {
  const { token } = req.cookies;
  try {
    if (!token) return res.redirect("/login");
    const user = jwt.verify(token, process.env.JWT_SECRET_KEY);
    if (user) {
      req.user = user;
      return next();
    } else {
      return res.redirect("/login");
    }
  } catch (error) {
    res.status(500).json({ message: error.message, error: error });
  }
}
module.exports = auth;
