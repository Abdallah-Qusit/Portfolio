const Message = require('../models/Message');
const nodemailer = require('nodemailer');

exports.sendMessage = async (req, res, next) => {
  try {
    const { name, email, subject, body } = req.body;

    if (!name || !email || !subject || !body) {
      return res.status(400).json({ success: false, message: 'Please provide all fields' });
    }

    // Save to database
    const message = await Message.create(req.body);

    // Send email using Nodemailer if configured
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
          }
        });

        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: process.env.EMAIL_TO || process.env.EMAIL_USER,
          replyTo: email,
          subject: `Portfolio Contact: ${subject}`,
          text: `You have a new message from your portfolio site:\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${body}`
        };

        await transporter.sendMail(mailOptions);
      } catch (err) {
        console.error('Email sending failed, but message saved to DB', err);
        if (err.code === 'EAUTH') {
          console.error(
            '\n========================================================================\n' +
            'GMAIL AUTHENTICATION ERROR (EAUTH):\n' +
            'Your EMAIL_USER or EMAIL_PASS in the backend .env file is incorrect.\n' +
            'Since Google disabled "Less Secure Apps", you MUST use an App Password.\n' +
            'To generate a new App Password:\n' +
            '  1. Go to your Google Account (https://myaccount.google.com)\n' +
            '  2. Go to Security and enable "2-Step Verification"\n' +
            '  3. Search for "App passwords" and create one named "Portfolio"\n' +
            '  4. Copy the 16-character code (without spaces) into backend/.env: EMAIL_PASS=...\n' +
            '========================================================================\n'
          );
        }
      }
    }

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
};

exports.getMessages = async (req, res, next) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: messages.length, data: messages });
  } catch (error) { next(error); }
};

exports.markAsRead = async (req, res, next) => {
  try {
    const message = await Message.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
    if (!message) return res.status(404).json({ success: false, message: 'Message not found' });
    res.status(200).json({ success: true, data: message });
  } catch (error) { next(error); }
};

exports.deleteMessage = async (req, res, next) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.id);
    if (!message) return res.status(404).json({ success: false, message: 'Message not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (error) { next(error); }
};
