import express from 'express';
import * as controller from '../../controllers/play';
import * as endpointSettings from '../../controllers/endpoint/settings';

const router = express.Router();

router.get('/:firstParam/:secondParam?/:thirdParam?', controller.checkInputParams, endpointSettings.get, controller.loadPlayView);
router.get('/user/vote/link/:authMethod', controller.getUserVoteLink);

module.exports = router;
