const request = require("axios");
const UptimeDomain = require("../../models/uptime_domain");
const BallotError = require("./BallotError");

const hit = async ({ url, method = "get" }) => {
  try {
    const { status } = await request[method](url);
    return status;
  } catch (e) {
    return e.response.status;
  }
};

const getAll = async () => {
  try {
    const domains = await UptimeDomain.findAll({
      raw: true,
    });
    return domains;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: "GET_ALL_DOMAINS",
      statusCode: 500,
    });
  }
};

const updateStatus = async ({ url, httpStatus }) => {
  try {
    // Use a transaction to ensure atomicity
    const result = await UptimeDomain.sequelize.transaction(async (t) => {
      // Update the record
      const [affectedCount] = await UptimeDomain.update(
        {
          httpStatus,
          requestDateTime: new Date(),
        },
        {
          where: { url },
          transaction: t,
        }
      );

      // If no rows were affected, the domain doesn't exist
      if (affectedCount === 0) {
        throw new BallotError({
          message: `Domain ${url} not found`,
          id: "DOMAIN_NOT_FOUND",
          statusCode: 404,
        });
      }

      // Fetch the updated record to match DynamoDB's behavior
      const updatedDomain = await UptimeDomain.findByPk(url, {
        transaction: t,
        raw: true,
      });

      return updatedDomain;
    });

    return result;
  } catch (e) {
    // If it's already a BallotError, rethrow it
    if (e instanceof BallotError) {
      throw e;
    }

    throw new BallotError({
      message: e,
      id: "SAVE_DOMAIN_STATUS",
      statusCode: 500,
    });
  }
};

module.exports = {
  hit,
  getAll,
  updateStatus,
};
