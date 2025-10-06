const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const email = ({ to, subject, body, attachment, headers }) => {
  const message = {
    to,
    from: {
      name: 'Digital Joy Support',
      email: process.env.SENDGRID_FROM_EMAIL
    },
    subject,
    html: body,
    headers: headers || {}
  };

  if (attachment && attachment.data && attachment.type) {
    const {
      data,
      type
    } = attachment;
    const extension = type.includes('csv') ? 'csv' : 'txt';
    message.attachments = [
      {
        content: Buffer.from(data).toString('base64'),
        filename: `data.${extension}`,
        type,
        disposition: 'attachment'
      }
    ];
  }

  return sgMail.send(message);
};

module.exports = {
  email
};
