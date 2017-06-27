import express from 'express';
import authentication from './authenticate';
import pages from './pages';


const router = express.Router();


router.get('/authState', authentication.getState);
router.get('/confirm', authentication.confirm);
router.get('/pages', pages.get);
router.get('/posts', pages.getPosts);

// router.post('/', controller.create);

module.exports = router;
