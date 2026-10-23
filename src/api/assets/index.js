import AWS from 'aws-sdk';
import multer from 'multer';
import multerS3 from 'multer-s3';
import { md5 } from '../../lib/crypto';
import Request from 'request';
import sharp from 'sharp';
import csv from 'csvtojson';
import * as controller from '../../controllers/asset';
import clients from '../event/clients';
import * as assetLib from '../../lib/assets';
import * as pollLib from '../../lib/poll';
import * as userInfoLib from '../../lib/userInfo';
import BallotError from '../../lib/errors/BallotError';

AWS.config.update({
  accessKeyId: process.env.AWS_API_GW_ACCESS_KEY,
  secretAccessKey: process.env.AWS_API_GW_ACCESS_SECRET,
  region: 'us-east-2'
});

const rawReq = Request.defaults({ encoding: null });
const s3 = new AWS.S3();
const buckets = {
  poll: 'engage-uploads',
  template: 'engage-assets-all'
};
const s3Path = 's3.amazonaws.com/';

const bucketAssoc = {
  optionImage: 'poll',
  tweetImage: 'poll',
  logo: 'poll',
  avatar: 'poll',
  'stay-tuned': 'template',
  background: 'template',
  headerImage: 'template',
  headerVideo: 'poll',
  gameLogo: 'template',
  badgeImage: 'poll',
  presentationBackground: 'poll',
  brandingImage: 'poll',
  questionVideo: 'poll',
  folderImage: 'template',
};

const needThumbnail = ['presentationBackground', 'logo', 'gameLogo', 'stay-tuned', 'background', 'headerImage'];

const uploadFromBuffer = ({ imageData, fileName, type }) => new Promise((y, n) =>
  s3.upload({
    Bucket: buckets[type] || buckets.template,
    ACL: 'public-read',
    Body: imageData,
    ContentType: 'image/png',
    Key: `${fileName}.thumbnail.png`
  }, (err, data) =>
    err ? n(err) : y(data)
  )
);

export const resizeThumbnail = (buffer) => sharp(buffer)
  .resize(640, 360, {
    fit: sharp.fit.inside,
    withoutEnlargement: true
  })
  .toFormat('png')
  .toBuffer();

const getThumbnail = ({path}, cb) => new Promise ((y, n) =>
  rawReq(path, async (err, response, body) => {
    if (err) return n(err);
    try {
      y(await resizeThumbnail(Buffer.from(body)));
    } catch (e) {
      n(e);
    }
  })
);

const videoTypes = new Set(['questionVideo']);
const VIDEO_MAX_SIZE = 100 * 1024 * 1024; // 100 MB

const imageFileFilter = (req, file, cb) => {
  if (videoTypes.has(req.params.type)) {
    const allowedMime = /mp4|webm|quicktime/;
    const allowedExt = /\.(mp4|webm|mov)$/i;
    if (allowedMime.test(file.mimetype) || allowedExt.test(file.originalname || '')) {
      return cb(null, true);
    }
    return cb('Only MP4, WebM, and MOV videos are allowed');
  }
  const fileTypes = /jpeg|jpg|png|gif|svg\+xml|svg/;
  if (fileTypes.test(file.mimetype)) {
    return cb(null, true);
  }
  cb('This is not a supported file type');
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

// @todo: Add recaptcha to anyone that uses this to prevent us getting slammed
const uploadImageToBucket = (bucketName = '', isVideo = false) =>
  multer({
    fileFilter: imageFileFilter,
    limits: isVideo ? { fileSize: VIDEO_MAX_SIZE } : {},
    storage: multerS3({
      s3,
      bucket: bucketName || buckets.template,
      acl: 'public-read',
      contentType: multerS3.AUTO_CONTENT_TYPE,
      key: getImageName
    })
  });

const uploadFromFormData = [
  (req, res, next) => {
    req.uploadType = bucketAssoc[req.params.type];
    const isVideo = videoTypes.has(req.params.type);
    return uploadImageToBucket(buckets[req.uploadType], isVideo).single('filename')(req, res, next);
  },
  async (req, res, next) => {
    if (!req.file || !needThumbnail.includes(req.params.type)) {
      return next();
    }
    try {
      await uploadFromBuffer({
        imageData: await getThumbnail({
          path: req.file.location,
        }),
        fileName: req.file.key,
        type: req.uploadType
      });
      next();
    } catch (e) {
      throw new BallotError({
        id: 'UPLOAD_FROM_FORM_DATA',
        message: e,
        statusCode: 400
      });
    }
  }
];

const associate = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      },
      params: {
        type
      },
      body: {
        label
      },
      file: {
        key: bucketKey,
        location: uri
      }
    } = req;
    const {
      id: assetId
    } = await controller.create({
      uri,
      type,
      label,
      bucketKey
    });
    req.assetId = assetId;
    await controller.addToMyAssets({
      assetId,
      userId
    });

    req.uploadType === 'template' && type === 'gameLogo' && await userInfoLib.update({
      userId,
      [type]: uri
    });
    next();
  } catch (e) {
    next(e);
  }
};

