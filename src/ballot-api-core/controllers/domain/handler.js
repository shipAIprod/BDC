import * as trustedDomainLib from '../../lib/trustedDomains';
import * as response from '../../lib/response';
import errorHandler from '../../lib/errorHandler';

export const getTrustedDomains = async (req, res) => {
  try {
    res.send(response.success(await trustedDomainLib.getAll()));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};