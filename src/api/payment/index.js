import express from "express";
const router = express.Router();

import controller from "../../controllers/payment/intent";

router.post('/create-setup-intent', async (req, res) => res.send(await controller.createSetupIntent()));

module.exports = router;
