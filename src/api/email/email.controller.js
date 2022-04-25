const sgMail = require('@sendgrid/mail');
import { get, flow, toLower, includes } from 'lodash';
import config from '../../config/environment';
import * as planLib from '../../lib/plans';

sgMail.setApiKey(config.SENDGRID_API_KEY);

const RECIPIENT_EMAILS = { 'leads': process.env.leadsMail, 'sales': process.env.salesMail, };

export const sendEmail = async ({ subject, body, email, attachment }) => {
  const message = {
    to: email,
    from: {
      name: 'Digital Joy Support',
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

  const result = await sgMail.send(message);

  return result
    ? result[0]
    : { statusCode: 200, body: {} };
};

export const listRequest = async (req, res) => {
  try {
    const { email: message, type:  subject, list } = req.body;
    if (typeof message !== 'string' || message.length > 320 ||
      typeof subject !== 'string' || subject.length > 50 ||
      (list && !RECIPIENT_EMAILS[list])) {
      return res.status(400).end();
    }
    const email =  !list ? process.env.marketingMail : RECIPIENT_EMAILS[list];
    const response = await sendEmail({
      subject,
      body: message,
      email
    });
    res.status(response.statusCode).end();
  } catch (error) {
    console.log('Error in the listRequest function', error);
    res.status(400).json({ error: 'Error while sending an email'});
  }
};

/** @type {import('express').RequestHandler} */
export const forgotPassword = async (req, res, next) => {
  try {
    const name = ''; // don't give away their name
    const subject = 'Password Reset Request';
    const plan = await planLib.getByUserId(req.user.id);
    const userPlan = plan.get({ plain: true });
    const isChat = flow(
      (plan) => get(plan, 'plan_tier.name', ''),
      toLower,
      (planName) => includes(planName, 'chat'),
    );
    const passwordResetLink = isChat(userPlan) ? config.passwordResetLinkChat : config.passwordResetLink;
    const URL = passwordResetLink + req.data.resetCode;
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
                If you have not requested to reset your Digital Joy Engage password, please ignore this email. <br><br>

                Thanks, <br>
                Digital Joy Support`;

    const response = await sendEmail({subject, body, email: req.user.email});
    res.status(response.statusCode).json(response.body);
  } catch (err) {
    next(err);
  }
};
