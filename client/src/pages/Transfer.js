import React, { useState, useEffect } from 'react';
import { FiArrowRight } from 'react-icons/fi';
import { accountAPI } from '../utils/api';
import toast from 'react-hot-toast';

const Transfer = () => {
  const currency = 'USD';
  const [accounts, setAccounts] = useState([]);
  const [formData, setFormData] = useState({
    fromAccount: '',
    toAccount: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    notes: '',
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await accountAPI.getAll();
      setAccounts(response.data.data);
    } catch (error) {
      toast.error('Failed to load accounts');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.fromAccount === formData.toAccount) {
      toast.error('Cannot transfer to the same account');
      return;
    }

    try {
      await accountAPI.transfer(formData);
      toast.success('Transfer completed successfully');
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Transfer failed');
    }
  };

  const resetForm = () => {
    setFormData({
      fromAccount: '',
      toAccount: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      description: '',
      notes: '',
    });
  };

  const getAccountDisplay = (accountId) => {
    const account = accounts.find(a => a._id === accountId);
    if (!account) return '';
    return `${account.icon} ${account.name} (${currency} ${account.calculatedBalance?.toFixed(2) || '0.00'})`;
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Transfer Money</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Transfer funds between your accounts
        </p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* From Account */}
          <div>
            <label className="block text-sm font-medium mb-2">From Account</label>
            <select
              value={formData.fromAccount}
              onChange={(e) => setFormData({ ...formData, fromAccount: e.target.value })}
              className="input"
              required
            >
              <option value="">Select source account</option>
              {accounts.map((account) => (
                <option key={account._id} value={account._id}>
                  {account.icon} {account.name} ({currency} {account.calculatedBalance?.toFixed(2) || '0.00'})
                </option>
              ))}
            </select>
          </div>

          {/* Transfer Icon */}
          <div className="flex justify-center">
            <div className="bg-primary-100 dark:bg-primary-900/20 p-4 rounded-full">
              <FiArrowRight className="w-8 h-8 text-primary-600" />
            </div>
          </div>

          {/* To Account */}
          <div>
            <label className="block text-sm font-medium mb-2">To Account</label>
            <select
              value={formData.toAccount}
              onChange={(e) => setFormData({ ...formData, toAccount: e.target.value })}
              className="input"
              required
            >
              <option value="">Select destination account</option>
              {accounts.map((account) => (
                <option key={account._id} value={account._id}>
                  {account.icon} {account.name} ({currency} {account.calculatedBalance?.toFixed(2) || '0.00'})
                </option>
              ))}
            </select>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium mb-2">Amount</label>
            <input
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="input"
              required
              placeholder="0.00"
            />
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium mb-2">Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="input"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input"
              placeholder="Transfer description"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium mb-2">Notes (Optional)</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input"
              rows="3"
              placeholder="Additional notes..."
            />
          </div>

          {/* Submit Button */}
          <button type="submit" className="btn btn-primary w-full">
            Complete Transfer
          </button>
        </form>
      </div>

      {/* Transfer Summary */}
      {formData.fromAccount && formData.toAccount && formData.amount && (
        <div className="card bg-primary-50 dark:bg-primary-900/10">
          <h3 className="font-bold mb-3">Transfer Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">From:</span>
              <span>{getAccountDisplay(formData.fromAccount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">To:</span>
              <span>{getAccountDisplay(formData.toAccount)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t">
              <span>Amount:</span>
              <span className="text-primary-600">{currency} {parseFloat(formData.amount || 0).toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transfer;
