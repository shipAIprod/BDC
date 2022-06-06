import express from 'express';
import * as playApi from '../../api/play';
import * as endpointSettings from '../../controllers/endpoint/settings';
import * as templateLib from '../../lib/template';

const router = express.Router();

router.get('/chat', playApi.renderChat);
router.get(
  '/stay-tuned-template/:stayTunedTemplate',
  playApi.renderStayTunedTemplate
);
router.get('/event/:eventCode', playApi.routeByEventCode);
router.get(
  '/:firstParam/data',
  playApi.checkInputParams,
  endpointSettings.getByAccountName,
  playApi.prepViewModel,
  playApi.loadData
);
router.get(
  '/:firstParam/:secondParam?/:thirdParam?',
  playApi.checkInputParams,
  endpointSettings.getByAccountName,
  playApi.prepViewModel,
  playApi.loadPlayView
);
router.get('/user/vote/link/:authMethod', playApi.getUserVoteLink);
router.get('/a/b/c/OjG8KYgjzpTZ3KAnsVaEiiarQKVk8w', (req, res) => {
  res.render('loadTester', templateLib.getGeneralTemplateModel());
});

module.exports = router;
