import express from 'express';
import PlanController from '../../controllers/plan/index';

const router = express.Router();

router.get('/all', async (req, res) => {
  const {
    length,
    location,
    userStatus,
    isRecurring
  } = req.query;
  if(!length ||
     !location ||
     !userStatus ||
     isNaN(+isRecurring)) {
    return res.json([]);
  }
  res.json(await PlanController.getPlansByCharacteristics({
    length,
    location,
    userStatus,
    isRecurring: +isRecurring
  }));
});

module.exports = router;
