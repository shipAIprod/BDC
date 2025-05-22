const BallotError = require('./BallotError');
const DBCache = require('../../models/db-cache');
const { Op } = require('sequelize');

exports.addItem = async ({
  cacheId,
  version = 0,
  data,
  ttl = process.env.DB_CACHE_TTL,
}) => {
  try {
    await DBCache.create({
      cacheId,
      cacheVersion: version,
      data,
      createdAt: new Date(),
      expires: new Date(Date.now() + ttl * 1000),
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'DB_CACHE_ADD',
      statusCode: 400,
    });
  }
};

exports.getData = async ({ cacheId, version = 0 }) => {
  try {
    const cache = await DBCache.findOne({
      where: {
        cacheId,
        cacheVersion: version,
        expires: {
          [Op.gt]: new Date(),
        },
      },
      raw: true,
    });
    return cache ? cache.data : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'DB_CACHE_GET',
      statusCode: 500,
    });
  }
};
