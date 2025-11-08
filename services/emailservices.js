// services/emailService.js
const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail', // Use your preferred service or 'smtp'
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

async function sendLeaveStatusEmail(recipientEmail, status, startDate, endDate) {
    const subject = status === 'Approved' 
        ? '✅ Your Leave Request Has Been Approved!' 
        : '❌ Your Leave Request Has Been Declined.';
    
    const htmlContent = status === 'Approved' 
        ? `
            <h1>Great News!</h1>
            <p>Your leave request from **${startDate}** to **${endDate}** has been officially **APPROVED** by your manager.</p>
            <p>You have ${status} total leaves remaining (this will update shortly).</p>
            <p>Happy time off!</p>
        `
        : `
            <h1>Update on Your Leave Request</h1>
            <p>Your leave request from **${startDate}** to **${endDate}** has been **DECLINED** by your manager.</p>
            <p>Please contact your manager for further details.</p>
        `;

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: recipientEmail,
        subject: subject,
        html: htmlContent
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Email sent successfully to ${recipientEmail} with status: ${status}`);
    } catch (error) {
        console.error(`Error sending email to ${recipientEmail}:`, error);
    }
}

module.exports = { sendLeaveStatusEmail };