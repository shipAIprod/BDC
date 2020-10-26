import express from 'express';
import * as appsumo from '../../controllers/appsumo';

const router = express.Router();

router.get('/all', appsumo.getRedeemedCodes);
router.get('/plan', appsumo.getPlan);
router.post('/', [
  appsumo.redeemCode,
  appsumo.applyAppSumoPlan,
  (req, res) => res.sendStatus(200)
]);

module.exports = router;
