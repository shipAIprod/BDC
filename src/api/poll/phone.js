import { getCountriesList, getCountryByCode, sendRequestMessage } from './countryList';

export const getCountries = (req, res, next) => {
  try {
    res.send(getCountriesList());
  } catch (err) {
    next(err);
  }
};

export const requestPhoneNumber = (req, res, next) => {
  try {
    const { countryCode } = req.query;
    const { email } = req.user;

    if (!countryCode) {
      return res.sendStatus(400);
    }

    const country = getCountryByCode(countryCode);

    sendRequestMessage(email, country.name);

    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

