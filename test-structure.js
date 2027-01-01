// Simple test to verify project structure
const fs = require('fs');
const path = require('path');

console.log('🧪 Testing Expense Tracker Project Structure...\n');

const requiredFiles = [
  'package.json',
  '.env',
  'README.md',
  'backend/server.js',
  'backend/models/Expense.js',
  'backend/models/Budget.js',
  'backend/controllers/expenseController.js',
  'backend/controllers/budgetController.js',
  'backend/controllers/summaryController.js',
  'backend/routes/expenses.js',
  'backend/routes/budget.js',
  'backend/routes/summary.js',
  'frontend/index.html',
  'frontend/css/style.css',
  'frontend/js/app.js'
];

let allFilesExist = true;

requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    const stats = fs.statSync(filePath);
    console.log(`✅ ${file} (${stats.size} bytes)`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    allFilesExist = false;
  }
});

console.log('\n📊 Project Statistics:');
console.log(`Total files checked: ${requiredFiles.length}`);

if (allFilesExist) {
  console.log('🎉 All required files are present!');
  console.log('\n🚀 Next steps:');
  console.log('1. Install Node.js if not already installed');
  console.log('2. Install MongoDB or set up MongoDB Atlas');
  console.log('3. Run: npm install');
  console.log('4. Run: npm start');
  console.log('5. Open http://localhost:5000 in your browser');
} else {
  console.log('⚠️  Some files are missing. Please check the project structure.');
}

console.log('\n📋 Features included:');
console.log('• Full CRUD operations for expenses/income');
console.log('• Budget management with progress tracking');
console.log('• Analytics dashboard with charts');
console.log('• Advanced filtering and search');
console.log('• Responsive mobile-friendly design');
console.log('• MongoDB integration with Mongoose');
console.log('• RESTful API with Express.js');
console.log('• Modern vanilla JavaScript frontend');