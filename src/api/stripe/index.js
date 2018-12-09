import express from 'express';
import basicAuth from 'express-basic-auth';
import endpoint from './endpoint';
import event from './event';

const router = express.Router();

router.use(basicAuth({
    authorizer: endpoint.auth
}));

router.post('/event/:object', event.injest);

module.exports = router;