import { mail as sendGridHelper }  from 'sendgrid';
import config from '../../config/environment';

let sg = require('sendgrid')(config.SENDGRID_API_KEY);

export function sendEmail ({subject, body, email, attachment}, cb) {
  let fromEmail = new sendGridHelper.Email(config.SENDGRID_FROM_EMAIL);
  let toEmail = new sendGridHelper.Email(email);
  let content = new sendGridHelper.Content('text/html', body);
  fromEmail.name = 'Swift Support';
  let mail = new sendGridHelper.Mail(fromEmail, subject, toEmail, content);

  if(attachment) {
    const {data: attachData, type: attachType} = attachment;
    if(attachData && attachType) {
      let attachment = new sendGridHelper.Attachment();
      let extension = attachType.indexOf('csv') !== -1 ? 'csv' : 'txt';
      attachment.setContent(new Buffer(attachData).toString('base64') );
      attachment.setType(attachType);
      attachment.setFilename(`data.${extension}`);
      attachment.setDisposition('attachment');
      mail.addAttachment(attachment);
    }
  }

  let request = sg.emptyRequest({
    method: 'POST',
    path: '/v3/mail/send',
    body: mail.toJSON()
  });

  sg.API(request, function (error, response) {
    if (error) {
      console.log('sendEmail failed:', error.message);
    }
    typeof cb === 'function' && cb(response);
  });
}

export function listRequest(req, res) {
  if(typeof req.body.email !== 'string' ||
     req.body.email.length > 320 ||
     typeof req.body.type !== 'string' ||
     req.body.type.length > 50) {
    return res.status(400).end();
  }
  sendEmail({
    subject: req.body.type,
    body: req.body.email,
    email: process.env.marketingMail
  }, (response) => {
    res.status(response.statusCode).end();
  });
}

export function forgotPassword(req, res, next) {
  let name = ""; // don't give away their name
  let subject = 'Password Reset Request';
  let URL = config.passwordResetLink + req.resetCode;
  let body = `Hi ${name} <br><br>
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

  sendEmail({subject, body, email: req.user.email}, (response) => {
    res.status(response.statusCode).json(response.body);
  });
}
