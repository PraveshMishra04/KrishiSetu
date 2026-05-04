const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    // 1. Ek "Transporter" banana (Ye humara digital postman hai)
    const transporter = nodemailer.createTransport({
        service: 'Gmail', // Hum testing ke liye Gmail use karenge
        auth: {
            user: process.env.EMAIL_USER, // Tumhari email ID
            pass: process.env.EMAIL_PASS  // Tumhara App Password (normal password nahi)
        }
    });

    // 2. Email ka format set karna
    const mailOptions = {
        from: `KrishiSetu Support <${process.env.EMAIL_USER}>`,
        to: options.email,
        subject: options.subject,
        text: options.message
    };

    // 3. Email bhej dena
    await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;