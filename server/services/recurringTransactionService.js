const { FirebaseService } = require('./firebaseService');
const { db } = require('../config/firebase');

class RecurringTransactionService extends FirebaseService {
  constructor() {
    super('recurring_transactions');
  }

  async getAllByUser(userId, filters = {}) {
    let query = db.collection(this.collection).where('userId', '==', userId);
    
    if (filters.isActive !== undefined) {
      query = query.where('isActive', '==', filters.isActive === 'true');
    }
    
    query = query.orderBy('nextDueDate', 'asc');
    
    const snapshot = await query.get();
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      startDate: doc.data().startDate?.toDate ? doc.data().startDate.toDate() : new Date(doc.data().startDate),
      endDate: doc.data().endDate?.toDate ? doc.data().endDate.toDate() : (doc.data().endDate ? new Date(doc.data().endDate) : null),
      nextDueDate: doc.data().nextDueDate?.toDate ? doc.data().nextDueDate.toDate() : new Date(doc.data().nextDueDate),
      lastProcessed: doc.data().lastProcessed?.toDate ? doc.data().lastProcessed.toDate() : (doc.data().lastProcessed ? new Date(doc.data().lastProcessed) : null),
    }));
  }

  async create(data) {
    return super.create({
      ...data,
      startDate: data.startDate ? new Date(data.startDate) : new Date(),
      endDate: data.endDate ? new Date(data.endDate) : null,
      nextDueDate: data.nextDueDate ? new Date(data.nextDueDate) : new Date(),
      isActive: data.isActive !== undefined ? data.isActive : true,
    });
  }
}

module.exports = new RecurringTransactionService();
