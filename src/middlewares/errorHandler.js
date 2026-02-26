module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  return res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
};
