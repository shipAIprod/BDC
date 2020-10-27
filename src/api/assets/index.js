import AWS from 'aws-sdk';
import multer from 'multer';
import multerS3 from 'multer-s3';
import md5 from 'md5';
import Request from 'request';
import sharp from 'sharp';

import * as controller from '../../controllers/asset';
import clients from '../event/clients';
import * as assetLib from '../../lib/assets';
import * as pollLib from '../../lib/poll';
import BallotError from '../../lib/errors/BallotError';

AWS.config.update({
  accessKeyId: process.env.AWS_API_GW_ACCESS_KEY,
  secretAccessKey: process.env.AWS_API_GW_ACCESS_SECRET,
  region: 'us-east-1'
});

const rawReq = Request.defaults({ encoding: null });
const s3 = new AWS.S3();
const buckets = {
  poll: 'ballot-upload',
  template: 'static.excitem.com'
};

const bucketAssoc = {
  optionImage: 'poll',
  tweetImage: 'poll',
  logo: 'poll',
  'stay-tuned': 'template',
  background: 'template'
};

const uploadFromBuffer = ({imageData, fileName}, cb) => {
  s3.upload({
    Bucket: buckets.template,
    ACL: 'public-read',
    Body: imageData,
    ContentType: 'image/png',
    Key: `${fileName}.thumbnail.png`
  }, (err, data) => {
    cb(err, data);
  });
};

const getThumbnail = ({path}, cb) => {
  rawReq(path, (err, response, body) => {
    sharp(new Buffer(body))
    .resize(640, 360, {
      fit: sharp.fit.inside,
      withoutEnlargement: true
    })
    .toFormat('png')
    .toBuffer()
    .then((data, info) => {
      cb(null, data);
    })
    .catch((err) => {
      cb(err);
    });
  });
};

const imageFileFilter = (req, file, cb) => {
  const fileTypes = /jpeg|jpg|png|gif/;
  if (fileTypes.test(file.mimetype)) {
    return cb(null, true);
  }
  cb('This is not an image');
};

const getImageName = (req, file, cb) => {
  req.body.generatedName = md5(file.originalname + Date.now().toString() + Math.random().toString());
  cb(null, req.body.generatedName);
};

const uploadFromFormData = (req, res, next) => {
  if (!bucketAssoc[req.params.type]) {
    return res.status(400).json({error: 'Unknown file purpose'});
  }
  req.uploadType = bucketAssoc[req.params.type];

  const uploadImage = multer({
    fileFilter: imageFileFilter,
    storage: multerS3({
      s3,
      bucket: buckets[req.uploadType],
      acl: 'public-read',
      contentType: multerS3.AUTO_CONTENT_TYPE,
      key: getImageName,
    })
  }).single('filename');

  uploadImage(req, res, (err) => {
    if (err) {
      return res.status(400).json({error: 'Invalid image type'});
    }
    if (!req.file || req.uploadType !== 'template') {
      return next();
    }
    getThumbnail({
      path: req.file.location,
    }, (err, imageData) => {
      if (err) {
        return res.status(400).json({error: 'Invalid image data'});
      }
      uploadFromBuffer({
        imageData,
        fileName: req.file.key,
      }, (err) => {
        if (err) {
          return res.status(400).json({error: 'Failed to upload thumbnail'});
        }
        next();
      });
    });
  });
};

const associate = (req, res, next) => {
  if (req.uploadType !== 'template' || !req.body.label) {
    return next();
  }
  controller.newAsset({
    uri: req.file.location,
    type: req.params.type,
    label: req.body.label,
  }, (err, assetId) => {
    if (err) {
      return res.status(400).json({error: 'Failed to save image'});
    }
    controller.addToMyAssets({
      assetId,
      userId: req.user.id
    }, (err) => {
      if (err) {
        return res.status(400).json({error: 'Failed to save image'});
      }
      next();
    });
  });
};

const getMetaData = (req, res, next) => {
  if (req.file) {
    res.send({
      uploadedFile: req.file.key
    });
  } else {
    return res.status(400).json({error: 'Invalid image type'});
  }
};

const remove = async (req, res, next) => {
  try {
    const {
      data: { asset },
      user
    } = req;

    await assetLib.remove(asset.id, user.id);

    if (asset.type !== 'stay-tuned') return res.sendStatus(204);
    
    next();
  } catch (err) {
    next(err);
  }
};

const attachToRequest = async (req, res, next) => {
  try {
    const { params: { assetId } } = req;

    if (!assetId) {
      throw new BallotError({
        message: 'Asset ID not provided',
        id: 'ASSET_ID_NOT_PROVIDED',
        statusCode: 400
      });
    }

    const asset = await assetLib.getById(assetId);

    if (!asset) {
      throw new BallotError({
        message: 'Asset not found',
        id: 'ASSET_NOT_FOUND',
        statusCode: 404
      });
    }

    req.data = {
      ...req.data,
      asset,
    };

    next();
  } catch (err) {
    next(err);
  }
};

const removeFromPolls = async (req, res, next) => {
  try {
    const {
      data: { asset },
      user: { id: userId }
    } = req;

    const userPolls = await pollLib.getUserPolls(userId);

    const filteredPolls = userPolls.filter((poll) => poll.poll_setting.stayTunedBackground === asset.uri);

    await pollLib.updateStayTunedTemplates(filteredPolls, pollLib.DEFAULT_STAY_TUNED_TEMPLATE_NAME);

    for (const { id } of filteredPolls) {
      const poll = await pollLib.getUserPollById(userId, id);
      clients.broadcast('/poll', id, 'newActive', poll);
    }

    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
};

export default {
  uploadFromFormData,
  associate,
  getMetaData,
  remove,
  removeFromPolls,
  attachToRequest,
};
