import React, { useState, useEffect } from 'react';
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Pie, Line, Bar } from 'react-chartjs-2';
import { analyticsAPI } from '../utils/api';
import toast from 'react-hot-toast';

ChartJS.register(ArcElement, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

const Analytics = () => {
  const currency = 'USD'; // Default currency
  const [period, setPeriod] = useState('month');
  const [categoryData, setCategoryData] = useState(null);
  const [trendData, setTrendData] = useState(null);
  const [comparisonData, setComparisonData] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    try {
      const [catRes, trendRes, compRes] = await Promise.all([
        analyticsAPI.getCategoryBreakdown({ type: 'expense', period }),
        analyticsAPI.getTrends({ period, groupBy: period === 'week' ? 'day' : 'month' }),
        analyticsAPI.getComparison({ periods: 6 }),
      ]);

      setCategoryData({
        labels: catRes.data.data.map(item => item.category.name),
        datasets: [{
          data: catRes.data.data.map(item => item.total),
          backgroundColor: catRes.data.data.map(item => item.category.color),
        }],
      });

      setTrendData({
        labels: trendRes.data.data.map(item => item.date),
        datasets: [
          {
            label: 'Income',
            data: trendRes.data.data.map(item => item.income),
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            tension: 0.4,
          },
          {
            label: 'Expenses',
            data: trendRes.data.data.map(item => item.expense),
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            tension: 0.4,
          },
        ],
      });

      setComparisonData({
        labels: compRes.data.data.map(item => item.period),
        datasets: [
          {
            label: 'Income',
            data: compRes.data.data.map(item => item.income),
            backgroundColor: '#10b981',
          },
          {
            label: 'Expenses',
            data: compRes.data.data.map(item => item.expense),
            backgroundColor: '#ef4444',
          },
        ],
      });
    } catch (error) {
      toast.error('Failed to load analytics');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Analytics</h1>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} className="input w-auto">
          <option value="week">Last Week</option>
          <option value="month">Last Month</option>
          <option value="year">Last Year</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Spending by Category</h2>
          {categoryData && <Pie data={categoryData} />}
        </div>

        <div className="card">
          <h2 className="text-xl font-bold mb-4">Income vs Expenses Trend</h2>
          {trendData && <Line data={trendData} options={{ responsive: true, maintainAspectRatio: true }} />}
        </div>

        <div className="card lg:col-span-2">
          <h2 className="text-xl font-bold mb-4">Monthly Comparison</h2>
          {comparisonData && <Bar data={comparisonData} options={{ responsive: true }} />}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
