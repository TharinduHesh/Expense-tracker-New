const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const accountService = require('../services/accountService');
const transactionService = require('../services/transactionService');
const { setDefaultUser } = require('../middleware/defaultUser');
const { validateRequest } = require('../utils/validators');

// @route   GET /api/accounts
// @desc    Get all accounts
// @access  Private
router.get('/', setDefaultUser, async (req, res, next) => {
  try {
    const { isActive } = req.query;
    const filters = { isActive };
    const accounts = await accountService.getAllByUser(req.user.id, filters);

    res.json({
      success: true,
      data: accounts,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/accounts/summary
// @desc    Get accounts summary (assets, liabilities, total)
// @access  Private
router.get('/summary', setDefaultUser, async (req, res, next) => {
  try {
    const summary = await accountService.getSummary(req.user.id);

    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/accounts
// @desc    Create new account
// @access  Private
router.post('/', setDefaultUser, [
  body('name').trim().notEmpty().withMessage('Account name is required'),
  body('type').isIn(['cash', 'bank', 'credit_card', 'wallet', 'savings', 'investment']),
  body('accountType').isIn(['asset', 'liability']),
  validateRequest,
], async (req, res, next) => {
  try {
    const { name, type, accountType, balance, creditLimit, icon, color, currency, isDefault, notes } = req.body;

    const account = await accountService.create({
      userId: req.user.id,
      name,
      type,
      accountType,
      balance: balance || 0,
      creditLimit: creditLimit || 0,
      icon,
      color,
      currency: currency || 'USD',
      isDefault: isDefault || false,
      notes,
    });

    res.status(201).json({
      success: true,
      data: account,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/accounts/:id
// @desc    Update account
// @access  Private
router.put('/:id', setDefaultUser, async (req, res, next) => {
  try {
    const account = await accountService.getById(req.params.id);

    if (!account || account.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Account not found',
      });
    }

    const { name, type, accountType, creditLimit, icon, color, currency, isDefault, notes, isActive } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (type) updateData.type = type;
    if (accountType) updateData.accountType = accountType;
    if (creditLimit !== undefined) updateData.creditLimit = creditLimit;
    if (icon) updateData.icon = icon;
    if (color) updateData.color = color;
    if (currency) updateData.currency = currency;
    if (isDefault !== undefined) updateData.isDefault = isDefault;
    if (notes !== undefined) updateData.notes = notes;
    if (isActive !== undefined) updateData.isActive = isActive;

    const updatedAccount = await accountService.update(req.params.id, updateData);

    res.json({
      success: true,
      data: updatedAccount,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/accounts/:id
// @desc    Delete account
// @access  Private
router.delete('/:id', setDefaultUser, async (req, res, next) => {
  try {
    const account = await accountService.getById(req.params.id);

    if (!account || account.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Account not found',
      });
    }

    // Check if account has transactions
    const transactions = await transactionService.getAllByUser(req.user.id, {
      accountId: account.id,
    });

    if (transactions.length > 0) {
      // Soft delete
      await accountService.update(req.params.id, { isActive: false });
    } else {
      // Hard delete
      await accountService.delete(req.params.id);
    }

    res.json({
      success: true,
      message: 'Account deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/accounts/transfer
// @desc    Transfer money between accounts
// @access  Private
router.post('/transfer', setDefaultUser, [
  body('fromAccount').notEmpty().withMessage('From account is required'),
  body('toAccount').notEmpty().withMessage('To account is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  validateRequest,
], async (req, res, next) => {
  try {
    const { fromAccount, toAccount, amount, date, description, notes } = req.body;

    // Verify both accounts exist and belong to user
    const [from, to] = await Promise.all([
      accountService.getById(fromAccount),
      accountService.getById(toAccount),
    ]);

    if (!from || !to || from.userId !== req.user.id || to.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'One or both accounts not found',
      });
    }

    // Create two transactions: expense from source, income to destination
    const [expenseTransaction, incomeTransaction] = await Promise.all([
      transactionService.create({
        userId: req.user.id,
        type: 'expense',
        amount: parseFloat(amount),
        accountId: fromAccount,
        categoryId: null,
        description: description || `Transfer to ${to.name}`,
        date: date || new Date(),
        notes: notes || 'Transfer transaction',
        tags: ['transfer'],
      }),
      transactionService.create({
        userId: req.user.id,
        type: 'income',
        amount: parseFloat(amount),
        accountId: toAccount,
        categoryId: null,
        description: description || `Transfer from ${from.name}`,
        date: date || new Date(),
        notes: notes || 'Transfer transaction',
        tags: ['transfer'],
      }),
    ]);

    res.status(201).json({
      success: true,
      data: {
        from: expenseTransaction,
        to: incomeTransaction,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
