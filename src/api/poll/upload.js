import AWS from 'aws-sdk';
import multer from 'multer';
import multerS3 from 'multer-s3';
import md5 from 'md5';

AWS.config.update({
  accessKeyId: 'AKIAITU7HKFBILIGMX2A',
  secretAccessKey: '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',
  region: 'us-east-1',
});

const s3 = new AWS.S3();

let convertToPng = (req, res, next) => {
  if (req.file) {
    var file = req.file;
    var pngPath = file.path.replace(/\.[^/.]+$/, ".png");
    var pngName = file.filename.replace(/\.[^/.]+$/, ".png");
    gm(file.path)
    .write(pngPath, function(err) {
      if (err) {
        req.file = null;
        fs.unlink(file.path, function() {
          console.log('deleted non-image file: ' + pngPath);
        });
      } else {
        req.file.path = pngName;
        req.file.filename = pngName;
      }
      next();
    });
  } else {
    next();
  }
};

let upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: 'ballot-upload',
    acl: 'public-read',
    key: function (req, file, cb) {
      req.body.generatedName = md5(file.originalname + Date.now().toString() + Math.random().toString());
      cb(null, req.body.generatedName);
    }
  })
});

export default {
  convertToPng,
  upload
};
