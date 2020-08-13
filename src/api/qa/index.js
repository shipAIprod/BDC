import express from 'express';

import * as controller from './controller';
import { getCount } from '../feedback/list';


const router = express.Router();

router.get('/count/:accountName', controller.getUserByAccountName, getCount);

module.exports = router;
