import express from 'express';
import assetApi from '../assets';
import * as userApi from '../users';

const router = express.Router();

router.post('/',
  assetApi.readCSVContent,
  userApi.addInboundVoters
);
router.param('phoneNumber', userApi.attachVoter);
router.delete('/:phoneNumber',
  userApi.allowedToRemoveVoter,
  userApi.removeInboundVoter
)

module.exports = router;