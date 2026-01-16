const { FirebaseService } = require('./firebaseService');
const { db } = require('../config/firebase');
const transactionService = require('./transactionService');

class AccountService extends FirebaseService {
  constructor() {
    super('accounts');
  }

  async getAllByUser(userId, filters = {}) {
    let query = db.collection(this.collection).where('userId', '==', userId);
    
    if (filters.isActive !== undefined) {
      query = query.where('isActive', '==', filters.isActive === 'true');
    }
    
    query = query.orderBy('accountType', 'asc').orderBy('name', 'asc');
    
    const snapshot = await query.get();
    const accounts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    
    // Calculate balances from transactions
    const accountsWithBalance = await Promise.all(
      accounts.map(async (account) => {
        const transactions = await transactionService.getAllByUser(userId, {
          accountId: account.id,
        });
        
        let calculatedBalance = 0;
        transactions.forEach(transaction => {
          if (transaction.type === 'income') {
            calculatedBalance += transaction.amount;
          } else if (transaction.type === 'expense') {
            calculatedBalance -= transaction.amount;
          }
        });
        
        return {
          ...account,
          calculatedBalance,
        };
      })
    );
    
    return accountsWithBalance;
  }

  async getSummary(userId) {
    const accounts = await this.getAllByUser(userId, { isActive: true });
    
    let totalAssets = 0;
    let totalLiabilities = 0;
    
    accounts.forEach(account => {
      if (account.accountType === 'asset') {
        totalAssets += account.calculatedBalance || 0;
      } else {
        totalLiabilities += Math.abs(account.calculatedBalance || 0);
      }
    });
    
    return {
      assets: totalAssets,
      liabilities: totalLiabilities,
      netWorth: totalAssets - totalLiabilities,
    };
  }

  async create(data) {
    return super.create({
      ...data,
      balance: data.balance || 0,
      creditLimit: data.creditLimit || 0,
      icon: data.icon || '💳',
      color: data.color || '#3B82F6',
      currency: data.currency || 'USD',
      isActive: data.isActive !== undefined ? data.isActive : true,
      isDefault: data.isDefault || false,
    });
  }
}

module.exports = new AccountService();
