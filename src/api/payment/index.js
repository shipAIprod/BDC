import controller from "../../controllers/payment/intent";
import express from "express";
const router = express.Router();

router.post('/create-setup-intent', controller.createSetupIntent);

module.exports = router;
