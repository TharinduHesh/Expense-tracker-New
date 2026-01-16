import React, { useState, useEffect } from 'react';
import { FiPlus } from 'react-icons/fi';
import { budgetAPI, categoryAPI } from '../utils/api';
import toast from 'react-hot-toast';

const Budgets = () => {
  const currency = 'USD'; // Default currency
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    period: 'monthly',
    alertThreshold: 80,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [budgetRes, catRes] = await Promise.all([
        budgetAPI.getAll({ isActive: true }),
        categoryAPI.getAll({ type: 'expense' }),
      ]);
      setBudgets(budgetRes.data.data);
      setCategories(catRes.data.data);
    } catch (error) {
      toast.error('Failed to load budgets');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const startDate = new Date();
    startDate.setDate(1);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);
    endDate.setDate(0);

    try {
      await budgetAPI.create({
        ...formData,
        startDate,
        endDate,
      });
      toast.success('Budget created');
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error('Failed to create budget');
    }
  };

  const resetForm = () => {
    setFormData({ category: '', amount: '', period: 'monthly', alertThreshold: 80 });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Budgets</h1>
        <button onClick={() => setShowModal(true)} className="btn btn-primary flex items-center gap-2">
          <FiPlus /> Add Budget
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {budgets.map((budget) => (
          <div key={budget._id} className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{budget.category.icon}</span>
                <h3 className="font-bold">{budget.category.name}</h3>
              </div>
            </div>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span>Spent</span>
                <span className="font-medium">{currency} {budget.spent.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Budget</span>
                <span className="font-medium">{currency} {budget.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Remaining</span>
                <span className={`font-medium ${budget.remaining < 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {currency} {budget.remaining.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="relative h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className={`absolute h-full transition-all ${
                  budget.percentage > 100 ? 'bg-red-500' : budget.percentage > 80 ? 'bg-yellow-500' : 'bg-green-500'
                }`}
                style={{ width: `${Math.min(budget.percentage, 100)}%` }}
              />
            </div>
            <p className="text-sm text-center mt-2">
              {budget.percentage.toFixed(1)}% used
            </p>
          </div>
        ))}
        {budgets.length === 0 && (
          <div className="col-span-full text-center text-gray-500 py-12">
            No budgets set yet
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="card max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Set Budget</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="input"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Monthly Amount</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Alert at {formData.alertThreshold}%</label>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={formData.alertThreshold}
                  onChange={(e) => setFormData({ ...formData, alertThreshold: e.target.value })}
                  className="w-full"
                />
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

export default Budgets;
