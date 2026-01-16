const express = require('express');
const router = express.Router();
const transactionService = require('../services/transactionService');
const categoryService = require('../services/categoryService');
const { setDefaultUser } = require('../middleware/defaultUser');

// @route   GET /api/analytics/overview
// @desc    Get overview analytics
// @access  Private
router.get('/overview', setDefaultUser, async (req, res, next) => {
  try {
    const { period = 'month', startDate, endDate } = req.query;

    // Calculate date range
    let start, end;
    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);
    } else {
      end = new Date();
      start = new Date();
      
      switch (period) {
        case 'week':
          start.setDate(start.getDate() - 7);
          break;
        case 'month':
          start.setMonth(start.getMonth() - 1);
          break;
        case 'year':
          start.setFullYear(start.getFullYear() - 1);
          break;
      }
    }

    // Get transactions
    const transactions = await transactionService.getAllByUser(req.user.id, {
      startDate: start,
      endDate: end,
    });

    // Calculate summary
    const summary = {
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
      transactionCount: transactions.length,
      avgIncome: 0,
      avgExpense: 0,
    };

    let incomeCount = 0;
    let expenseCount = 0;

    transactions.forEach(t => {
      if (t.type === 'income') {
        summary.totalIncome += t.amount;
        incomeCount++;
      } else {
        summary.totalExpense += t.amount;
        expenseCount++;
      }
    });

    summary.balance = summary.totalIncome - summary.totalExpense;
    summary.avgIncome = incomeCount > 0 ? summary.totalIncome / incomeCount : 0;
    summary.avgExpense = expenseCount > 0 ? summary.totalExpense / expenseCount : 0;
    summary.savingsRate = summary.totalIncome > 0 
      ? ((summary.totalIncome - summary.totalExpense) / summary.totalIncome * 100).toFixed(2)
      : 0;

    res.json({
      success: true,
      data: {
        period: { start, end },
        summary,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/analytics/category-breakdown
// @desc    Get spending by category
// @access  Private
router.get('/category-breakdown', setDefaultUser, async (req, res, next) => {
  try {
    const { type = 'expense', startDate, endDate } = req.query;

    const filters = {
      type,
      startDate,
      endDate,
    };

    const transactions = await transactionService.getAllByUser(req.user.id, filters);

    // Group by category
    const categoryMap = {};
    
    for (const transaction of transactions) {
      if (!transaction.categoryId) continue;
      
      const category = await categoryService.getById(transaction.categoryId);
      if (!category) continue;
      
      if (!categoryMap[transaction.categoryId]) {
        categoryMap[transaction.categoryId] = {
          category: {
            id: category.id,
            name: category.name,
            icon: category.icon,
            color: category.color,
          },
          total: 0,
          count: 0,
        };
      }
      
      categoryMap[transaction.categoryId].total += transaction.amount;
      categoryMap[transaction.categoryId].count += 1;
    }

    const breakdown = Object.values(categoryMap);
    const total = breakdown.reduce((sum, item) => sum + item.total, 0);

    const withPercentage = breakdown.map(item => ({
      ...item,
      percentage: total > 0 ? ((item.total / total) * 100).toFixed(2) : 0,
      average: item.count > 0 ? (item.total / item.count).toFixed(2) : 0,
    }));

    res.json({
      success: true,
      data: withPercentage,
      total,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/analytics/trends
// @desc    Get spending trends over time
// @access  Private
router.get('/trends', setDefaultUser, async (req, res, next) => {
  try {
    const { period = 'month', groupBy = 'day' } = req.query;

    // Calculate date range
    const end = new Date();
    const start = new Date();
    
    switch (period) {
      case 'week':
        start.setDate(start.getDate() - 7);
        break;
      case 'month':
        start.setMonth(start.getMonth() - 1);
        break;
      case 'year':
        start.setFullYear(start.getFullYear() - 1);
        break;
    }

    const transactions = await transactionService.getAllByUser(req.user.id, {
      startDate: start,
      endDate: end,
    });

    // Group by date
    const formattedData = {};
    
    transactions.forEach(transaction => {
      const date = new Date(transaction.date);
      let key;
      
      switch (groupBy) {
        case 'day':
          key = date.toISOString().split('T')[0];
          break;
        case 'week':
          const week = getWeekNumber(date);
          key = `${date.getFullYear()}-W${week}`;
          break;
        case 'month':
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          break;
        case 'year':
          key = String(date.getFullYear());
          break;
        default:
          key = date.toISOString().split('T')[0];
      }
      
      if (!formattedData[key]) {
        formattedData[key] = { date: key, income: 0, expense: 0, balance: 0 };
      }
      
      if (transaction.type === 'income') {
        formattedData[key].income += transaction.amount;
      } else if (transaction.type === 'expense') {
        formattedData[key].expense += transaction.amount;
      }
    });

    // Calculate balance and sort
    const data = Object.values(formattedData).map(item => ({
      ...item,
      balance: item.income - item.expense,
    })).sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
});

// Helper function to get week number
function getWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

// @route   GET /api/analytics/insights
// @desc    Get AI-based spending insights
// @access  Private
router.get('/insights', setDefaultUser, async (req, res, next) => {
  try {
    const insights = [];

    // Get current month data
    const currentMonthStart = new Date();
    currentMonthStart.setDate(1);
    currentMonthStart.setHours(0, 0, 0, 0);

    // Get previous month data
    const previousMonthStart = new Date(currentMonthStart);
    previousMonthStart.setMonth(previousMonthStart.getMonth() - 1);
    const previousMonthEnd = new Date(currentMonthStart);
    previousMonthEnd.setDate(0);

    // Current month spending
    const currentSpending = await transactionService.getAllByUser(req.user.id, {
      type: 'expense',
      startDate: currentMonthStart,
    });

    // Previous month spending
    const previousSpending = await transactionService.getAllByUser(req.user.id, {
      type: 'expense',
      startDate: previousMonthStart,
      endDate: previousMonthEnd,
    });

    // Group by category
    const currentByCategory = {};
    const previousByCategory = {};

    currentSpending.forEach(t => {
      if (t.categoryId) {
        currentByCategory[t.categoryId] = (currentByCategory[t.categoryId] || 0) + t.amount;
      }
    });

    previousSpending.forEach(t => {
      if (t.categoryId) {
        previousByCategory[t.categoryId] = (previousByCategory[t.categoryId] || 0) + t.amount;
      }
    });

    // Compare and generate insights
    for (const [categoryId, currentTotal] of Object.entries(currentByCategory)) {
      const previousTotal = previousByCategory[categoryId] || 0;
      const percentageChange = previousTotal > 0 ? ((currentTotal - previousTotal) / previousTotal) * 100 : 0;
      
      if (Math.abs(percentageChange) > 10) {
        const category = await categoryService.getById(categoryId);
        if (category) {
          insights.push({
            type: percentageChange > 0 ? 'increase' : 'decrease',
            category: {
              id: category.id,
              name: category.name,
              icon: category.icon,
              color: category.color,
            },
            message: `Your ${category.name} spending has ${percentageChange > 0 ? 'increased' : 'decreased'} by ${Math.abs(percentageChange).toFixed(1)}% compared to last month`,
            currentAmount: currentTotal,
            previousAmount: previousTotal,
            percentageChange: percentageChange.toFixed(1),
          });
        }
      }
    }

    // Find highest spending category
    if (Object.keys(currentByCategory).length > 0) {
      const highestCategoryId = Object.keys(currentByCategory).reduce((a, b) => 
        currentByCategory[a] > currentByCategory[b] ? a : b
      );
      const highestTotal = currentByCategory[highestCategoryId];
      const totalCurrent = Object.values(currentByCategory).reduce((a, b) => a + b, 0);
      const percentage = (highestTotal / totalCurrent * 100).toFixed(1);
      
      const category = await categoryService.getById(highestCategoryId);
      if (category) {
        insights.push({
          type: 'highest',
          category: {
            id: category.id,
            name: category.name,
            icon: category.icon,
            color: category.color,
          },
          message: `${category.name} is your highest expense category, accounting for ${percentage}% of your total spending`,
          amount: highestTotal,
          percentage,
        });
      }
    }

    res.json({
      success: true,
      data: insights,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/analytics/comparison
// @desc    Compare income vs expenses over periods
// @access  Private
router.get('/comparison', setDefaultUser, async (req, res, next) => {
  try {
    const { periods = 6 } = req.query; // Number of months to compare

    const comparisons = [];
    
    for (let i = 0; i < parseInt(periods); i++) {
      const monthStart = new Date();
      monthStart.setMonth(monthStart.getMonth() - i);
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      const monthEnd = new Date(monthStart);
      monthEnd.setMonth(monthEnd.getMonth() + 1);
      monthEnd.setDate(0);
      monthEnd.setHours(23, 59, 59, 999);

      const transactions = await transactionService.getAllByUser(req.user.id, {
        startDate: monthStart,
        endDate: monthEnd,
      });

      let income = 0;
      let expense = 0;

      transactions.forEach(t => {
        if (t.type === 'income') income += t.amount;
        if (t.type === 'expense') expense += t.amount;
      });

      comparisons.push({
        period: monthStart.toLocaleDateString('en-US', { year: 'numeric', month: 'short' }),
        income,
        expense,
        balance: income - expense,
        savingsRate: income > 0 ? ((income - expense) / income * 100).toFixed(2) : 0,
      });
    }

    res.json({
      success: true,
      data: comparisons.reverse(),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
