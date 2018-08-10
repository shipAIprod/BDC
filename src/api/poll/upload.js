import AWS from 'aws-sdk';
import multer from 'multer';
import multerS3 from 'multer-s3';
import md5 from 'md5';
import Request from 'request';
import sharp from 'sharp';

const rawReq = Request.defaults({ encoding: null });

AWS.config.update({
  accessKeyId: process.env.AWS_API_GW_ACCESS_KEY,
  secretAccessKey: process.env.AWS_API_GW_ACCESS_SECRET,
  region: 'us-east-1'
});

const s3 = new AWS.S3();

let returnUploadedFiles = (req, res) => {
  if (req.file) {
    getThumbnail(req.file.key, req.file.location);
    res.send({uploadedFile: req.file.key});
  } else {
    return res.status(400).json({error: 'Invalid image type '});
  }
};

let getThumbnail = (fileName, path) => {
  rawReq(path, (err, response, body) => {
    sharp(new Buffer(body))
    .resize(640, 360)
    .max()
    .toFormat('png')
    .toBuffer()
    .then((data, info) => {
      console.log('sharp success', info);
      s3.upload({
        Bucket: 'ballot-upload',
        ACL: 'public-read',
        Body: data,
        ContentType: 'image/png',
        Key: `${fileName}.thumbnail.png`
      }, (err, data) => {
        console.log('s3 thumbnail upload', err, data);
      });
    })
    .catch((err) => {
      console.log('sharp failure', err);
    });
  });
};

function singleFileUpload(req, res, next) {
  let upload = multer({
    fileFilter: function (req, file, cb) {
      let fileTypes = /jpeg|jpg|png|gif/;
      if (fileTypes.test(file.mimetype)) {
        return cb(null, true);
      }
      cb('This is not an image');
    },
    storage: multerS3({
      s3: s3,
      bucket: 'ballot-upload',
      acl: 'public-read',
      contentType: multerS3.AUTO_CONTENT_TYPE,
      key: function (req, file, cb) {
        req.body.generatedName = md5(file.originalname + Date.now().toString() + Math.random().toString());
        cb(null, req.body.generatedName);
      }
    })
  }).single('filename');

  upload(req, res, err => {
    if (err) {
      return res.status(400).json({error: 'Invalid image type'});
    }
    next();
  });
}

export default {
  singleFileUpload,
  returnUploadedFiles
};
