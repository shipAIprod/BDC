import AWS from 'aws-sdk';
import multer from 'multer';
import multerS3 from 'multer-s3';
import md5 from 'md5';

AWS.config.update({
  accessKeyId: process.env.AWS_API_GW_ACCESS_KEY,
  secretAccessKey: process.env.AWS_API_GW_ACCESS_SECRET,
  region: 'us-east-1'
});

const s3 = new AWS.S3();

let returnUploadedFiles = (req, res) => {
  if (req.file) {
    res.send({uploadedFile: req.file.key});
  } else {
    return res.status(400).json({error: 'Invalid image type '});
  }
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
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({error: `File should be not more than ${fileSizeLimit}MB`});
      }
      return res.status(400).json({error: 'Invalid image type'});
    }
    next();
  });
}

export default {
  singleFileUpload,
  returnUploadedFiles
};
