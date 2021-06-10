import countriesList from 'countries-list';
import { forOwn, sortBy } from 'lodash';

import { sendEmail } from '../../api/email/email.controller';

const countries = [];

const EXCLUDE_COUNTRY_CODES = ['CA', 'GB', 'US'];

forOwn(countriesList.countries, ({ name }, code) => {
  if (!EXCLUDE_COUNTRY_CODES.includes(code)) {
    countries.push({ code, name });
  }
});

export const getCountryByCode = (code) => countriesList.countries[code];

export const getCountriesList = () => sortBy(countries, ['name']);

export const sendRequestMessage = (userEmail, country) => new Promise((resolve) => {
  sendEmail({
    subject: 'SMS Country Support',
    body: `${userEmail} requested SMS support for ${country}.`,
    email: process.env.marketingMail
  }, (err, response) => resolve(response));
});
