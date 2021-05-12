import AWS from 'aws-sdk';
import multer from 'multer';
import multerS3 from 'multer-s3';
import md5 from 'md5';
import Request from 'request';
import sharp from 'sharp';
const csv = require('csvtojson');
import * as controller from '../../controllers/asset';
import * as assetLib from '../../lib/assets';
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
  background: 'template',
  presentationBackground: 'poll'
};

const needThumbnail = ['presentationBackground', 'logo'];

const uploadFromBuffer = ({ imageData, fileName, type }, cb) => {
  s3.upload({
    Bucket: buckets[type] || buckets.template,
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

const checkType = (req, res, next) => {
  try {
    if (!bucketAssoc[req.params.type]) {
      throw new BallotError({
        id: 'ASSET_CHECK_TYPE',
        message: 'Unknown file purpose',
        statusCode: 400
      });
    }
    next();
  } catch (e) {
    next(e);
  }
};

const uploadImageToBucket = (bucketName) => 
  multer({
    storage: multerS3({
      fileFilter: imageFileFilter,
      s3,
      bucket: bucketName,
      acl: 'public-read',
      contentType: multerS3.AUTO_CONTENT_TYPE,
      key: getImageName
    })
  });

const uploadFromFormData = (req, res, next) => {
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
    if (!req.file || (req.uploadType !== 'template' && !needThumbnail.includes(req.params.type))) {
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
        type: req.uploadType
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

const remove = (req, res) => {
  if (isNaN(+req.query.assetId)) {
    return res.sendStatus(400);
  }
  controller.remove({
    assetId: req.query.assetId,
    userId: req.user.id,
  }, (err) => {
    res.sendStatus(err ? 400: 200);
  });
};

const readCSVContent = (req, res, next) => {
  try {
    const upload = multer({}).single('filename');
    upload(req, res, (err) => {
      if (err || !(req.file || {}).buffer) {
        return next(new BallotError({
          message: 'Failed to upload file',
          id: 'READ_CSV_CONTENT',
          statusCode: 400
        }));
      }
      csv({
        noheader: true
      })
      .fromString(req.file.buffer.toString())
      .then((csvRow) => {
        req.body.phoneNumbers = assetLib.getInboundPhoneNumbers(csvRow);
        next();
      });
    });
  } catch (e) {
    next(e);
  }
};

export default {
  checkType,
  uploadImageToBucket,
  uploadFromFormData,
  associate,
  getMetaData,
  remove,
  readCSVContent
};
