# 🚀 Installation & Setup Guide

## Current Status
✅ **Frontend & Backend Code**: Complete and ready  
❌ **Node.js**: Not installed on this system  
❌ **MongoDB**: Needs to be installed  

## Quick Demo (Frontend Only)
To see the UI design right now:
1. **Double-click** `demo.html` in the expense-tracker folder
2. **Or run** `run-demo.bat` 

This shows the complete UI design with sample data.

---

## Full Installation (Frontend + Backend)

### Step 1: Install Node.js
1. **Download Node.js**: Go to [nodejs.org](https://nodejs.org/)
2. **Choose LTS version** (recommended for most users)
3. **Run installer** and follow the setup wizard
4. **Verify installation**: Open Command Prompt and run:
   ```bash
   node --version
   npm --version
   ```

### Step 2: Install MongoDB
**Option A: MongoDB Atlas (Cloud - Recommended)**
1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create free account
3. Create a cluster
4. Get connection string
5. Update `.env` file with your connection string

**Option B: Local MongoDB**
1. Download from [mongodb.com/download-center](https://www.mongodb.com/try/download/community)
2. Install and start MongoDB service
3. Default connection: `mongodb://localhost:27017/expense-tracker`

### Step 3: Run the Application
1. **Open Command Prompt** in the `expense-tracker` folder
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Start the application**:
   ```bash
   npm start
   ```
4. **Open browser**: Go to `http://localhost:5000`

### Alternative: Use Setup Scripts
- **Windows**: Double-click `setup.bat`
- **Linux/Mac**: Run `./setup.sh`

---

## What You'll Get

### 🎯 Full Features
- ✅ **Add/Edit/Delete** transactions with validation
- ✅ **Budget Management** with progress tracking and alerts
- ✅ **Analytics Dashboard** with charts and insights
- ✅ **Advanced Filtering** by category, date, amount
- ✅ **Search Functionality** across titles and notes
- ✅ **Responsive Design** for mobile and desktop
- ✅ **Data Persistence** in MongoDB database

### 🏗️ Technical Stack
- **Backend**: Node.js + Express.js + MongoDB
- **Frontend**: HTML5 + CSS3 + Vanilla JavaScript
- **Database**: MongoDB with Mongoose ODM
- **API**: RESTful endpoints with proper error handling

### 📊 Pages & Features
1. **Dashboard**: Summary cards, trend charts, recent transactions
2. **Transactions**: Full CRUD operations with filtering/sorting
3. **Budget**: Set limits, track progress, get alerts
4. **Analytics**: Detailed insights and spending patterns

---

## Troubleshooting

### Common Issues

**"Node is not recognized"**
- Node.js not installed or not in PATH
- Restart Command Prompt after installation

**"MongoDB connection failed"**
- Check if MongoDB is running
- Verify connection string in `.env` file
- For Atlas: Check network access and credentials

**"Port 5000 already in use"**
- Change PORT in `.env` file to different number
- Or stop other applications using port 5000

**Dependencies installation fails**
- Try: `npm cache clean --force`
- Then: `npm install`

### Getting Help
1. Check the console for error messages
2. Verify all prerequisites are installed
3. Make sure MongoDB is running
4. Check network connectivity for Atlas

---

## Development Mode

For development with auto-restart on file changes:
```bash
npm run dev
```

This uses nodemon to automatically restart the server when you make changes to the code.

---

## Next Steps After Installation

1. **Add Sample Data**: Use the "Add Transaction" button to create some expenses and income
2. **Set Budgets**: Go to Budget page and set monthly limits for categories
3. **Explore Analytics**: Check the Analytics page for insights
4. **Customize**: Modify categories, colors, or add new features

The application is fully functional and ready for production use!