const twilio = require('twilio');

const sendContactMessage = async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'Please provide all fields' });
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  
  if (!accountSid || !authToken) {
      console.error('Twilio credentials not configured in environment variables.');
      return res.status(500).json({ success: false, message: 'Server configuration error' });
  }

  const client = twilio(accountSid, authToken);

  const text = `*New Contact Us Message*\n\n*Name:* ${name}\n*Email:* ${email}\n*Message:* ${message}`;

  try {
    await client.messages.create({
      body: text,
      from: 'whatsapp:+14155238886', // Default Twilio Sandbox number
      to: 'whatsapp:+919704637394'
    });
    
    res.status(200).json({ success: true, message: 'WhatsApp message sent successfully' });
  } catch (error) {
    console.error('Error sending Twilio WhatsApp message:', error);
    res.status(500).json({ success: false, message: 'Failed to send WhatsApp message' });
  }
};

module.exports = {
  sendContactMessage
};
