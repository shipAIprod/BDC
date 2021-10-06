import * as countryLib from '../../lib/country';
import BallotError from '../../lib/errors/BallotError';

export const getCountries = (req, res, next) => {
  try {
    res.send(countryLib.getCountriesList());
  } catch (err) {
    next(err);
  }
};

export const requestPhoneNumber = async (req, res, next) => {
  try {
    const { countryCode } = req.query;
    const { email } = req.user;

    if (!countryCode) {
      throw new BallotError({
        id: 'REQUEST_PHONE_NUMBER',
        message: 'Missing countryCode',
        statusCode: 400
      });
    }

    const country = countryLib.getCountryByCode(countryCode);

    await countryLib.sendRequestMessage(email, country.name);

    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
};
