import nodemailer from 'nodemailer';

/**
 * Utility function to send emails
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} text - Email body content
 */
export const sendEmail = async (to, subject, text) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // Note: Use App Password, not your regular Gmail password
      },
    });

    const info = await transporter.sendMail({
      from: `"QuizVerse" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: subject,
      text: text,
    });

    console.log("Email sent successfully: %s", info.messageId);
    return info;
  } catch (error) {
    console.error("Error sending email: ", error);
    throw error;
  }
};