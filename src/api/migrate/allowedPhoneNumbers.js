import * as allowedPhoneNumbersLib from '../../lib/migrate/allowedPhoneNumbers';

export const addPhoneNumbers = async (req, res, next) => {
  try {
    await allowedPhoneNumbersLib.batchAdd();
    res.status(200).end();
  } catch (e) {
    next(e);
  }
};

export const removePhoneNumbers = async (req, res, next) => {
  try {
    await allowedPhoneNumbersLib.batchRemove();
    res.status(200).end();
  } catch (e) {
    next(e);
  }
};