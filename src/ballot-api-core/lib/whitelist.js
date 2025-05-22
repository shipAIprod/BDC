const Whitelist = require("../../models/whitelist");
const BallotError = require("./BallotError");
const jwt = require("jsonwebtoken");

exports.getById = async (id) => {
  try {
    const whitelist = await Whitelist.findByPk(id);
    return whitelist ? whitelist.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({ message: e, id: "GET_WHITELIST" });
  }
};

exports.parseToken = async (token) => {
  if (!token) {
    return;
  }
  const decode = jwt.verify(token, "secret");
  return decode;
};
