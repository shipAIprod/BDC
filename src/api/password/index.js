import express from 'express';
import forgotPassword from './forgot';
import resetPassword from './reset';

const router = express.Router();

router.post('/forgot', forgotPassword());
router.put('/reset', resetPassword());

module.exports = router;
