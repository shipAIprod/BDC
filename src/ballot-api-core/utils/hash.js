import crypto from 'crypto';

const sha256 = (str) => crypto.createHash('sha256').update(str).digest('hex');

const md5 = (str) => crypto.createHash('md5').update(str).digest('hex');

export { sha256, md5 };
