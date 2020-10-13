const sgMail = require('@sendgrid/mail');
import config from '../../config/environment';

sgMail.setApiKey(config.SENDGRID_API_KEY);

const RECIPIENT_EMAILS = { 'leads': process.env.leadsMail, 'sales': process.env.salesMail, };

export const sendEmail = ({ subject, body, email, attachment }, cb) => {
  const message = {
    to: email,
    from: {
      name: 'Swift Support',
      email: config.SENDGRID_FROM_EMAIL,
    },
    subject,
    html: body
  };

  if (attachment && attachment.data && attachment.type) {
    const {data, type} = attachment;
    const extension = type.indexOf('csv') !== -1 ? 'csv' : 'txt';
    message.attachments = [
      {
        content: new Buffer(data).toString('base64'),
        filename: `data.${extension}`,
        type,
        disposition: 'attachment'
      },
    ];
  }

  sgMail.send(message, (error, result) => {
    if (error) {
      console.log('sendEmail failed:', error.message);
    }
    cb(error, result ? result[0] : {});
  });
};

export function listRequest(req, res) {
  try {
    const { email: message, type:  subject, list } = req.body;
    if (typeof message !== 'string' || message.length > 320 ||
      typeof subject !== 'string' || subject.length > 50 ||
      (list && !RECIPIENT_EMAILS[list])) {
      return res.status(400).end();
    }
    const email =  !list ? process.env.marketingMail : RECIPIENT_EMAILS[list];
    sendEmail({
      subject,
      body: message,
      email
    }, (err, response) =>
      res.status(response.statusCode).end()
    );
  } catch (error) {
    console.log('Error in the listRequest function', error);
    res.status(400).json({ error: 'Error while sending an email'});
  }
}

export function forgotPassword(req, res) {
  const name = ''; // don't give away their name
  const subject = 'Password Reset Request';
  const URL = config.passwordResetLink + req.data.resetCode;
  const body = `Hi ${name} <br><br>
              Click the button below to reset your password <br><br>
              <a href="${URL}" style="display: inline-block;
                padding: 6px 12px;
                margin-bottom: 0;
                font-size: 14px;
                font-weight: 400;
                user-select: none;
                background-image: none;
                border: 1px solid transparent;
                border-radius: 4px;
                color: #fff;
                background-color: #4CAF50;
                border-color: #4CAF50;
                text-decoration: none;">
              Reset Your Password</a> <br><br>
              If you have not requested to reset your Swift Polling password, please ignore this email. <br><br>

              Thanks, <br>
              Swift Support`;

  sendEmail({subject, body, email: req.user.email}, (err, response) => {
    !res.headersSent && res.status(response.statusCode).json(response.body);
  });
}
