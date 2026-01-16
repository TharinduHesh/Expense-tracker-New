import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiCreditCard, FiDollarSign } from 'react-icons/fi';
import { accountAPI } from '../utils/api';
import toast from 'react-hot-toast';

const Accounts = () => {
  const currency = 'USD';
  const [accounts, setAccounts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'cash',
    accountType: 'asset',
    balance: '',
    creditLimit: '',
    icon: '💳',
    color: '#3B82F6',
    notes: '',
  });

  useEffect(() => {
    fetchAccounts();
    fetchSummary();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await accountAPI.getAll();
      setAccounts(response.data.data);
    } catch (error) {
      toast.error('Failed to load accounts');
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await accountAPI.getSummary();
      setSummary(response.data.data);
    } catch (error) {
      console.error('Failed to load summary');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAccount) {
        await accountAPI.update(editingAccount._id, formData);
        toast.success('Account updated successfully');
      } else {
        await accountAPI.create(formData);
        toast.success('Account created successfully');
      }
      setShowModal(false);
      resetForm();
      fetchAccounts();
      fetchSummary();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this account?')) {
      try {
        await accountAPI.delete(id);
        toast.success('Account deleted successfully');
        fetchAccounts();
        fetchSummary();
      } catch (error) {
        toast.error('Failed to delete account');
      }
    }
  };

  const handleEdit = (account) => {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      type: account.type,
      accountType: account.accountType,
      balance: account.balance,
      creditLimit: account.creditLimit || '',
      icon: account.icon,
      color: account.color,
      notes: account.notes || '',
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'cash',
      accountType: 'asset',
      balance: '',
      creditLimit: '',
      icon: '💳',
      color: '#3B82F6',
      notes: '',
    });
    setEditingAccount(null);
  };

  const accountTypes = [
    { value: 'cash', label: 'Cash', icon: '💵' },
    { value: 'bank', label: 'Bank Account', icon: '🏦' },
    { value: 'credit_card', label: 'Credit Card', icon: '💳' },
    { value: 'wallet', label: 'Digital Wallet', icon: '👛' },
    { value: 'savings', label: 'Savings', icon: '🐖' },
    { value: 'investment', label: 'Investment', icon: '📈' },
  ];

  const assetAccounts = accounts.filter(a => a.accountType === 'asset');
  const liabilityAccounts = accounts.filter(a => a.accountType === 'liability');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Accounts</h1>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="btn btn-primary flex items-center"
        >
          <FiPlus className="mr-2" />
          Add Account
        </button>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card bg-blue-50 dark:bg-blue-900/20">
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Assets</p>
            <p className="text-2xl font-bold text-blue-600">
              {currency} {summary.assets.toFixed(2)}
            </p>
          </div>
          <div className="card bg-red-50 dark:bg-red-900/20">
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Liabilities</p>
            <p className="text-2xl font-bold text-red-600">
              {currency} {summary.liabilities.toFixed(2)}
            </p>
          </div>
          <div className="card bg-green-50 dark:bg-green-900/20">
            <p className="text-sm text-gray-600 dark:text-gray-400">Net Worth</p>
            <p className="text-2xl font-bold text-green-600">
              {currency} {summary.netWorth.toFixed(2)}
            </p>
          </div>
        </div>
      )}

      {/* Assets */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4 text-blue-600">Assets</h2>
        <div className="space-y-3">
          {assetAccounts.length > 0 ? (
            assetAccounts.map((account) => (
              <div
                key={account._id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                    style={{ backgroundColor: account.color + '20' }}
                  >
                    {account.icon}
                  </div>
                  <div>
                    <p className="font-medium">{account.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                      {account.type.replace('_', ' ')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <p className="font-bold text-blue-600">
                    {currency} {account.calculatedBalance?.toFixed(2) || '0.00'}
                  </p>
                  <button
                    onClick={() => handleEdit(account)}
                    className="p-2 text-gray-600 hover:text-primary-600"
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    onClick={() => handleDelete(account._id)}
                    className="p-2 text-gray-600 hover:text-red-600"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 py-4">No asset accounts yet</p>
          )}
        </div>
      </div>

      {/* Liabilities */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4 text-red-600">Liabilities</h2>
        <div className="space-y-3">
          {liabilityAccounts.length > 0 ? (
            liabilityAccounts.map((account) => (
              <div
                key={account._id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                    style={{ backgroundColor: account.color + '20' }}
                  >
                    {account.icon}
                  </div>
                  <div>
                    <p className="font-medium">{account.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                      {account.type.replace('_', ' ')}
                    </p>
                    {account.type === 'credit_card' && account.creditLimit > 0 && (
                      <p className="text-xs text-gray-500">
                        Limit: {currency} {account.creditLimit.toFixed(2)}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <p className="font-bold text-red-600">
                    {currency} {Math.abs(account.calculatedBalance || 0).toFixed(2)}
                  </p>
                  <button
                    onClick={() => handleEdit(account)}
                    className="p-2 text-gray-600 hover:text-primary-600"
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    onClick={() => handleDelete(account._id)}
                    className="p-2 text-gray-600 hover:text-red-600"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 py-4">No liability accounts yet</p>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold mb-4">
              {editingAccount ? 'Edit Account' : 'Add Account'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Account Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Account Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="input"
                >
                  {accountTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <select
                  value={formData.accountType}
                  onChange={(e) => setFormData({ ...formData, accountType: e.target.value })}
                  className="input"
                >
                  <option value="asset">Asset</option>
                  <option value="liability">Liability</option>
                </select>
              </div>

              {!editingAccount && (
                <div>
                  <label className="block text-sm font-medium mb-2">Initial Balance</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.balance}
                    onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                    className="input"
                  />
                </div>
              )}

              {formData.type === 'credit_card' && (
                <div>
                  <label className="block text-sm font-medium mb-2">Credit Limit</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.creditLimit}
                    onChange={(e) => setFormData({ ...formData, creditLimit: e.target.value })}
                    className="input"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-2">Icon</label>
                <input
                  type="text"
                  value={formData.icon}
                  onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  className="input"
                  placeholder="e.g., 💳"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Color</label>
                <input
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="input h-10"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="input"
                  rows="2"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button type="submit" className="btn btn-primary flex-1">
                  {editingAccount ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accounts;
