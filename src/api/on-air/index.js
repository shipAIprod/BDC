import express from 'express';
import * as controller from '../../controllers/on-air';

const router = express.Router();

router.get('/', controller.checkInputParams, controller.loadOnAirTemplate);

module.exports = router;
