import countriesList from 'countries-list';
import { forOwn } from 'lodash';

import { sendEmail } from '../email/email.controller';

const countries = [];

forOwn(countriesList.countries, ({ name }, code) => {
  countries.push({ code, name });
});

export const getCountryByCode = (code) => countriesList.countries[code];

export const getCountriesList = () => countries;

export const sendRequestMessage = (userEmail, country) => new Promise((resolve) => {
  sendEmail({
    subject: 'SMS Country Support',
    body: `${userEmail} requested SMS support for ${country}.`,
    email: process.env.marketingMail
  }, resolve);
});
