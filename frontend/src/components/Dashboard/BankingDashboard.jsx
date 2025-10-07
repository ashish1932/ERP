import React, { useState } from 'react';
import { Building2, ArrowUpRight, ArrowDownRight, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';

const BankingDashboard = ({ bankAccounts: initialAccounts = [], recentTransactions = [], onNavigate }) => {
  const [loading, setLoading] = useState(false);
  const [accounts, setAccounts] = useState(initialAccounts);
  const [transactions, setTransactions] = useState(recentTransactions);
  const [newAccountName, setNewAccountName] = useState('');
  const [selectedAccount, setSelectedAccount] = useState(0);
  const [depositAmount, setDepositAmount] = useState(10000);
  const [withdrawAmount, setWithdrawAmount] = useState(5000);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-full">
      <h1 className="text-2xl font-bold text-gray-900">Banking Dashboard</h1>

      <div className="bg-white p-6 rounded-xl shadow-sm border space-y-6">
        <h2 className="text-xl font-semibold">Banking Operations</h2>
        <p className="text-gray-600">Manage accounts, transactions, and liaise with banks.</p>

        {/* Bank Accounts Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {accounts.map((account, index) => (
            <div key={index} className="border p-4 rounded-lg hover:bg-slate-50 transition-colors">
              <p className="text-sm font-medium text-gray-600">{account.name}</p>
              <p className="text-xs text-gray-500">{account.bank} • {account.type}</p>
              <div className="mt-2 flex justify-between items-center">
                <p className="text-lg font-bold">{account.balance}</p>
                <p className="text-xs text-gray-500">{account.currency}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Bank Transactions */}
        <div className="border p-4 rounded-lg">
          <h3 className="font-medium text-gray-800 mb-2">Recent Bank Transactions</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Date</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Account</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Transaction</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Amount</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="px-4 py-2 text-sm text-gray-700">{transaction.date}</td>
                    <td className="px-4 py-2 text-sm text-gray-700">{transaction.account}</td>
                    <td className="px-4 py-2 text-sm text-gray-700">{transaction.description}</td>
                    <td className="px-4 py-2 text-sm text-gray-700">{transaction.amount}</td>
                    <td className="px-4 py-2">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                        transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg border text-center">
            <Building2 className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-sm font-medium mb-2">Add Bank Account</p>
            <input
              type="text"
              value={newAccountName}
              onChange={(e) => setNewAccountName(e.target.value)}
              className="w-full mb-2 px-2 py-1 border rounded text-sm"
              placeholder="Account Name"
            />
            <button
              onClick={() => {
                if (newAccountName.trim()) {
                  setAccounts(prev => [...prev, {
                    name: newAccountName,
                    bank: 'New Bank',
                    balance: '$0',
                    currency: 'USD',
                    type: 'Business'
                  }]);
                  setNewAccountName('');
                }
              }}
              className="w-full px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700"
            >
              Add
            </button>
          </div>
          <div className="p-4 rounded-lg border text-center">
            <ArrowUpRight className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <p className="text-sm font-medium mb-2">Deposit Funds</p>
            <select
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(Number(e.target.value))}
              className="w-full mb-2 px-2 py-1 border rounded text-sm"
            >
              {accounts.map((account, index) => (
                <option key={index} value={index}>{account.name}</option>
              ))}
            </select>
            <input
              type="number"
              value={depositAmount}
              onChange={(e) => setDepositAmount(Number(e.target.value))}
              className="w-full mb-2 px-2 py-1 border rounded text-sm"
              placeholder="Amount"
            />
            <button
              onClick={() => {
                setAccounts(prev => prev.map((acc, idx) =>
                  idx === selectedAccount
                    ? { ...acc, balance: `$${(parseFloat(acc.balance.replace('$', '')) + depositAmount).toLocaleString()}` }
                    : acc
                ));
                setTransactions(prev => [{
                  id: Date.now(),
                  type: 'deposit',
                  description: `Deposit to ${accounts[selectedAccount]?.name}`,
                  amount: `$${depositAmount}`,
                  date: new Date().toISOString().split('T')[0],
                  account: accounts[selectedAccount]?.name || 'Account',
                  status: 'completed'
                }, ...prev]);
              }}
              className="w-full px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
            >
              Deposit
            </button>
          </div>
          <div className="p-4 rounded-lg border text-center">
            <ArrowDownRight className="w-6 h-6 text-red-600 mx-auto mb-2" />
            <p className="text-sm font-medium mb-2">Withdraw Funds</p>
            <select
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(Number(e.target.value))}
              className="w-full mb-2 px-2 py-1 border rounded text-sm"
            >
              {accounts.map((account, index) => (
                <option key={index} value={index}>{account.name}</option>
              ))}
            </select>
            <input
              type="number"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(Number(e.target.value))}
              className="w-full mb-2 px-2 py-1 border rounded text-sm"
              placeholder="Amount"
            />
            <button
              onClick={() => {
                const currentBalance = parseFloat(accounts[selectedAccount]?.balance.replace('$', '').replace(',', '') || 0);
                if (currentBalance >= withdrawAmount) {
                  setAccounts(prev => prev.map((acc, idx) =>
                    idx === selectedAccount
                      ? { ...acc, balance: `$${(currentBalance - withdrawAmount).toLocaleString()}` }
                      : acc
                  ));
                  setTransactions(prev => [{
                    id: Date.now(),
                    type: 'withdrawal',
                    description: `Withdrawal from ${accounts[selectedAccount]?.name}`,
                    amount: `$${withdrawAmount}`,
                    date: new Date().toISOString().split('T')[0],
                    account: accounts[selectedAccount]?.name || 'Account',
                    status: 'completed'
                  }, ...prev]);
                }
              }}
              className="w-full px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
            >
              Withdraw
            </button>
          </div>
          <button
            onClick={() => setTransactions(prev => [...prev, {
              id: Date.now(),
              type: 'reconciliation',
              description: 'Bank Reconciliation Completed',
              amount: '$0',
              date: new Date().toISOString().split('T')[0],
              account: 'All Accounts',
              status: 'completed'
            }])}
            className="p-4 rounded-lg border hover:bg-slate-50 transition-colors text-center"
          >
            <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <p className="text-sm font-medium">Bank Reconciliation</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default BankingDashboard;
