import express from 'express';
import authentication from './authenticate';
//import { parseFacebookPoll } from '../../controllers/social/HTMLParser';
import pages from '../../controllers/facebook/pages';

const router = express.Router();

router.get('/authState', authentication.getState);
router.get('/confirm', authentication.confirm);
router.put('/reset', authentication.reset);

// TODO: Clean up, move these to controller file(s)
router.get('/pages', (req, res) => {
  pages.get(req.user.id, (result) => {
    res.send(result);
  });
});

router.get('/posts', (req, res) => {
  if (req.query.pageId) {
    pages.getPosts(req.user.id, req.query.pageId, (result) => {
      res.send(result);
    });
  } else {
    res.status(400).json({ error: 'Missing parameter: Page id is missing'});
  }
});

// TODO: Deprecated, remove
/*router.get('/:pageId/:postId/html/votes', async (req, res) => {
  const { pageId, postId } = req.params;
  try {
    const options = await parseFacebookPoll(+pageId, +postId);
    return res.json(options);
  } catch ({ message }) {
    return res.status(400).json({ message });
  }
});*/

module.exports = router;
