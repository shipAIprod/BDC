const response = require('./lib/response');
const emailLib = require('./lib/providers/email');
const domainLib = require('./lib/domain');

const checkDomains = async (event) => {
  try {
    const domains = await domainLib.getAll();
    for (const {
      url,
      method,
      httpStatus: oldStatus
    } of domains) {
      const newStatus = await domainLib.hit({
        url,
        method
      });
      if (newStatus !== oldStatus) {
        await emailLib.send({
          to: process.env.INFO_EMAIL,
          subject: `Domain status changed: ${url} -> ${newStatus}`,
          message: `Domain: ${url}<br>Old Status: ${JSON.stringify(oldStatus)}<br>New Status: ${JSON.stringify(newStatus)}`
        });
      }
      await domainLib.updateStatus({
        url,
        httpStatus: newStatus
      });
    }
    return response.success();
  } catch (e) {
    return response.failure();
  }
};

module.exports = {
  checkDomains
};