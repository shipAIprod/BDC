import express from 'express';
import * as controller from '../../controllers/play';
import * as endpointSettings from '../../controllers/endpoint/settings';

import ExtClientMesaging from 'socket.io-emitter';

const router = express.Router();

const clients = ExtClientMesaging({
  host: process.env.CACHE_URL,
  port: process.env.CACHE_PORT
});

router.get('/:firstParam/:secondParam?/:thirdParam?', controller.checkInputParams, endpointSettings.get, controller.loadPlayView);
router.get('/user/vote/link/:authMethod', controller.getUserVoteLink);

module.exports = router;
