import React, { useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, CreditCard } from 'lucide-react';

const TreasuryDashboard = ({ onNavigate }) => {
  const [loading, setLoading] = useState(false);
  const [generatedReports, setGeneratedReports] = useState([]);
  const [cashAvailable, setCashAvailable] = useState(1850000);
  const [investments, setInvestments] = useState(650000);
  const [investmentAmount, setInvestmentAmount] = useState(50000);
  const [withdrawalAmount, setWithdrawalAmount] = useState(25000);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-full">
      <h1 className="text-2xl font-bold text-gray-900">Treasury Dashboard</h1>

      <div className="bg-white p-6 rounded-xl shadow-sm border space-y-6">
        <h2 className="text-xl font-semibold">Treasury Management</h2>
        <p className="text-gray-600">Monitor liquidity, cash flow, and investments.</p>

        {/* Cash Flow Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Total Cash Available</p>
            <p className="text-xl font-bold text-gray-900">${cashAvailable.toLocaleString()}</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Investments Value</p>
            <p className="text-xl font-bold text-gray-900">${investments.toLocaleString()}</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Cash Flow (Monthly)</p>
            <p className="text-xl font-bold text-gray-900">+${(cashAvailable * 0.0677).toFixed(0).toLocaleString()}</p>
          </div>
        </div>

        {/* Treasury Reports */}
        <div className="border p-4 rounded-lg">
          <h3 className="font-medium text-gray-800 mb-2">Treasury Reports</h3>
          <div className="space-y-2">
            <button
              onClick={() => setGeneratedReports(prev => [...prev, { name: 'Daily Cash Position Report', date: new Date().toLocaleString() }])}
              className="w-full p-2 text-left bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Daily Cash Position Report
            </button>
            <button
              onClick={() => setGeneratedReports(prev => [...prev, { name: 'Monthly Liquidity Report', date: new Date().toLocaleString() }])}
              className="w-full p-2 text-left bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Monthly Liquidity Report
            </button>
            <button
              onClick={() => setGeneratedReports(prev => [...prev, { name: 'Investment Allocation Report', date: new Date().toLocaleString() }])}
              className="w-full p-2 text-left bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Investment Allocation Report
            </button>
          </div>
          {generatedReports.length > 0 && (
            <div className="mt-4">
              <h4 className="font-medium text-gray-700 mb-2">Generated Reports:</h4>
              <ul className="space-y-1">
                {generatedReports.map((report, index) => (
                  <li key={index} className="text-sm text-gray-600">
                    {report.name} - {report.date}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg border text-center">
            <TrendingUp className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <p className="text-sm font-medium mb-2">Add Investment</p>
            <input
              type="number"
              value={investmentAmount}
              onChange={(e) => setInvestmentAmount(Number(e.target.value))}
              className="w-full mb-2 px-2 py-1 border rounded text-sm"
              placeholder="Amount"
            />
            <button
              onClick={() => setInvestments(prev => prev + investmentAmount)}
              className="w-full px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
            >
              Add
            </button>
          </div>
          <div className="p-4 rounded-lg border text-center">
            <TrendingDown className="w-6 h-6 text-red-600 mx-auto mb-2" />
            <p className="text-sm font-medium mb-2">Cash Withdrawal</p>
            <input
              type="number"
              value={withdrawalAmount}
              onChange={(e) => setWithdrawalAmount(Number(e.target.value))}
              className="w-full mb-2 px-2 py-1 border rounded text-sm"
              placeholder="Amount"
            />
            <button
              onClick={() => setCashAvailable(prev => Math.max(0, prev - withdrawalAmount))}
              className="w-full px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
            >
              Withdraw
            </button>
          </div>
          <button
            onClick={() => setGeneratedReports(prev => [...prev, { name: 'Liquidity Forecast', date: new Date().toLocaleString() }])}
            className="p-4 rounded-lg border hover:bg-slate-50 transition-colors text-center"
          >
            <DollarSign className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <p className="text-sm font-medium">Liquidity Forecast</p>
          </button>
          <button
            onClick={() => setGeneratedReports(prev => [...prev, { name: 'Treasury Report', date: new Date().toLocaleString() }])}
            className="p-4 rounded-lg border hover:bg-slate-50 transition-colors text-center"
          >
            <CreditCard className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-sm font-medium">Treasury Report</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TreasuryDashboard;
