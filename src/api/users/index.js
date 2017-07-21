import express from 'express';
import * as controller from './users.controller';

const router = express.Router();

router.get('/', controller.index);
router.get('/isAccountDataComplete', controller.isAccountDataComplete);
router.get('/isFreeAccount', controller.isFreeAccount);
router.get('/me', controller.me);
router.get('/templates', controller.getUserTemplates);
router.get('/backgrounds', controller.getUserWidgetBackgrounds);
router.post('/', controller.create);

module.exports = router;
