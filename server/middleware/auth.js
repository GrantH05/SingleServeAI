const jwt = require("jsonwebtoken");

function requireAuth(roles = []) {
  const allowed = Array.isArray(roles) ? roles : [roles];
  return (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: "missing token" });
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (allowed.length && !allowed.includes(payload.role)) {
        return res.status(403).json({ error: "forbidden" });
      }
      req.user = payload;
      next();
    } catch {
      return res.status(401).json({ error: "invalid token" });
    }
  };
}

module.exports = { requireAuth };
