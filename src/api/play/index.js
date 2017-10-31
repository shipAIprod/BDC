import express from 'express';
import * as controller from '../../controllers/play';
import * as endpointSettings from '../../controllers/endpoint/endpoint_setting';

const router = express.Router();

router.get('/:firstParam/:secondParam?', controller.checkInputParams, endpointSettings.getSetting, controller.loadPlayView);
router.get('/user/vote/link/:authMethod', controller.getUserVoteLink);

module.exports = router;
