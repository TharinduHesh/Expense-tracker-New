const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const recurringTransactionService = require('../services/recurringTransactionService');
const categoryService = require('../services/categoryService');
const { setDefaultUser } = require('../middleware/defaultUser');
const { validateRequest } = require('../utils/validators');

// @route   GET /api/recurring
// @desc    Get all recurring transactions
// @access  Private
router.get('/', setDefaultUser, async (req, res, next) => {
  try {
    const { isActive } = req.query;
    
    const filters = { isActive };
    const recurring = await recurringTransactionService.getAllByUser(req.user.id, filters);
    
    // Get categories for recurring transactions
    const recurringWithCategory = await Promise.all(
      recurring.map(async (item) => {
        if (item.categoryId) {
          const category = await categoryService.getById(item.categoryId);
          return {
            ...item,
            Category: category ? {
              name: category.name,
              icon: category.icon,
              color: category.color,
            } : null,
          };
        }
        return { ...item, Category: null };
      })
    );

    res.json({
      success: true,
      data: recurringWithCategory,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/recurring
// @desc    Create new recurring transaction
// @access  Private
router.post('/', setDefaultUser, [
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('category').notEmpty().withMessage('Category is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('frequency').isIn(['daily', 'weekly', 'monthly', 'yearly']).withMessage('Invalid frequency'),
], validateRequest, async (req, res, next) => {
  try {
    const {
      type,
      amount,
      category,
      description,
      frequency,
      startDate,
      endDate,
      dayOfMonth,
      dayOfWeek,
    } = req.body;

    // Calculate next due date
    const start = new Date(startDate || Date.now());
    let nextDue = new Date(start);

    if (frequency === 'monthly' && dayOfMonth) {
      nextDue.setDate(dayOfMonth);
      if (nextDue < start) {
        nextDue.setMonth(nextDue.getMonth() + 1);
      }
    } else if (frequency === 'weekly' && dayOfWeek !== undefined) {
      const daysUntilTarget = (dayOfWeek - nextDue.getDay() + 7) % 7;
      nextDue.setDate(nextDue.getDate() + daysUntilTarget);
    }

    const recurring = await recurringTransactionService.create({
      userId: req.user.id,
      type,
      amount: parseFloat(amount),
      categoryId: category,
      description,
      frequency,
      startDate: start,
      endDate: endDate ? new Date(endDate) : null,
      nextDueDate: nextDue,
      dayOfMonth,
      dayOfWeek,
    });

    // Get category for response
    const categoryData = await categoryService.getById(category);
    recurring.Category = categoryData ? {
      name: categoryData.name,
      icon: categoryData.icon,
      color: categoryData.color,
    } : null;

    res.status(201).json({
      success: true,
      data: recurring,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/recurring/:id
// @desc    Update recurring transaction
// @access  Private
router.put('/:id', setDefaultUser, async (req, res, next) => {
  try {
    const recurring = await recurringTransactionService.getById(req.params.id);

    if (!recurring || recurring.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Recurring transaction not found',
      });
    }

    const { amount, description, isActive, endDate } = req.body;

    const updateData = {};
    if (amount) updateData.amount = parseFloat(amount);
    if (description) updateData.description = description;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (endDate !== undefined) updateData.endDate = endDate ? new Date(endDate) : null;

    const updatedRecurring = await recurringTransactionService.update(req.params.id, updateData);

    // Get category for response
    if (updatedRecurring.categoryId) {
      const categoryData = await categoryService.getById(updatedRecurring.categoryId);
      updatedRecurring.Category = categoryData ? {
        name: categoryData.name,
        icon: categoryData.icon,
        color: categoryData.color,
      } : null;
    }

    res.json({
      success: true,
      data: updatedRecurring,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/recurring/:id
// @desc    Delete recurring transaction
// @access  Private
router.delete('/:id', setDefaultUser, async (req, res, next) => {
  try {
    const recurring = await recurringTransactionService.getById(req.params.id);

    if (!recurring || recurring.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Recurring transaction not found',
      });
    }

    await recurringTransactionService.delete(req.params.id);

    res.json({
      success: true,
      message: 'Recurring transaction deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
