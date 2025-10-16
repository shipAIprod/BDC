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
    const timestamp = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    message.attachments = [
      {
        content: Buffer.from(data).toString('base64'),
        filename: `poll_export_${timestamp}.${extension}`,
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
