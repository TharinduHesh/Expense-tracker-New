const { FirebaseService } = require('./firebaseService');
const { db } = require('../config/firebase');

class TransactionService extends FirebaseService {
  constructor() {
    super('transactions');
  }

  async getAllByUser(userId, filters = {}) {
    let query = db.collection(this.collection).where('userId', '==', userId);
    
    if (filters.type) {
      query = query.where('type', '==', filters.type);
    }
    
    if (filters.categoryId) {
      query = query.where('categoryId', '==', filters.categoryId);
    }
    
    if (filters.accountId) {
      query = query.where('accountId', '==', filters.accountId);
    }
    
    if (filters.startDate || filters.endDate) {
      if (filters.startDate) {
        query = query.where('date', '>=', new Date(filters.startDate));
      }
      if (filters.endDate) {
        query = query.where('date', '<=', new Date(filters.endDate));
      }
    }
    
    if (filters.minAmount) {
      query = query.where('amount', '>=', parseFloat(filters.minAmount));
    }
    
    if (filters.maxAmount) {
      query = query.where('amount', '<=', parseFloat(filters.maxAmount));
    }
    
    // Order by date
    const orderBy = filters.sortBy || '-date';
    const [field, direction] = orderBy.startsWith('-') 
      ? [orderBy.substring(1), 'desc'] 
      : [orderBy, 'asc'];
    query = query.orderBy(field, direction);
    
    // Limit
    const limit = parseInt(filters.limit) || 50;
    query = query.limit(limit);
    
    const snapshot = await query.get();
    let results = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().date?.toDate ? doc.data().date.toDate() : new Date(doc.data().date),
    }));
    
    // Search filter (Firestore doesn't support LIKE, so we filter in memory)
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      results = results.filter(t => 
        t.description?.toLowerCase().includes(searchLower) ||
        t.notes?.toLowerCase().includes(searchLower) ||
        JSON.stringify(t.tags || []).toLowerCase().includes(searchLower)
      );
    }
    
    return results;
  }

  async getSummary(userId, filters = {}) {
    const transactions = await this.getAllByUser(userId, filters);
    
    const summary = {
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
      transactionCount: transactions.length,
    };
    
    transactions.forEach(t => {
      if (t.type === 'income') {
        summary.totalIncome += t.amount;
      } else if (t.type === 'expense') {
        summary.totalExpense += t.amount;
      }
    });
    
    summary.balance = summary.totalIncome - summary.totalExpense;
    
    return summary;
  }

  async create(data) {
    return super.create({
      ...data,
      date: data.date ? new Date(data.date) : new Date(),
      tags: Array.isArray(data.tags) ? data.tags : (data.tags ? JSON.parse(data.tags) : []),
    });
  }
}

module.exports = new TransactionService();
