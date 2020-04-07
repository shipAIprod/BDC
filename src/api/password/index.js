import express from 'express';
import forgotPassword from './forgot';
import { resetPassword, validateResetCode } from './reset';

const router = express.Router();

router.post('/forgot', forgotPassword());
router.put('/reset', resetPassword());
router.get('/validate-reset-code', validateResetCode());

module.exports = router;
