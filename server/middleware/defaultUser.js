// Middleware to set a default user for all requests (no authentication required)
exports.setDefaultUser = async (req, res, next) => {
  try {
    // Create a mock user object with a fixed ID
    // This allows the app to work without authentication
    const defaultUserId = '000000000000000000000000';
    
    req.user = {
      _id: defaultUserId,
      id: defaultUserId,
      name: 'Default User',
      email: 'default@expensetracker.com',
      currency: 'USD',
      budgetAlerts: false,
      emailNotifications: false,
    };
    
    next();
  } catch (error) {
    // If there's an error, continue without authentication
    console.error('Error setting default user:', error);
    next();
  }
};
