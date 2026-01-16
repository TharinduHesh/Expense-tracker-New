const recurringTransactionService = require('../services/recurringTransactionService');
const transactionService = require('../services/transactionService');

// Process recurring transactions
exports.processRecurringTransactions = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get all active recurring transactions
    const allRecurring = await recurringTransactionService.getAll({
      where: [
        { field: 'isActive', operator: '==', value: true },
      ],
    });

    // Filter those due today or earlier
    const dueTransactions = allRecurring.filter(recurring => {
      const nextDue = new Date(recurring.nextDueDate);
      nextDue.setHours(0, 0, 0, 0);
      
      if (nextDue > today) return false;
      
      // Check if end date has passed
      if (recurring.endDate) {
        const endDate = new Date(recurring.endDate);
        endDate.setHours(0, 0, 0, 0);
        if (endDate < today) return false;
      }
      
      return true;
    });

    console.log(`Found ${dueTransactions.length} recurring transactions to process`);

    for (const recurring of dueTransactions) {
      try {
        // Create the transaction
        await transactionService.create({
          userId: recurring.userId,
          type: recurring.type,
          amount: recurring.amount,
          categoryId: recurring.categoryId,
          description: `${recurring.description} (Auto)`,
          date: today,
        });

        // Calculate next due date
        const nextDue = new Date(recurring.nextDueDate);

        switch (recurring.frequency) {
          case 'daily':
            nextDue.setDate(nextDue.getDate() + 1);
            break;
          case 'weekly':
            nextDue.setDate(nextDue.getDate() + 7);
            break;
          case 'monthly':
            nextDue.setMonth(nextDue.getMonth() + 1);
            if (recurring.dayOfMonth) {
              nextDue.setDate(recurring.dayOfMonth);
            }
            break;
          case 'yearly':
            nextDue.setFullYear(nextDue.getFullYear() + 1);
            break;
        }

        // Update recurring transaction
        await recurringTransactionService.update(recurring.id, {
          nextDueDate: nextDue,
          lastProcessed: today,
        });

        console.log(`✅ Processed recurring transaction: ${recurring.description}`);
      } catch (error) {
        console.error(`❌ Error processing recurring transaction ${recurring.id}:`, error);
      }
    }

    return dueTransactions.length;
  } catch (error) {
    console.error('❌ Error in recurring transaction processor:', error);
    throw error;
  }
};
