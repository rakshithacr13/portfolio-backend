
const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const transporter = {
  sendMail: async ({ to, replyTo, subject, text, html }) => {
    const { data, error } = await resend.emails.send({
      from: "Portfolio Website <onboarding@resend.dev>",
      to,
      replyTo,
      subject,
      text,
      html,
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },
};

module.exports = transporter;
