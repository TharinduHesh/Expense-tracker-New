const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const categoryService = require('../services/categoryService');
const { setDefaultUser } = require('../middleware/defaultUser');
const { validateRequest } = require('../utils/validators');

// @route   GET /api/categories
// @desc    Get all categories
// @access  Private
router.get('/', setDefaultUser, async (req, res, next) => {
  try {
    const { type } = req.query;
    
    const filters = { type };
    const categories = await categoryService.getAllByUser(req.user.id, filters);

    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/categories
// @desc    Create new category
// @access  Private
router.post('/', setDefaultUser, [
  body('name').trim().notEmpty().withMessage('Category name is required'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
], validateRequest, async (req, res, next) => {
  try {
    const { name, type, icon, color, parentCategory } = req.body;

    const category = await categoryService.create({
      userId: req.user.id,
      name,
      type,
      icon: icon || '💰',
      color: color || '#3b82f6',
      parentCategory: parentCategory || null,
    });

    res.status(201).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/categories/:id
// @desc    Update category
// @access  Private
router.put('/:id', setDefaultUser, async (req, res, next) => {
  try {
    const category = await categoryService.getById(req.params.id);

    if (!category || (category.userId !== req.user.id && !category.isDefault)) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    // Can't update default categories
    if (category.isDefault && category.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Cannot update default category',
      });
    }

    const { name, icon, color, parentCategory } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (icon) updateData.icon = icon;
    if (color) updateData.color = color;
    if (parentCategory !== undefined) updateData.parentCategory = parentCategory;

    const updatedCategory = await categoryService.update(req.params.id, updateData);

    res.json({
      success: true,
      data: updatedCategory,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/categories/:id
// @desc    Delete category
// @access  Private
router.delete('/:id', setDefaultUser, async (req, res, next) => {
  try {
    const category = await categoryService.getById(req.params.id);

    if (!category || (category.userId !== req.user.id && !category.isDefault)) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    // Can't delete default categories
    if (category.isDefault && category.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete default category',
      });
    }

    await categoryService.delete(req.params.id);

    res.json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
