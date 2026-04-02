/**
 * Runs after `protect` so checkSubscription can read `res.locals.user` (monolith pattern).
 */
const syncAuthUserLocals = (req, res, next) => {
  if (req.user) {
    res.locals.user = req.user;
  }
  next();
};

module.exports = syncAuthUserLocals;
