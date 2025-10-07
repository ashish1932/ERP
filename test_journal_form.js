// Test script for the new journal creation form
// This demonstrates how the user-friendly form works

const sampleJournalData = {
  description: "Office supplies purchase",
  postingDate: "2024-10-06T14:30:00Z",
  entries: [
    {
      account: "6000",
      accountName: "Office Expenses",
      description: "Office supplies",
      type: "debit",
      amount: 250.00
    },
    {
      account: "2000",
      accountName: "Accounts Payable",
      description: "Vendor payment",
      type: "credit",
      amount: 250.00
    }
  ]
};

console.log("Sample journal data for testing:");
console.log(JSON.stringify(sampleJournalData, null, 2));

// Alternative: Plain text format
const plainTextFormat = `
Office supplies purchase - 2024-10-06

Debit: 6000 - Office Expenses - Office supplies - $250.00
Credit: 2000 - Accounts Payable - Vendor payment - $250.00
`;

console.log("\nAlternative plain text format:");
console.log(plainTextFormat);

// CSV format example
const csvFormat = `Type,Account Code,Account Name,Description,Amount
Debit,6000,Office Expenses,Office supplies,250.00
Credit,2000,Accounts Payable,Vendor payment,250.00`;

console.log("\nCSV format example:");
console.log(csvFormat);