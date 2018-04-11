import express from 'express';
import passport from 'passport';
import * as controller from './auth.controller';

const router = express.Router();

router.post('/', controller.login);
router.delete('/', controller.logout);
router.get('/fb', (req, res) => res.json({ m: 1 }));
router.get('/facebook', passport.authenticate('facebook', { scope: ['email', 'public_profile'], session: false }));
router.get(
    '/facebook/callback',
    passport.authenticate('facebook', { session: false }),
    controller.facebookCallback,
);

module.exports = router;
