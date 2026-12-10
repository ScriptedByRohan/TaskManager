import nodemailer from "nodemailer";
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
export const sendVerificationEmail = async (email, otp) => {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Verify Your Task Manager Account",

        html: `
            <h2>Welcome to Task Manager!</h2>

            <p>Your email verification code is:</p>

            <h1>${otp}</h1>

            <p>This code expires in 10 minutes.</p>

            <p>If you did not request this, ignore this email.</p>
        `
    });
};

export default transporter;
