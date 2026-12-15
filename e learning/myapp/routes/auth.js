
const express = require('express');
const router = express.Router();

const { getAuth } = require('firebase-admin/auth');
const adminApp = require('../firebase-admin');


var userHelpers = require('../helpers/user');

router.post('/session', async (req, res) => {
    try {

        const authorization = req.headers.authorization || '';
        const match = authorization.match(/^Bearer (.+)$/);

        if (!match) {
            return res.status(401).json({
                message: 'Authentication token required'
            });
        }

        // Verify Firebase token
        const decodedToken = await getAuth(adminApp)
            .verifyIdToken(match[1]);

        // Store user in MongoDB if new
        await userHelpers.addUser({
            uid: decodedToken.uid,
            name: decodedToken.name || 'Student',
            email: decodedToken.email || ''
        });

        // Create Express session
        req.session.regenerate((err) => {

            if (err) {
                return res.status(500).json({
                    message: 'Could not create session'
                });
            }

            req.session.user = {
                uid: decodedToken.uid,
                email: decodedToken.email || '',
                name: decodedToken.name || 'Student'
            };

            req.session.save((saveError) => {

                if (saveError) {
                    return res.status(500).json({
                        message: 'Could not save session'
                    });
                }

                res.json({
                    success: true,
                    message: 'Login successful'
                });

            });

        });

    } catch (error) {

        console.error('Session creation error:', error);

        res.status(401).json({
            success: false,
            message: 'Authentication failed'
        });

    }
});


// Destroy session on logout

router.post('/logout', (req, res) => {

  if (!req.session) {
    res.clearCookie('connect.sid', { path: '/' });
    return res.json({ success: true });
  }

  req.session.destroy((err) => {

    if (err) {
      console.error('Logout error:', err);

      return res.status(500).json({
        success: false,
        message: 'Logout failed'
      });
    }

    res.clearCookie('connect.sid', {
      path: '/',
      httpOnly: true,
      secure: false,
      sameSite: 'lax'
    });

    return res.json({
      success: true,
      message: 'Session destroyed successfully'
    });

  });
});



// ====================================================menu


module.exports = router;
