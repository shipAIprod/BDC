import { formatNumber } from 'libphonenumber-js';

const format = (phoneNumber, countryCode) => {
  const options = {
    phone: phoneNumber + '',
    country: 'US'
  };
  if(countryCode) {
    options.country = countryCode + '';
  }
  return formatNumber(options, 'National');
};

export default {
  format
};

