const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const email = ({ to, subject, body, attachment, attachments, headers }) => {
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

  // Handle multiple attachments (for ranking polls)
  if (attachments && Array.isArray(attachments)) {
    message.attachments = attachments.map(att => ({
      content: Buffer.from(att.data).toString('base64'),
      filename: att.filename || `attachment_${Date.now()}.csv`,
      type: att.type || 'text/csv',
      disposition: 'attachment'
    }));
  }
  // Handle single attachment (backward compatibility)
  else if (attachment && attachment.data && attachment.type) {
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
