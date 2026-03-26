require('dotenv').config({ path: './.env' });
const { sendEmail } = require('./utils/emailService');

async function testEmail() {
    console.log("Testing NodeMailer with EMAIL_USER:", process.env.EMAIL_USER);
    // Use the admin email as the recipient for the test
    const testToEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;

    console.log(`Attempting to send test email to ${testToEmail}...`);
    try {
        const result = await sendEmail(
            testToEmail,
            "TMS Test Email Delivery",
            "This is a test text body verifying nodemailer works.",
            "<h1>TMS Test</h1><p>This is a test HTML body verifying NodeMailer works!</p>"
        );
        console.log("Result:", result);
    } catch (e) {
        console.error("Caught error:", e);
    }
}

testEmail();
