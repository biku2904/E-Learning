const express = require('express');
const router = express.Router();

function checkSession(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }

  return res.redirect('/');
}

router.get('/', checkSession, (req, res) => {
  res.render('home', {
    user: req.session.user
  });
});

module.exports = router;