import express from 'express';
import * as controller from '../../controllers/play';
import * as endpointSettings from '../../controllers/endpoint/settings';
import model from '../../controllers/model/template';

const router = express.Router();

router.get('/chat', (req, res, next) => {
  res.render('chat');
});
router.get('/stay-tuned-template/:stayTunedTemplate', controller.renderStayTunedTemplate);
router.get('/event/:eventCode', controller.routeByEventCode);
router.get('/:firstParam/:secondParam?/:thirdParam?', controller.checkInputParams, endpointSettings.getByAccountName, controller.loadPlayView);
router.get('/user/vote/link/:authMethod', controller.getUserVoteLink);
router.get('/a/b/c/OjG8KYgjzpTZ3KAnsVaEiiarQKVk8w', (req, res) => {
  res.render('loadTester', model.get());
});

module.exports = router;
