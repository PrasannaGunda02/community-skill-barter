const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  let transporter;

  // Use user-provided SMTP configs if available
  if (process.env.SMTP_EMAIL && process.env.SMTP_PASSWORD) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 465,
      secure: true, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  } else {
    // Dynamically create a testing account using Ethereal email
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: testAccount.user, // generated ethereal user
        pass: testAccount.pass, // generated ethereal password
      },
    });
    console.log('[DEVELOPMENT] Using generated Ethereal email account for testing.');
  }

  const message = {
    from: `${process.env.FROM_NAME || 'SkillBarter'} <${process.env.FROM_EMAIL || 'noreply@skillbarter.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
  };

  try {
    const info = await transporter.sendMail(message);
    console.log('Message sent: %s', info.messageId);
    
    // Log the preview URL so the user can easily see the OTP text
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log('==================================================');
      console.log('📧 Ethereal Preview URL (Click to view your OTP email):');
      console.log(previewUrl);
      console.log('==================================================');
    }
  } catch (err) {
    console.error('Email sending failed:', err.message);
  }
};

module.exports = sendEmail;