const replace = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      },
      params: {
        type
      },
      body: {
        label
      },
      file: {
        key: bucketKey,
        location: uri
      }
    } = req;
    await controller.replace({
      userId,
      type,
      uri,
      label,
      bucketKey
    });
    req.uploadType === 'template' && type === 'gameLogo' && await userInfoLib.update({
      userId,
      [type]: uri.replace(s3Path, '')
    });
    next();
  } catch (e) {
    next(e);
  }
};

const getMetaData = (req, res, next) => {
  const response = {};

  if (req.file) response.uploadedFile = req.file.key;
  if (req.assetId) response.assetId = req.assetId;

  if (Object.keys(response).length) {
    return res.send(response);
  }

  next(new BallotError({
    id: 'ASSET_ID_GET_METADATA',
    message: 'Invalid image type',
    statusCode: 400
  }));
};

const remove = async (req, res, next) => {
  try {
    const {
      data: { asset },
      user
    } = req;

    await assetLib.remove(asset.id, user.id);

    asset.type === 'gameLogo' && await userInfoLib.update({
      userId: user.id,
      [asset.type]: ''
    });
    if (asset.type !== 'stay-tuned') return res.sendStatus(204);

    next();
  } catch (err) {
    next(err);
  }
};

const select = async (req, res, next) => {
  try {
    const {
      data: {
        asset: {
          uri,
          type
        }
      },
      user: {
        id: userId
      }
    } = req;
    const assetType = bucketAssoc[type];
    assetType === 'template' && type === 'gameLogo' && await userInfoLib.update({
      userId,
      [type]: uri
    });

    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

const clearSelected = async (req, res, next) => {
  try {
    const {
      params: {
        type
      },
      user: {
        id: userId
      }
    } = req;
    const assetType = bucketAssoc[type];
    assetType === 'template' && type === 'gameLogo' && await userInfoLib.update({
      userId,
      [type]: ''
    });

    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

const attachToRequest = async (req, res, next, assetId) => {
  try {
    const asset = isNaN(+assetId)
      ? await assetLib.getByBucketKey(assetId)
      : await assetLib.getById(assetId);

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

    const userPolls = await pollLib.get.getUserPolls(userId);

    const filteredPolls = userPolls.filter((poll) => poll.poll_setting.stayTunedBackground === asset.uri);

    await pollLib.update.updateStayTunedTemplates({
      polls: filteredPolls
    });

    for (const { id } of filteredPolls) {
      const poll = await pollLib.get.byIdAndUserId(id, userId);
      clients.broadcast('/poll', id, 'change', {
        delta: false,
        set: poll
      });
    }

    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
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

const getUserImages = async (req, res, next) => {
  try {
    const {
      params: {
        type
      },
      user: {
        id: userId
      }
    } = req;
    res.json(await assetLib.getUserImagesByType({
      userId,
      type
    }));
  } catch (e) {
    next(e);
  }
};

export default {
  getUserImages,
  checkType,
  uploadImageToBucket,
  uploadFromFormData,
  associate,
  replace,
  getMetaData,
  remove,
  select,
  clearSelected,
  removeFromPolls,
  attachToRequest,
  readCSVContent
};
