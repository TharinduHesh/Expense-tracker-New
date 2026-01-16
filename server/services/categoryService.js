const { FirebaseService } = require('./firebaseService');
const { db } = require('../config/firebase');

class CategoryService extends FirebaseService {
  constructor() {
    super('categories');
  }

  async getAllByUser(userId, filters = {}) {
    let query = db.collection(this.collection);
    
    // Get user's categories or default categories
    const userCategories = await db.collection(this.collection)
      .where('userId', '==', userId)
      .get();
    
    const defaultCategories = await db.collection(this.collection)
      .where('isDefault', '==', true)
      .get();
    
    let results = [];
    
    // Combine user and default categories
    userCategories.docs.forEach(doc => {
      results.push({ id: doc.id, ...doc.data() });
    });
    
    defaultCategories.docs.forEach(doc => {
      // Avoid duplicates
      if (!results.find(r => r.id === doc.id)) {
        results.push({ id: doc.id, ...doc.data() });
      }
    });
    
    // Filter by type if provided
    if (filters.type) {
      results = results.filter(c => c.type === filters.type);
    }
    
    // Sort by name
    results.sort((a, b) => a.name.localeCompare(b.name));
    
    return results;
  }

  async create(data) {
    return super.create({
      ...data,
      icon: data.icon || '💰',
      color: data.color || '#3b82f6',
      isDefault: data.isDefault || false,
    });
  }
}

module.exports = new CategoryService();
