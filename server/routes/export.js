const express = require('express');
const router = express.Router();
const { Parser } = require('json2csv');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const { Transaction, Category } = require('../models');
const { setDefaultUser } = require('../middleware/defaultUser');
const { Op } = require('sequelize');

// @route   GET /api/export/csv
// @desc    Export transactions to CSV
// @access  Private
router.get('/csv', setDefaultUser, async (req, res, next) => {
  try {
    const { startDate, endDate, type } = req.query;

    const where = { userId: req.user.id };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = new Date(startDate);
      if (endDate) where.date[Op.lte] = new Date(endDate);
    }
    if (type) where.type = type;

    const transactions = await Transaction.findAll({
      where,
      include: [{
        model: Category,
        attributes: ['name']
      }],
      order: [['date', 'DESC']]
    });

    const data = transactions.map(t => ({
      Date: new Date(t.date).toLocaleDateString(),
      Type: t.type.charAt(0).toUpperCase() + t.type.slice(1),
      Category: t.Category?.name || '',
      Description: t.description,
      Amount: t.amount,
      Currency: t.currency,
      'Payment Method': t.paymentMethod,
      Notes: t.notes || '',
    }));

    const parser = new Parser();
    const csv = parser.parse(data);

    res.header('Content-Type', 'text/csv');
    res.header('Content-Disposition', `attachment; filename="transactions-${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/export/excel
// @desc    Export transactions to Excel
// @access  Private
router.get('/excel', setDefaultUser, async (req, res, next) => {
  try {
    const { startDate, endDate, type } = req.query;

    const where = { userId: req.user.id };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = new Date(startDate);
      if (endDate) where.date[Op.lte] = new Date(endDate);
    }
    if (type) where.type = type;

    const transactions = await Transaction.findAll({
      where,
      include: [{
        model: Category,
        attributes: ['name']
      }],
      order: [['date', 'DESC']]
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Transactions');

    // Add headers
    worksheet.columns = [
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Type', key: 'type', width: 10 },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Description', key: 'description', width: 30 },
      { header: 'Amount', key: 'amount', width: 15 },
      { header: 'Currency', key: 'currency', width: 10 },
      { header: 'Payment Method', key: 'paymentMethod', width: 15 },
      { header: 'Notes', key: 'notes', width: 30 },
    ];

    // Style header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF3B82F6' },
    };

    // Add data
    transactions.forEach(t => {
      worksheet.addRow({
        date: new Date(t.date).toLocaleDateString(),
        type: t.type.charAt(0).toUpperCase() + t.type.slice(1),
        category: t.Category?.name || '',
        description: t.description,
        amount: t.amount,
        currency: t.currency,
        paymentMethod: t.paymentMethod,
        notes: t.notes || '',
      });
    });

    res.header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.header('Content-Disposition', `attachment; filename="transactions-${Date.now()}.xlsx"`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/export/pdf
// @desc    Export transactions to PDF report
// @access  Private
router.get('/pdf', setDefaultUser, async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const where = { userId: req.user.id };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = new Date(startDate);
      if (endDate) where.date[Op.lte] = new Date(endDate);
    }

    const transactions = await Transaction.findAll({
      where,
      include: [{
        model: Category,
        attributes: ['name']
      }],
      order: [['date', 'DESC']]
    });

    // Calculate summary
    const summary = {
      totalIncome: 0,
      totalExpense: 0,
      transactionCount: transactions.length,
    };

    transactions.forEach(t => {
      if (t.type === 'income') {
        summary.totalIncome += t.amount;
      } else {
        summary.totalExpense += t.amount;
      }
    });

    summary.balance = summary.totalIncome - summary.totalExpense;

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });

    res.header('Content-Type', 'application/pdf');
    res.header('Content-Disposition', `attachment; filename="transaction-report-${Date.now()}.pdf"`);

    doc.pipe(res);

    // Title
    doc.fontSize(20).text('Expense Tracker Report', { align: 'center' });
    doc.moveDown();

    // Period
    const periodText = startDate && endDate
      ? `Period: ${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}`
      : 'All Time';
    doc.fontSize(12).text(periodText, { align: 'center' });
    doc.moveDown();

    // Summary
    doc.fontSize(16).text('Summary', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(12);
    doc.text(`Total Transactions: ${summary.transactionCount}`);
    doc.text(`Total Income: ${req.user.currency} ${summary.totalIncome.toFixed(2)}`, { color: 'green' });
    doc.text(`Total Expenses: ${req.user.currency} ${summary.totalExpense.toFixed(2)}`, { color: 'red' });
    doc.text(`Balance: ${req.user.currency} ${summary.balance.toFixed(2)}`);
    doc.moveDown();

    // Transactions
    doc.fontSize(16).text('Transactions', { underline: true });
    doc.moveDown(0.5);

    transactions.forEach((t, index) => {
      if (index > 0 && index % 15 === 0) {
        doc.addPage();
      }

      doc.fontSize(10);
      const typeColor = t.type === 'income' ? 'green' : 'red';
      
      doc.text(`${new Date(t.date).toLocaleDateString()} - ${t.Category?.name || 'N/A'}`, { continued: true });
      doc.fillColor(typeColor).text(` ${t.currency} ${t.amount.toFixed(2)}`, { align: 'right' });
      doc.fillColor('black').text(`  ${t.description}`, { indent: 20 });
      doc.moveDown(0.3);
    });

    doc.end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
