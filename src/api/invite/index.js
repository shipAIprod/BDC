import express from 'express';
import * as invite from '../../controllers/invite';

const router = express.Router();

router.post('/', invite.create);
router.get('/all', invite.getAll);
router.delete('/:inviteId', invite.remove);

module.exports = router;
