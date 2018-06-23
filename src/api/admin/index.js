import express from 'express';

import * as searchAndEdit from './userAccount.js';

const router = express.Router();

router.get('/search', searchAndEdit.getSearchPage);
router.use(searchAndEdit.isAdmin);
router.get('/user', searchAndEdit.getUserByEmail);
router.get('/user/endpoint/voters', searchAndEdit.getVotersInfo);
router.post('/controls', searchAndEdit.updateUserData());

module.exports = router;
