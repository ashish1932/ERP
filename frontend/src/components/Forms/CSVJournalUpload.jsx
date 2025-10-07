import React, { useState } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle, X } from 'lucide-react';

const CSVJournalUpload = ({ onDataParsed, onCancel }) => {
  const [file, setFile] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [errors, setErrors] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile);
      setErrors([]);
      parseCSV(selectedFile);
    } else {
      setErrors(['Please select a valid CSV file']);
      setFile(null);
      setParsedData(null);
    }
  };

  const parseCSV = (csvFile) => {
    setIsProcessing(true);
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const csv = e.target.result;
        const lines = csv.split('\n').filter(line => line.trim());

        if (lines.length < 2) {
          throw new Error('CSV file must contain at least a header row and one data row');
        }

        // Parse header
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

        // Expected headers
        const expectedHeaders = ['type', 'account code', 'account name', 'description', 'amount'];
        const headerMap = {};

        expectedHeaders.forEach(expected => {
          const index = headers.findIndex(h =>
            h.includes(expected.replace(' ', '')) ||
            (expected === 'account code' && h.includes('account')) ||
            (expected === 'account name' && h.includes('name'))
          );
          if (index !== -1) {
            headerMap[expected] = index;
          }
        });

        // Check if all required headers are present
        const missingHeaders = expectedHeaders.filter(h => !(h in headerMap));
        if (missingHeaders.length > 0) {
          throw new Error(`Missing required columns: ${missingHeaders.join(', ')}`);
        }

        // Parse data rows
        const entries = [];
        const parseErrors = [];

        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim());

          if (values.length !== headers.length) {
            parseErrors.push(`Row ${i + 1}: Incorrect number of columns`);
            continue;
          }

          const type = values[headerMap['type']].toLowerCase();
          const account = values[headerMap['account code']];
          const accountName = values[headerMap['account name']];
          const description = values[headerMap['description']];
          const amountStr = values[headerMap['amount']].replace('$', '').replace(',', '');

          // Validate type
          if (!['debit', 'credit'].includes(type)) {
            parseErrors.push(`Row ${i + 1}: Type must be 'debit' or 'credit'`);
            continue;
          }

          // Validate account
          if (!account) {
            parseErrors.push(`Row ${i + 1}: Account code is required`);
            continue;
          }

          // Validate account name
          if (!accountName) {
            parseErrors.push(`Row ${i + 1}: Account name is required`);
            continue;
          }

          // Validate amount
          const amount = parseFloat(amountStr);
          if (isNaN(amount) || amount <= 0) {
            parseErrors.push(`Row ${i + 1}: Invalid amount`);
            continue;
          }

          entries.push({
            account,
            accountName,
            description: description || '',
            type,
            amount
          });
        }

        if (parseErrors.length > 0) {
          setErrors(parseErrors);
          setParsedData(null);
        } else {
          // Check balance
          const totalDebit = entries.filter(e => e.type === 'debit').reduce((sum, e) => sum + e.amount, 0);
          const totalCredit = entries.filter(e => e.type === 'credit').reduce((sum, e) => sum + e.amount, 0);

          setParsedData({
            entries,
            totalDebit,
            totalCredit,
            isBalanced: Math.abs(totalDebit - totalCredit) < 0.01
          });
          setErrors([]);
        }
      } catch (error) {
        setErrors([error.message]);
        setParsedData(null);
      } finally {
        setIsProcessing(false);
      }
    };

    reader.readAsText(csvFile);
  };

  const handleConfirm = () => {
    if (parsedData && parsedData.isBalanced) {
      onDataParsed({
        description: `Journal from CSV upload - ${file.name}`,
        postingDate: new Date().toISOString(),
        entries: parsedData.entries
      });
    }
  };

  const csvTemplate = `Type,Account Code,Account Name,Description,Amount
Debit,6000,Office Expenses,Office supplies,250.00
Credit,2000,Accounts Payable,Vendor payment,250.00`;

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-md font-medium text-gray-900 mb-2">Upload Journal Entries from CSV</h4>
        <p className="text-sm text-gray-600 mb-4">
          Upload a CSV file with journal entries. The file should have columns: Type, Account Code, Account Name, Description, Amount.
        </p>
      </div>

      {/* CSV Template */}
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <h5 className="text-sm font-medium text-blue-900 mb-2">CSV Template:</h5>
        <pre className="text-xs text-blue-800 bg-blue-100 p-2 rounded overflow-x-auto">
          {csvTemplate}
        </pre>
        <button
          onClick={() => {
            const blob = new Blob([csvTemplate], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'journal_template.csv';
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="mt-2 text-xs text-blue-600 hover:text-blue-800 underline"
        >
          Download Template
        </button>
      </div>

      {/* File Upload */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
        <div className="text-center">
          <Upload className="mx-auto h-12 w-12 text-gray-400" />
          <div className="mt-4">
            <label htmlFor="csv-upload" className="cursor-pointer">
              <span className="mt-2 block text-sm font-medium text-gray-900">
                {file ? file.name : 'Select CSV file'}
              </span>
              <input
                id="csv-upload"
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            <p className="mt-1 text-xs text-gray-500">
              CSV files only, up to 10MB
            </p>
          </div>
        </div>
      </div>

      {/* Processing Indicator */}
      {isProcessing && (
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-sm text-gray-600">Processing CSV...</span>
        </div>
      )}

      {/* Errors */}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 mr-2 flex-shrink-0" />
            <div>
              <h5 className="text-sm font-medium text-red-900 mb-2">Errors found:</h5>
              <ul className="text-sm text-red-800 space-y-1">
                {errors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Parsed Data Preview */}
      {parsedData && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center mb-3">
            <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
            <h5 className="text-sm font-medium text-green-900">CSV parsed successfully!</h5>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Total Debits: </span>
                <span className="text-green-600">${parsedData.totalDebit.toFixed(2)}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Total Credits: </span>
                <span className="text-green-600">${parsedData.totalCredit.toFixed(2)}</span>
              </div>
            </div>

            <div className="text-sm">
              <span className={`font-medium ${parsedData.isBalanced ? 'text-green-700' : 'text-red-700'}`}>
                {parsedData.isBalanced ? 'Entries are balanced' : 'Entries are not balanced'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!parsedData || !parsedData.isBalanced}
          className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Create Journal
        </button>
      </div>
    </div>
  );
};

export default CSVJournalUpload;
