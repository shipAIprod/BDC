import express from 'express';

import * as controller from '../../controllers/admin/userControls.js';
import * as searchAndEdit from './userAccount.js';

const router = express.Router();

router.get('/search', searchAndEdit.getSearchPage);
router.use(searchAndEdit.isAdmin);
router.get('/user', searchAndEdit.getUserByEmail);
router.post('/controls', searchAndEdit.updateUserData());

module.exports = router;
