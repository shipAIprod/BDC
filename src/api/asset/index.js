import express from 'express';
import image from './image';

const router = express.Router();

router.post('/image/:type', image.uploadFromFormData, image.associate, image.getMetaData);
router.delete('/image', image.remove);
module.exports = router;
