import crypto from 'crypto';

const algorithm = 'aes-256-ctr';

const encrypt = (text) => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, process.env.ENCRYPTION_SECRET_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(text), cipher.final()]);

  return {
    iv: iv.toString('hex'),
    content: encrypted.toString('hex')
  };
};

const decrypt = (hash) => {
  const decipher = crypto.createDecipheriv(algorithm, process.env.ENCRYPTION_SECRET_KEY, Buffer.from(hash.iv, 'hex'));
  const decrypted = Buffer.concat([decipher.update(Buffer.from(hash.content, 'hex')), decipher.final()]);
  return decrypted.toString();
};

const md5 = (str) => crypto.createHash('md5').update(str).digest('hex');

module.exports = {
  encrypt,
  decrypt,
  md5
};
