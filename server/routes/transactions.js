const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const transactionService = require('../services/transactionService');
const categoryService = require('../services/categoryService');
const { setDefaultUser } = require('../middleware/defaultUser');
const { validateRequest } = require('../utils/validators');
const { db } = require('../config/firebase');

// @route   GET /api/transactions
// @desc    Get all transactions with filters
// @access  Private
router.get('/', setDefaultUser, async (req, res, next) => {
  try {
    const {
      type,
      category,
      startDate,
      endDate,
      minAmount,
      maxAmount,
      search,
      page = 1,
      limit = 50,
      sortBy = '-date',
    } = req.query;

    const filters = {
      type,
      categoryId: category,
      startDate,
      endDate,
      minAmount,
      maxAmount,
      search,
      sortBy,
      limit: parseInt(limit),
    };

    const transactions = await transactionService.getAllByUser(req.user.id, filters);
    
    // Get categories for transactions
    const transactionsWithCategory = await Promise.all(
      transactions.map(async (transaction) => {
        if (transaction.categoryId) {
          const category = await categoryService.getById(transaction.categoryId);
          return {
            ...transaction,
            Category: category ? {
              name: category.name,
              icon: category.icon,
              color: category.color,
            } : null,
          };
        }
        return { ...transaction, Category: null };
      })
    );

    // Pagination
    const total = transactionsWithCategory.length;
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const paginatedTransactions = transactionsWithCategory.slice(startIndex, startIndex + parseInt(limit));

    res.json({
      success: true,
      data: paginatedTransactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/transactions/:id
// @desc    Get single transaction
// @access  Private
router.get('/:id', setDefaultUser, async (req, res, next) => {
  try {
    const transaction = await transactionService.getById(req.params.id);

    if (!transaction || transaction.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    // Get category if exists
    if (transaction.categoryId) {
      const category = await categoryService.getById(transaction.categoryId);
      transaction.Category = category;
    }

    res.json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/transactions
// @desc    Create new transaction
// @access  Private
router.post('/', setDefaultUser, [
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('category').notEmpty().withMessage('Category is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
], validateRequest, async (req, res, next) => {
  try {
    const { type, amount, category, description, date, paymentMethod, tags, notes, accountId } = req.body;

    // Verify category exists
    const categoryExists = await categoryService.getById(category);
    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    const transaction = await transactionService.create({
      userId: req.user.id,
      type,
      amount: parseFloat(amount),
      categoryId: category,
      accountId: accountId || null,
      description,
      date: date || new Date(),
      currency: req.user.currency || 'USD',
      paymentMethod: paymentMethod || 'cash',
      tags: tags || [],
      notes: notes || null,
    });

    // Get category for response
    const categoryData = await categoryService.getById(category);
    transaction.Category = categoryData ? {
      name: categoryData.name,
      icon: categoryData.icon,
      color: categoryData.color,
    } : null;

    res.status(201).json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/transactions/:id
// @desc    Update transaction
// @access  Private
router.put('/:id', setDefaultUser, async (req, res, next) => {
  try {
    const transaction = await transactionService.getById(req.params.id);

    if (!transaction || transaction.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    const { type, amount, category, description, date, paymentMethod, tags, notes, accountId } = req.body;

    const updateData = {};
    if (type) updateData.type = type;
    if (amount) updateData.amount = parseFloat(amount);
    if (category) updateData.categoryId = category;
    if (description) updateData.description = description;
    if (date) updateData.date = new Date(date);
    if (paymentMethod) updateData.paymentMethod = paymentMethod;
    if (tags) updateData.tags = Array.isArray(tags) ? tags : JSON.parse(tags);
    if (notes !== undefined) updateData.notes = notes;
    if (accountId !== undefined) updateData.accountId = accountId;

    const updatedTransaction = await transactionService.update(req.params.id, updateData);

    // Get category for response
    if (updatedTransaction.categoryId) {
      const categoryData = await categoryService.getById(updatedTransaction.categoryId);
      updatedTransaction.Category = categoryData ? {
        name: categoryData.name,
        icon: categoryData.icon,
        color: categoryData.color,
      } : null;
    }

    res.json({
      success: true,
      data: updatedTransaction,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/transactions/:id
// @desc    Delete transaction
// @access  Private
router.delete('/:id', setDefaultUser, async (req, res, next) => {
  try {
    const transaction = await transactionService.getById(req.params.id);

    if (!transaction || transaction.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    await transactionService.delete(req.params.id);

    res.json({
      success: true,
      message: 'Transaction deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/transactions/stats/summary
// @desc    Get transaction summary
// @access  Private
router.get('/stats/summary', setDefaultUser, async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    
    const filters = {};
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;

    const summary = await transactionService.getSummary(req.user.id, filters);

    res.json({
      success: true,
      data: {
        income: summary.totalIncome,
        expense: summary.totalExpense,
        balance: summary.balance,
        incomeCount: summary.transactionCount,
        expenseCount: summary.transactionCount,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
