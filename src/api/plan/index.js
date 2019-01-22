import express from 'express';
import PlanController from '../../controllers/plan/index';

const router = express.Router();

router.get('/all', async (req, res) => {
  const {
    length,
    location,
    userStatus,
    isRecurring,
    responses
  } = req.query;
  if(!location ||
     !userStatus) {
    return res.json([]);
  }
  res.json(await PlanController.getPlansByCharacteristics({
    length: length || null,
    location,
    userStatus,
    isRecurring: +isRecurring || null,
    responses: responses || null
  }));
});

module.exports = router;
