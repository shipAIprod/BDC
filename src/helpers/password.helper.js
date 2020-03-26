const INVALID_PASSWORD_ERROR_MESSAGE = 'Your password must be have at least: 8 characters long, 1 uppercase & 1 lowercase character, 1 number, 1 special character.';

const isStongPassword = (password) => {
  /**
   * Password regex rules:
   * - at least one capital letter
   * - at least one small letter
   * - at least one number
   * - at least one special character
   * - min length is 8 symbols
   */
  const strongRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.*[0-9])(?=.*[a-z]).{8,}$/;

  return strongRegex.test(password);
};

module.exports = {
  INVALID_PASSWORD_ERROR_MESSAGE,
  isStongPassword
};
