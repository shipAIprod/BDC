import express from 'express';

import * as controller from './play.controller';

const router = express.Router();

// Test endpoint; remove
router.get('/t/:templateName', (req, res) => {
  res.render(req.params.templateName, {
    templateName: req.params.templateName,
    basePath: process.env.API_ROOT,
    viewType: 'dynamic',
    embedClass: typeof req.query.e !== 'undefined' ? 'embed' : '',
    pollInfo: JSON.stringify(null),
    activePollLink: '',
    voteLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveWebVote`
  });
});

router.get('/:firstParam/:secondParam?', controller.checkInputParams, controller.loadPlayView);
router.get('/:accountName/preview', controller.getTemplatePreviewView);

module.exports = router;
