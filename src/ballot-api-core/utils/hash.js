const crypto = require("crypto");

const sha256 = (str) => crypto.createHash("sha256").update(str).digest("hex");

const md5 = (str) => crypto.createHash("md5").update(str).digest("hex");

module.exports = {
  sha256,
  md5,
};
