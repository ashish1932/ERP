import React, { useState, useEffect } from 'react';
import { Plus, Trash2, AlertCircle, CheckCircle } from 'lucide-react';

const EditJournalForm = ({ journal, onSubmit, onCancel, isSubmitting }) => {
  const [description, setDescription] = useState('');
  const [postingDate, setPostingDate] = useState('');
  const [entries, setEntries] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (journal) {
      setDescription(journal.description || '');
      setPostingDate(journal.postingDate ? new Date(journal.postingDate).toISOString().slice(0, 16) : '');
      setEntries(journal.entries ? journal.entries.map(entry => ({
        account: entry.account || '',
        accountName: entry.accountName || '',
        description: entry.description || '',
        type: entry.type || 'debit',
        amount: entry.amount ? entry.amount.toString() : ''
      })) : []);
    }
  }, [journal]);

  const addEntry = () => {
    setEntries([...entries, { account: '', accountName: '', description: '', type: 'debit', amount: '' }]);
  };

  const removeEntry = (index) => {
    if (entries.length > 2) {
      setEntries(entries.filter((_, i) => i !== index));
    }
  };

  const updateEntry = (index, field, value) => {
    const updatedEntries = entries.map((entry, i) =>
      i === index ? { ...entry, [field]: value } : entry
    );
    setEntries(updatedEntries);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!postingDate) {
      newErrors.postingDate = 'Posting date is required';
    }

    entries.forEach((entry, index) => {
      if (!entry.account.trim()) {
        newErrors[`entry_${index}_account`] = 'Account code is required';
      }
      if (!entry.accountName.trim()) {
        newErrors[`entry_${index}_accountName`] = 'Account name is required';
      }
      if (!entry.amount || isNaN(entry.amount) || parseFloat(entry.amount) <= 0) {
        newErrors[`entry_${index}_amount`] = 'Valid amount is required';
      }
    });

    // Check if debits equal credits
    const totalDebit = entries
      .filter(entry => entry.type === 'debit')
      .reduce((sum, entry) => sum + (parseFloat(entry.amount) || 0), 0);

    const totalCredit = entries
      .filter(entry => entry.type === 'credit')
      .reduce((sum, entry) => sum + (parseFloat(entry.amount) || 0), 0);

    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      newErrors.balance = `Debits ($${totalDebit.toFixed(2)}) must equal credits ($${totalCredit.toFixed(2)})`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Convert entries to the format expected by the API
    const formattedEntries = entries.map(entry => ({
      account: entry.account,
      accountName: entry.accountName,
      description: entry.description,
      type: entry.type,
      amount: parseFloat(entry.amount)
    }));

    const journalData = {
      description: description.trim(),
      postingDate: new Date(postingDate).toISOString(),
      entries: formattedEntries
    };

    onSubmit(journal._id, journalData);
  };

  const totalDebit = entries
    .filter(entry => entry.type === 'debit')
    .reduce((sum, entry) => sum + (parseFloat(entry.amount) || 0), 0);

  const totalCredit = entries
    .filter(entry => entry.type === 'credit')
    .reduce((sum, entry) => sum + (parseFloat(entry.amount) || 0), 0);

  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Journal Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., Monthly expense recording"
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              errors.description ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {errors.description && (
            <p className="text-red-500 text-xs mt-1">{errors.description}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Posting Date *
          </label>
          <input
            type="datetime-local"
            value={postingDate}
            onChange={(e) => setPostingDate(e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              errors.postingDate ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {errors.postingDate && (
            <p className="text-red-500 text-xs mt-1">{errors.postingDate}</p>
          )}
        </div>
      </div>

      {/* Journal Number Display */}
      <div className="bg-gray-50 p-3 rounded-lg border">
        <div className="text-sm">
          <span className="font-medium text-gray-700">Journal Number: </span>
          <span className="text-blue-600 font-mono">{journal?.journalNumber}</span>
        </div>
      </div>

      {/* Journal Entries */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-md font-medium text-gray-900">Journal Entries</h4>
          <button
            type="button"
            onClick={addEntry}
            className="flex items-center px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Entry
          </button>
        </div>

        <div className="space-y-3">
          {entries.map((entry, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                <div className="md:col-span-1">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
                  <select
                    value={entry.type}
                    onChange={(e) => updateEntry(index, 'type', e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="debit">Debit</option>
                    <option value="credit">Credit</option>
                  </select>
                </div>

                <div className="md:col-span-1">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Account Code *</label>
                  <input
                    type="text"
                    value={entry.account}
                    onChange={(e) => updateEntry(index, 'account', e.target.value)}
                    placeholder="1000"
                    className={`w-full px-2 py-1 text-sm border rounded focus:ring-1 focus:ring-blue-500 ${
                      errors[`entry_${index}_account`] ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors[`entry_${index}_account`] && (
                    <p className="text-red-500 text-xs mt-1">{errors[`entry_${index}_account`]}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Account Name *</label>
                  <input
                    type="text"
                    value={entry.accountName}
                    onChange={(e) => updateEntry(index, 'accountName', e.target.value)}
                    placeholder="Cash Account"
                    className={`w-full px-2 py-1 text-sm border rounded focus:ring-1 focus:ring-blue-500 ${
                      errors[`entry_${index}_accountName`] ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors[`entry_${index}_accountName`] && (
                    <p className="text-red-500 text-xs mt-1">{errors[`entry_${index}_accountName`]}</p>
                  )}
                </div>

                <div className="md:col-span-1">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Amount *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={entry.amount}
                    onChange={(e) => updateEntry(index, 'amount', e.target.value)}
                    placeholder="0.00"
                    className={`w-full px-2 py-1 text-sm border rounded focus:ring-1 focus:ring-blue-500 ${
                      errors[`entry_${index}_amount`] ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors[`entry_${index}_amount`] && (
                    <p className="text-red-500 text-xs mt-1">{errors[`entry_${index}_amount`]}</p>
                  )}
                </div>

                <div className="md:col-span-1 flex items-end">
                  {entries.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeEntry(index)}
                      className="px-2 py-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                      title="Remove entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                <input
                  type="text"
                  value={entry.description}
                  onChange={(e) => updateEntry(index, 'description', e.target.value)}
                  placeholder="Entry description"
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Balance Summary */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-sm">
                <span className="font-medium text-gray-700">Total Debits: </span>
                <span className="text-blue-600 font-bold">${totalDebit.toFixed(2)}</span>
              </div>
              <div className="text-sm">
                <span className="font-medium text-gray-700">Total Credits: </span>
                <span className="text-blue-600 font-bold">${totalCredit.toFixed(2)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isBalanced ? (
                <>
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-700 font-medium">Balanced</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <span className="text-sm text-red-700 font-medium">Unbalanced</span>
                </>
              )}
            </div>
          </div>
          {errors.balance && (
            <p className="text-red-600 text-sm mt-2">{errors.balance}</p>
          )}
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex gap-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting || !isBalanced}
          className="flex-1 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Updating...' : 'Update Journal'}
        </button>
      </div>
    </form>
  );
};

export default EditJournalForm;