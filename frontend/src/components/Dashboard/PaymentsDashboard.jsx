import React, { useState, useEffect } from 'react';
import { DollarSign, CreditCard, Building2, TrendingUp, ArrowUpRight, ArrowDownRight, AlertTriangle, Settings, Plus } from 'lucide-react';
import Modal from '../UI/Modal';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

// Initialize Stripe with environment variable
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_your_stripe_publishable_key_here');

const PaymentsDashboard = ({ bankAccounts = [], recentTransactions = [], onNavigate }) => {
  const [loading, setLoading] = useState(false);
  const [payments, setPayments] = useState([]);
  const [editingPayment, setEditingPayment] = useState(null);
  const [paymentStats, setPaymentStats] = useState({
    totalProcessed: 0,
    pendingPayments: 0,
    failedOrCanceled: 0
  });

  // Debit Card states
  const [debitCards, setDebitCards] = useState([]);
  const [alertSettings, setAlertSettings] = useState(null);
  const [alertHistory, setAlertHistory] = useState([]);
  const [showAlertModal, setShowAlertModal] = useState(false);

  // Payment states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [paymentStatus, setPaymentStatus] = useState(null);

  const userId = "default"; // TODO: get from auth

  const calculatePaymentStats = (customerPayments, receivables) => {
    let totalProcessed = 0;
    let pendingPayments = 0;
    let failedOrCanceled = 0;

    // Calculate total payments processed (sum of receivedAmount from customer payments)
    customerPayments.forEach(payment => {
      if (payment.status === 'Submitted') {
        totalProcessed += payment.receivedAmount || payment.amount || 0;
      }
    });

    // Calculate pending payments (sum of outstandingAmount from receivables where status is Pending)
    receivables.forEach(rec => {
      if (rec.status === 'Pending' && rec.outstandingAmount > 0) {
        pendingPayments += rec.outstandingAmount;
      }
    });

    // Calculate failed/canceled payments (sum of amounts from customer payments where status indicates failure or cancellation)
    // For now, assuming no failed/canceled payments in the data structure
    // This can be extended based on actual status values

    return {
      totalProcessed,
      pendingPayments,
      failedOrCanceled
    };
  };

  const refreshData = async () => {
    try {
      const [cardsRes, settingsRes, alertHistoryRes, paymentHistoryRes] = await Promise.all([
        fetch('/api/debit-cards/'),
        fetch(`/api/alert-settings/${userId}`).catch(() => null),
        fetch(`/api/alert-history/${userId}`),
        fetch(`/api/payments/payment-history/${userId}`)
      ]);
      const cards = await cardsRes.json();
      setDebitCards(cards);
      if (settingsRes) {
        const settings = await settingsRes.json();
        setAlertSettings(settings);
      }
      const alertHistory = await alertHistoryRes.json();
      setAlertHistory(alertHistory);
      const paymentHistory = await paymentHistoryRes.json();
      setPaymentHistory(paymentHistory);
    } catch (error) {
      console.error('Error refreshing data:', error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cardsRes, settingsRes, alertHistoryRes, paymentHistoryRes, customerPaymentsRes, receivablesRes] = await Promise.all([
          fetch('/api/debit-cards/'),
          fetch(`/api/alert-settings/${userId}`).catch(() => null),
          fetch(`/api/alert-history/${userId}`),
          fetch(`/api/payments/payment-history/${userId}`),
          fetch('http://localhost:8000/api/customer-payments/'),
          fetch('http://localhost:8000/api/receivables/')
        ]);

        const cards = cardsRes.ok ? await cardsRes.json() : [];
        setDebitCards(cards);

        if (settingsRes && settingsRes.ok) {
          const settings = await settingsRes.json();
          setAlertSettings(settings);
        }

        const alertHistory = alertHistoryRes.ok ? await alertHistoryRes.json() : [];
        setAlertHistory(alertHistory);

        const paymentHistory = paymentHistoryRes.ok ? await paymentHistoryRes.json() : [];
        setPaymentHistory(paymentHistory);

        // Fetch customer payments and receivables for statistics
        const customerPayments = customerPaymentsRes.ok ? await customerPaymentsRes.json() : [];
        const receivables = receivablesRes.ok ? await receivablesRes.json() : [];

        // Transform customer payments to match expected format
        const transformedPayments = customerPayments.map(payment => ({
          id: payment.id || payment._id,
          date: payment.postingDate || payment.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
          description: payment.references?.length > 0 ?
            `Payment for ${payment.references[0].referenceName}` :
            `Payment to ${payment.party || 'Unknown'}`,
          amount: `$${payment.amount || 0}`,
          account: payment.paymentAccount || 'Primary Business',
          status: payment.status === 'Submitted' ? 'completed' : payment.status || 'pending'
        }));
        setPayments(transformedPayments);

        // Calculate payment statistics
        const stats = calculatePaymentStats(customerPayments, receivables);
        setPaymentStats(stats);

      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, [userId]);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-full">
      <h1 className="text-2xl font-bold text-gray-900">Payments Dashboard</h1>

      {/* Payment Form */}
      <div className="bg-white p-6 rounded-xl shadow-sm border space-y-6">
        <h2 className="text-xl font-semibold">Payments</h2>
        <p className="text-gray-600">Manage outgoing and incoming payments, track status, and generate reports.</p>

        <div className="border p-4 rounded-lg space-y-4">
          <h3 className="font-medium text-gray-800">Process New Payment</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              if (editingPayment) {
                // Update existing payment
                const updatedPayment = {
                  ...editingPayment,
                  description: formData.get('payee') ? `Payment to ${formData.get('payee')}` : (formData.get('description') || 'Payment'),
                  amount: `$${formData.get('amount')}`,
                  date: formData.get('date') || editingPayment.date,
                  account: formData.get('account') || editingPayment.account,
                };
                setPayments(prev => prev.map(p => p.id === editingPayment.id ? updatedPayment : p));
                setEditingPayment(null);
              } else {
                // Add new payment
                const newPayment = {
                  id: Date.now(),
                  type: 'payment',
                  description: formData.get('payee') ? `Payment to ${formData.get('payee')}` : (formData.get('description') || 'Payment'),
                  amount: `$${formData.get('amount')}`,
                  date: formData.get('date') || new Date().toISOString().split('T')[0],
                  account: formData.get('account') || 'Primary Business',
                  status: 'completed'
                };
                setPayments(prev => [newPayment, ...prev]);
              }
              e.target.reset();
            }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700">Payee / Vendor</label>
              <input
                name="payee"
                type="text"
                placeholder="Enter payee name"
                defaultValue={editingPayment ? editingPayment.description.replace('Payment to ', '') : ''}
                className="mt-1 block w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Amount</label>
              <input
                name="amount"
                type="number"
                placeholder="Enter amount"
                defaultValue={editingPayment ? editingPayment.amount.replace('$', '') : ''}
                className="mt-1 block w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Select Bank Account</label>
              <select
                name="account"
                defaultValue={editingPayment ? editingPayment.account : ''}
                className="mt-1 block w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                {bankAccounts.map((account, index) => (
                  <option key={index} value={account.name}>{account.name} ({account.balance})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Payment Date</label>
              <input
                name="date"
                type="date"
                defaultValue={editingPayment ? editingPayment.date : ''}
                className="mt-1 block w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="description"
                placeholder="Payment details"
                defaultValue={editingPayment ? editingPayment.description : ''}
                className="mt-1 block w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              ></textarea>
            </div>
            <div className="md:col-span-2 flex justify-end space-x-2">
              {editingPayment && (
                <button
                  type="button"
                  onClick={() => setEditingPayment(null)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cancel Edit
                </button>
              )}
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                {editingPayment ? 'Update Payment' : 'Process Payment'}
              </button>
            </div>
          </form>
        </div>

        {/* Recent Payments Table */}
        <div className="border p-4 rounded-lg">
          <h3 className="font-medium text-gray-800 mb-2">Recent Payments</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Date</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Payee</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Amount</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Account</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Status</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {payments.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="px-4 py-2 text-sm text-gray-700">{transaction.date}</td>
                    <td className="px-4 py-2 text-sm text-gray-700">{transaction.description}</td>
                    <td className="px-4 py-2 text-sm text-gray-700">{transaction.amount}</td>
                    <td className="px-4 py-2 text-sm text-gray-700">{transaction.account}</td>
                    <td className="px-4 py-2">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                        transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {transaction.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-sm space-x-2">
                      <button
                        onClick={() => setEditingPayment(transaction)}
                        className="text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setPayments(prev => prev.filter(p => p.id !== transaction.id))}
                        className="text-red-600 hover:underline"
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Financial Summary */}
        <div className="border p-4 rounded-lg grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Total Payments Processed</p>
            <p className="text-xl font-bold text-gray-900">${paymentStats.totalProcessed.toLocaleString()}</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Pending Payments</p>
            <p className="text-xl font-bold text-gray-900">${paymentStats.pendingPayments.toLocaleString()}</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Failed / Canceled Payments</p>
            <p className="text-xl font-bold text-gray-900">${paymentStats.failedOrCanceled.toLocaleString()}</p>
          </div>
        </div>

        {/* Debit Card Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border space-y-6">
          <h2 className="text-xl font-semibold">Debit Card Management</h2>
          <p className="text-gray-600">Monitor debit card balances and manage automated alerts.</p>

          {debitCards.length === 0 ? (
            <p className="text-gray-500">No debit cards found. Add a debit card to get started.</p>
          ) : (
            debitCards.map((card) => {
              const isLow = alertSettings && card.balance < alertSettings.threshold;
              return (
                <div key={card.id} className="border p-4 rounded-lg space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium text-gray-800">{card.card_number}</h3>
                      <p className={`text-lg font-bold ${isLow ? 'text-red-600' : 'text-green-600'}`}>
                        Balance: ₹{card.balance}
                        {isLow && <AlertTriangle className="inline ml-2 w-5 h-5" />}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setShowPaymentModal(true)}
                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Make Payment
                      </button>
                      <button
                        onClick={() => setShowAlertModal(true)}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Settings className="w-4 h-4 mr-2" />
                        Manage Alerts
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Alert History */}
          <div className="border p-4 rounded-lg">
            <h3 className="font-medium text-gray-800 mb-2">Recent Alert History</h3>
            <div className="space-y-2">
              {alertHistory.slice(0, 5).map((alert) => (
                <div key={alert.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <div>
                    <p className="text-sm text-gray-700">{alert.message}</p>
                    <p className="text-xs text-gray-500">{new Date(alert.triggered_at).toLocaleString()}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded ${alert.alert_type === 'low_balance' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                    {alert.alert_type}
                  </span>
                </div>
              ))}
              {alertHistory.length === 0 && <p className="text-gray-500 text-sm">No alerts yet.</p>}
            </div>
          </div>

          {/* Payment History */}
          <div className="border p-4 rounded-lg">
            <h3 className="font-medium text-gray-800 mb-2">Payment History</h3>
            <div className="space-y-2">
              {paymentHistory.slice(0, 5).map((payment) => (
                <div key={payment.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <div>
                    <p className="text-sm text-gray-700">${payment.amount} - {payment.metadata?.description || 'Payment'}</p>
                    <p className="text-xs text-gray-500">{new Date(payment.created_at).toLocaleString()}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded ${
                    payment.status === 'succeeded' ? 'bg-green-100 text-green-800' :
                    payment.status === 'failed' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {payment.status}
                  </span>
                </div>
              ))}
              {paymentHistory.length === 0 && <p className="text-gray-500 text-sm">No payments yet.</p>}
            </div>
          </div>
        </div>

        {/* Payment Modal */}
        <Modal isOpen={showPaymentModal} onClose={() => setShowPaymentModal(false)} title="Make Payment">
          <Elements stripe={stripePromise}>
            <PaymentForm
              userId={userId}
              onSuccess={async () => {
                setShowPaymentModal(false);
                // Refresh data
                await refreshData();
              }}
              onClose={() => setShowPaymentModal(false)}
            />
          </Elements>
        </Modal>

        {/* Alert Settings Modal */}
        <Modal isOpen={showAlertModal} onClose={() => setShowAlertModal(false)} title="Manage Alert Settings">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const settings = {
                user_id: userId,
                threshold: parseFloat(formData.get('threshold')),
                notification_methods: Array.from(formData.getAll('notification_methods')),
                auto_refill_enabled: formData.get('auto_refill_enabled') === 'on',
                auto_refill_amount: parseFloat(formData.get('auto_refill_amount') || 0),
              };
              try {
                await fetch('/api/alert-settings/', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(settings),
                });
                setAlertSettings(settings);
                setShowAlertModal(false);
              } catch (error) {
                console.error('Error saving settings:', error);
              }
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700">Alert Threshold (₹)</label>
              <input
                name="threshold"
                type="number"
                defaultValue={alertSettings?.threshold || 5000}
                className="mt-1 block w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Notification Methods</label>
              <div className="mt-2 space-y-2">
                {['dashboard', 'email', 'sms'].map((method) => (
                  <label key={method} className="flex items-center">
                    <input
                      name="notification_methods"
                      type="checkbox"
                      value={method}
                      defaultChecked={alertSettings?.notification_methods?.includes(method)}
                      className="mr-2"
                    />
                    {method.charAt(0).toUpperCase() + method.slice(1)}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="flex items-center">
                <input
                  name="auto_refill_enabled"
                  type="checkbox"
                  defaultChecked={alertSettings?.auto_refill_enabled}
                  className="mr-2"
                />
                Enable Auto-Refill
              </label>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Auto-Refill Amount (₹)</label>
              <input
                name="auto_refill_amount"
                type="number"
                defaultValue={alertSettings?.auto_refill_amount || 0}
                className="mt-1 block w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowAlertModal(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Save Settings
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
};

// Payment Form Component
const PaymentForm = ({ userId, onSuccess, onClose }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('Debit Card Top-up');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Create payment intent
      const response = await fetch('/api/payments/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(parseFloat(amount) * 100), // Convert to cents
          currency: 'usd',
          user_id: userId,
          description: description,
        }),
      });

      const { client_secret, error: backendError } = await response.json();

      if (backendError) {
        setError(backendError);
        return;
      }

      // Confirm payment
      const { error: stripeError } = await stripe.confirmCardPayment(client_secret, {
        payment_method: {
          card: elements.getElement(CardElement),
        },
      });

      if (stripeError) {
        setError(stripeError.message);
        console.error('Stripe error:', stripeError);
      } else {
        setSuccess(true);
        setError(null);
        // Wait a moment to show success message, then call onSuccess
        setTimeout(() => {
          onSuccess();
        }, 2000);
      }
    } catch (err) {
      setError('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
      },
      invalid: {
        color: '#9e2146',
      },
    },
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Amount (USD)
        </label>
        <input
          type="number"
          step="0.01"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter amount"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Payment description"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Card Details
        </label>
        <div className="p-3 border border-gray-300 rounded-md">
          <CardElement options={cardElementOptions} />
        </div>
      </div>

      {error && (
        <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md border border-red-200">
          <strong>Error:</strong> {error}
        </div>
      )}

      {success && (
        <div className="text-green-600 text-sm bg-green-50 p-3 rounded-md border border-green-200">
          <strong>Success!</strong> Payment processed successfully. Updating your balance...
        </div>
      )}

      <div className="flex justify-end space-x-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!stripe || loading}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Processing...' : `Pay $${amount || '0.00'}`}
        </button>
      </div>
    </form>
  );
};

export default PaymentsDashboard;
