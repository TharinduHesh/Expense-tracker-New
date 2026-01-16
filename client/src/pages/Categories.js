import React, { useState, useEffect } from 'react';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { categoryAPI } from '../utils/api';
import toast from 'react-hot-toast';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'expense',
    icon: '💰',
    color: '#3b82f6',
  });

  const icons = ['💰', '🍔', '🚗', '🏠', '⚡', '🎮', '🏥', '📚', '✈️', '🛒', '💼', '🎬'];
  const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getAll();
      setCategories(response.data.data);
    } catch (error) {
      toast.error('Failed to load categories');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await categoryAPI.create(formData);
      toast.success('Category created');
      setShowModal(false);
      resetForm();
      fetchCategories();
    } catch (error) {
      toast.error('Failed to create category');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this category?')) {
      try {
        await categoryAPI.delete(id);
        toast.success('Category deleted');
        fetchCategories();
      } catch (error) {
        toast.error('Failed to delete category');
      }
    }
  };

  const resetForm = () => {
    setFormData({ name: '', type: 'expense', icon: '💰', color: '#3b82f6' });
  };

  const expenseCategories = categories.filter(c => c.type === 'expense' && !c.isDefault);
  const incomeCategories = categories.filter(c => c.type === 'income' && !c.isDefault);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Categories</h1>
        <button onClick={() => setShowModal(true)} className="btn btn-primary flex items-center gap-2">
          <FiPlus /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Expense Categories</h2>
          <div className="grid grid-cols-2 gap-3">
            {expenseCategories.map((cat) => (
              <div key={cat._id} className="p-4 border dark:border-gray-700 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-2xl" style={{ color: cat.color }}>{cat.icon}</div>
                  <span className="font-medium">{cat.name}</span>
                </div>
                <button onClick={() => handleDelete(cat._id)} className="text-red-600 hover:text-red-700">
                  <FiTrash2 />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold mb-4">Income Categories</h2>
          <div className="grid grid-cols-2 gap-3">
            {incomeCategories.map((cat) => (
              <div key={cat._id} className="p-4 border dark:border-gray-700 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-2xl" style={{ color: cat.color }}>{cat.icon}</div>
                  <span className="font-medium">{cat.name}</span>
                </div>
                <button onClick={() => handleDelete(cat._id)} className="text-red-600 hover:text-red-700">
                  <FiTrash2 />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="card max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Add Category</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="input"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Icon</label>
                <div className="grid grid-cols-6 gap-2">
                  {icons.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setFormData({ ...formData, icon })}
                      className={`p-2 text-2xl border rounded ${formData.icon === icon ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-300 dark:border-gray-600'}`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Color</label>
                <div className="grid grid-cols-6 gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({ ...formData, color })}
                      className={`w-full h-10 rounded border-2 ${formData.color === color ? 'border-gray-900 dark:border-white' : 'border-transparent'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 btn btn-primary">Create</button>
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="flex-1 btn btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
