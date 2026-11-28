const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.email_user,
        pass: process.env.email_pass,
    },
});


transporter.verify((error, success) => {
    if (error) {
        console.log("Gmail connection failed:", error);
    } else {
        console.log("Gmail server is ready to send emails!");
    }
});


const sendEmail = async ({ to, subject, html }) => {

    try {
        const mailOptions = {
            from: `"InterviewIQ AI" <${process.env.email_user}>`,
            to,
            subject,
            html,
        };

        const info = await transporter.sendMail(mailOptions);

        console.log("Email sent:", info.messageId);

        return info;

    } catch (error) {
        console.error("Email sending failed:", error);
        throw new Error("Unable to send email");
    }
};

module.exports = { sendEmail };