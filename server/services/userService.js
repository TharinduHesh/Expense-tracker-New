const { FirebaseService } = require('./firebaseService');
const bcrypt = require('bcryptjs');

class UserService extends FirebaseService {
  constructor() {
    super('users');
  }

  async create(data) {
    // Hash password if provided
    if (data.password) {
      const salt = await bcrypt.genSalt(10);
      data.password = await bcrypt.hash(data.password, salt);
    }
    
    return super.create({
      ...data,
      role: data.role || 'user',
      currency: data.currency || 'USD',
      theme: data.theme || 'system',
      emailNotifications: data.emailNotifications !== undefined ? data.emailNotifications : true,
      budgetAlerts: data.budgetAlerts !== undefined ? data.budgetAlerts : true,
      monthlyBudget: data.monthlyBudget || 0,
    });
  }

  async update(id, data) {
    // Hash password if provided
    if (data.password) {
      const salt = await bcrypt.genSalt(10);
      data.password = await bcrypt.hash(data.password, salt);
    }
    
    return super.update(id, data);
  }

  async findByEmail(email) {
    const { db } = require('../config/firebase');
    const snapshot = await db.collection(this.collection)
      .where('email', '==', email)
      .limit(1)
      .get();
    
    if (snapshot.empty) return null;
    const doc = snapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data(),
    };
  }

  async comparePassword(user, candidatePassword) {
    if (!user.password) return false;
    return await bcrypt.compare(candidatePassword, user.password);
  }
}

module.exports = new UserService();
