const sendGrid = require('./sendgrid');
const BallotError = require('../../BallotError');

/**
 * Send email
 * @param {Object} params
 * @param {String} params.to
 * @param {String} params.subject
 * @param {String} params.message
 * @param {({data: string, type: 'csv'|'txt'})=} params.attachment
 * @param {Array=} params.attachments
 * @param {String=} params.provider
 */
const send = async ({ to, subject, message, attachment, attachments, provider = 'sendgrid' }) => {
  try {
    switch (provider) {
      case 'sendgrid':
        await sendGrid.email({
          to,
          subject,
          body: message,
          attachment,
          attachments
        });
      break;
      default:
        throw new Error('Unknown email provider');
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SEND_EMAIL',
      statusCode: 500
    });
  }
};

module.exports = {
  send
};
