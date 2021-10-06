import parsePhoneNumber from 'libphonenumber-js';

export const format = (phoneNumber, countryCode) => {
  countryCode = countryCode ? `${countryCode}` : 'US';
  phoneNumber = phoneNumber ? `${phoneNumber}` : '';
  return phoneNumber.length
    ? parsePhoneNumber(phoneNumber, countryCode).formatNational()
    : '';
};
