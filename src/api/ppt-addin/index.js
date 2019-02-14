import { Router } from 'express';
import { authorization, main } from './controller';

const router = Router();

router.get('/authorization', authorization);
router.get('/main', main);
router.get('/privacy', (req, res) => {
  res.render('ppt-addin/pages/privacy');
});

module.exports = router;
