import express from 'express';
var request = require('request');

import * as controller from './admin.controller';

const router = express.Router();

router.get('/search', controller.getSearchPage);
router.get('/user/:email', controller.getUserByEmail);
// router.get('/controls', controller.getControlsPage);

module.exports = router;
