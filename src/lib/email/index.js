import * as EmailController from '../../api/email/email.controller';

export const sendPlanChangeEmail = ({ subject, user, plan }) => {
  const { id: userId, name: userName, email: email } = user;
  const planName = `[${plan.name}][${plan.location}][${plan.userStatus}][${plan.length}]`;
  const planId = plan.id;
  const body = `Hi Swift support,<br><br>
              User has changed the plan:<br><br>
              User name - ${userName}<br>
              User email - ${email}<br>
              User id - ${userId}<br>
              New plan name - ${planName} <br>
              New plan id - ${planId}<br>
              `;
  EmailController.sendEmail({
    subject,
    body,
    email: process.env.supportMail
  }, (err, response) => {

    // res.status(response.statusCode).json(response.body);
  });
};