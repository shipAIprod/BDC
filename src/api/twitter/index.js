import express from 'express';
import * as authentication from './authentication';
import controller from './controller';
//import { parseTwitterPoll } from '../../controllers/social/HTMLParser';

const router = express.Router();

router.get('/authenticate', authentication.authenticate());
router.get('/confirm', authentication.confirm());
router.get('/tweets', controller.tweets());
router.put('/reset', authentication.reset);
router.post('/', controller.prepareData, controller.tweet());
// TODO: Deprecated, remove
/*router.get('/:userId/:postId/html/votes', async (req, res) => {
  const { userId, postId } = req.params;
  const url = `https://twitter.com/${userId}/status/${postId}`;

  try {
    await parseTwitterPoll(url, (result) => {
      res.json(result);
    });
  } catch ({ message }) {
    return res.status(400).json({ message });
  }
});*/

module.exports = router;
