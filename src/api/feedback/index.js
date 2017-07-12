import express from 'express';

import feedbackList from './list';
//import starFeedback from './star';
//import archiveFeedback from './archive';
//import deleteFeedback from './delete';

const router = express.Router();

router.get('/unread', feedbackList);
router.get('/starred', feedbackList);
router.get('/archived', feedbackList);
//router.put('/star/:id', starFeedback);
//router.put('/archive/:id', archiveFeedback);
//router.delete('/:id', deleteFeedback);

module.exports = router;
