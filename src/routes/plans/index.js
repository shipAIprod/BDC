import express from 'express';
import * as planApi from '../../api/plans';

const router = express.Router();

router.get('/all',
  planApi.getAll
);

module.exports = router;
