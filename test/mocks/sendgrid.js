// Mock for '@sendgrid/mail'
//
// The SendGrid email provider does:
//   const sgMail = require('@sendgrid/mail');
//   sgMail.setApiKey(...)
//   sgMail.send(message)
//
// This mock exposes the same shape. Tests register it via
//   require.cache[require.resolve('@sendgrid/mail')] = { exports: mockSendgrid };
// BEFORE importing the module under test (load-order rule), then stub `.send`
// with sandbox.stub(mockSendgrid, 'send') to assert the payload. Because the
// provider looks up `.send` on this same object at call time, the stub is seen.
const sgMailMock = {
  setApiKey: () => {},
  send: () => Promise.resolve([{ statusCode: 202, headers: {} }, {}]),
};

module.exports = sgMailMock;
module.exports.default = sgMailMock;
