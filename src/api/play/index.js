import express from 'express';
import * as controller from '../../controllers/play';
import * as endpointSettings from '../../controllers/endpoint/settings';
import model from '../../controllers/model/template';

import ExtClientMesaging from 'socket.io-emitter';

const router = express.Router();

const clients = ExtClientMesaging({
  host: process.env.CACHE_URL,
  port: process.env.CACHE_PORT
});

router.get('/event/:eventCode', controller.routeByEventCode);
router.get('/:firstParam/:secondParam?/:thirdParam?', controller.checkInputParams, endpointSettings.getByAccountName, controller.loadPlayView);
router.get('/user/vote/link/:authMethod', controller.getUserVoteLink);
router.get('/a/b/c/OjG8KYgjzpTZ3KAnsVaEiiarQKVk8w', (req, res) => {
  res.render('loadTester', model.get());
});

module.exports = router;
