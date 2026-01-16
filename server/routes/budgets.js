const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const budgetService = require('../services/budgetService');
const { setDefaultUser } = require('../middleware/defaultUser');
const { validateRequest } = require('../utils/validators');

// @route   GET /api/budgets
// @desc    Get all budgets
// @access  Private
router.get('/', setDefaultUser, async (req, res, next) => {
  try {
    const { isActive } = req.query;
    
    const filters = { isActive };
    const budgets = await budgetService.getAllByUser(req.user.id, filters);

    res.json({
      success: true,
      data: budgets,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/budgets
// @desc    Create new budget
// @access  Private
router.post('/', setDefaultUser, [
  body('category').notEmpty().withMessage('Category is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('period').isIn(['daily', 'weekly', 'monthly', 'yearly']).withMessage('Invalid period'),
], validateRequest, async (req, res, next) => {
  try {
    const { category, amount, period, startDate, endDate, alertThreshold } = req.body;

    const budget = await budgetService.create({
      userId: req.user.id,
      categoryId: category,
      amount: parseFloat(amount),
      period: period || 'monthly',
      startDate: startDate || new Date(),
      endDate: endDate || new Date(),
      alertThreshold: alertThreshold || 80,
    });

    // Get category for response
    const budgetsWithCategory = await budgetService.getAllByUser(req.user.id, {});
    const createdBudget = budgetsWithCategory.find(b => b.id === budget.id);

    res.status(201).json({
      success: true,
      data: createdBudget || budget,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/budgets/:id
// @desc    Update budget
// @access  Private
router.put('/:id', setDefaultUser, async (req, res, next) => {
  try {
    const budget = await budgetService.getById(req.params.id);

    if (!budget || budget.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    const { amount, alertThreshold, isActive } = req.body;

    const updateData = {};
    if (amount) updateData.amount = parseFloat(amount);
    if (alertThreshold !== undefined) updateData.alertThreshold = alertThreshold;
    if (isActive !== undefined) updateData.isActive = isActive;

    const updatedBudget = await budgetService.update(req.params.id, updateData);

    res.json({
      success: true,
      data: updatedBudget,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/budgets/:id
// @desc    Delete budget
// @access  Private
router.delete('/:id', setDefaultUser, async (req, res, next) => {
  try {
    const budget = await budgetService.getById(req.params.id);

    if (!budget || budget.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    await budgetService.delete(req.params.id);

    res.json({
      success: true,
      message: 'Budget deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/budgets/check/:categoryId
// @desc    Check budget status for a category
// @access  Private
router.get('/check/:categoryId', setDefaultUser, async (req, res, next) => {
  try {
    const budgets = await budgetService.getAllByUser(req.user.id, { isActive: true });
    const budget = budgets.find(b => 
      b.categoryId === req.params.categoryId &&
      b.startDate <= new Date() &&
      b.endDate >= new Date()
    );

    if (!budget) {
      return res.json({
        success: true,
        hasBudget: false,
      });
    }

    res.json({
      success: true,
      hasBudget: true,
      budget: {
        ...budget,
        isOverBudget: budget.percentage > 100,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
