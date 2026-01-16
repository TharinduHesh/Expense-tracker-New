const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// Send budget alert email
exports.sendBudgetAlert = async (user, budget, spent, percentage) => {
  if (!user.emailNotifications) return;

  try {
    const transporter = createTransporter();

    const status = percentage > 100 ? 'exceeded' : 'reached';
    const color = percentage > 100 ? '#ef4444' : '#f59e0b';

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: `⚠️ Budget Alert: ${budget.category.name} ${status}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: ${color};">Budget Alert</h2>
          <p>Hello ${user.name},</p>
          <p>Your budget for <strong>${budget.category.name}</strong> has ${status} the threshold.</p>
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Budget:</strong> ${user.currency} ${budget.amount}</p>
            <p><strong>Spent:</strong> ${user.currency} ${spent.toFixed(2)}</p>
            <p><strong>Remaining:</strong> ${user.currency} ${(budget.amount - spent).toFixed(2)}</p>
            <p><strong>Percentage:</strong> ${percentage.toFixed(1)}%</p>
          </div>
          <p>Consider reviewing your spending in this category.</p>
          <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
            You received this email because you have budget alerts enabled in your Expense Tracker account.
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Budget alert sent to ${user.email}`);
  } catch (error) {
    console.error('❌ Error sending budget alert:', error);
  }
};

// Send welcome email
exports.sendWelcomeEmail = async (user) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: '🎉 Welcome to Expense Tracker!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #3b82f6;">Welcome to Expense Tracker!</h2>
          <p>Hello ${user.name},</p>
          <p>Thank you for joining Expense Tracker. We're excited to help you manage your finances better.</p>
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3>Get Started:</h3>
            <ul>
              <li>Add your first transaction</li>
              <li>Create custom categories</li>
              <li>Set monthly budgets</li>
              <li>View analytics and insights</li>
            </ul>
          </div>
          <p>Happy tracking!</p>
          <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
            The Expense Tracker Team
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Welcome email sent to ${user.email}`);
  } catch (error) {
    console.error('❌ Error sending welcome email:', error);
  }
};
