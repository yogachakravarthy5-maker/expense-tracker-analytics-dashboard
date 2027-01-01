# 🔧 TROUBLESHOOTING GUIDE

## "This site can't be reached" Error

If your browser shows "This site can't be reached" even though the server is running, try these solutions:

### 1. **Try Different Browsers**
- Chrome: `http://localhost:3000`
- Firefox: `http://localhost:3000`  
- Microsoft Edge: `http://localhost:3000`
- Internet Explorer: `http://localhost:3000`

### 2. **Try Different URLs**
The server automatically tries multiple ports. Check the console output for available URLs:
- `http://localhost:3000`
- `http://127.0.0.1:3000`
- `http://0.0.0.0:3000`
- Your local IP address (shown in console)

### 3. **Windows Firewall Solution**
```batch
# Temporarily disable Windows Defender Firewall
1. Press Win + R, type "firewall.cpl"
2. Click "Turn Windows Defender Firewall on or off"
3. Temporarily turn off firewall for Private networks
4. Try accessing the app again
5. Remember to turn firewall back on!
```

### 4. **Antivirus Software**
- Temporarily disable real-time protection
- Add Node.js to antivirus exceptions
- Add the project folder to exclusions

### 5. **Use Standalone Version**
If server issues persist, open `expense-tracker-standalone.html` directly in your browser:
- Right-click the file → "Open with" → Choose your browser
- This version works without a server but has limited functionality

### 6. **Network Reset (Advanced)**
```batch
# Run as Administrator in Command Prompt
ipconfig /flushdns
netsh winsock reset
netsh int ip reset
# Restart computer
```

### 7. **Alternative Ports**
If default ports are blocked, the server tries these automatically:
- 3000, 5000, 6000, 8000, 8080

### 8. **Check Running Processes**
```batch
# Check what's using port 3000
netstat -ano | findstr :3000
```

## Quick Solutions

### ✅ **FASTEST FIX**: Use Standalone Version
1. Open `expense-tracker-standalone.html` in any browser
2. Works immediately without server setup
3. Has sample data and basic functionality

### ✅ **SECOND FASTEST**: Try Different Browser
1. If Chrome doesn't work, try Firefox or Edge
2. Sometimes browsers cache connection issues

### ✅ **MOST RELIABLE**: Disable Firewall Temporarily
1. Turn off Windows Defender Firewall for Private networks
2. Start the server with `start-app.bat`
3. Access the app
4. Turn firewall back on

## Still Having Issues?

1. **Check the console output** - The server shows all available URLs
2. **Try the standalone HTML file** - Always works as a backup
3. **Use a different computer/phone** on the same network
4. **Contact support** with the exact error message

## Success Indicators

✅ **Server Started Successfully:**
```
✅ Server running successfully!
🌐 Access your app at:
   • http://localhost:3000
   • http://127.0.0.1:3000
```

✅ **Browser Working:**
- You see the Expense Tracker dashboard
- No "site can't be reached" errors
- Data loads properly

## Emergency Backup

If nothing works, the `expense-tracker-standalone.html` file contains a fully functional version with sample data that works without any server setup.