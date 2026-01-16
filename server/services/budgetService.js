const { FirebaseService } = require('./firebaseService');
const { db } = require('../config/firebase');
const transactionService = require('./transactionService');

class BudgetService extends FirebaseService {
  constructor() {
    super('budgets');
  }

  async getAllByUser(userId, filters = {}) {
    let query = db.collection(this.collection).where('userId', '==', userId);
    
    if (filters.isActive !== undefined) {
      query = query.where('isActive', '==', filters.isActive === 'true');
    }
    
    query = query.orderBy('createdAt', 'desc');
    
    const snapshot = await query.get();
    const budgets = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      startDate: doc.data().startDate?.toDate ? doc.data().startDate.toDate() : new Date(doc.data().startDate),
      endDate: doc.data().endDate?.toDate ? doc.data().endDate.toDate() : new Date(doc.data().endDate),
    }));
    
    // Get categories for budgets
    const budgetsWithCategory = await Promise.all(
      budgets.map(async (budget) => {
        const categoryDoc = await db.collection('categories').doc(budget.categoryId).get();
        const category = categoryDoc.exists ? { id: categoryDoc.id, ...categoryDoc.data() } : null;
        
        // Calculate spent amount
        const transactions = await transactionService.getAllByUser(userId, {
          categoryId: budget.categoryId,
          type: 'expense',
          startDate: budget.startDate,
          endDate: budget.endDate,
        });
        
        const spent = transactions.reduce((sum, t) => sum + t.amount, 0);
        const percentage = (spent / budget.amount) * 100;
        
        return {
          ...budget,
          category: category ? {
            name: category.name,
            icon: category.icon,
            color: category.color,
          } : null,
          spent,
          remaining: budget.amount - spent,
          percentage: Math.round(percentage * 100) / 100,
        };
      })
    );
    
    return budgetsWithCategory;
  }

  async create(data) {
    return super.create({
      ...data,
      startDate: data.startDate ? new Date(data.startDate) : new Date(),
      endDate: data.endDate ? new Date(data.endDate) : new Date(),
      period: data.period || 'monthly',
      alertThreshold: data.alertThreshold || 80,
      alertSent: false,
      isActive: data.isActive !== undefined ? data.isActive : true,
    });
  }
}

module.exports = new BudgetService();
