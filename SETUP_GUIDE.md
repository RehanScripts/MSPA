# 🚀 Quick Setup Guide

Follow these steps to get your Invoice Generator up and running with Firebase.

## Step 1: Create Firebase Project (5 minutes)

1. Go to https://console.firebase.google.com/
2. Click **"Add project"**
3. Enter a project name (e.g., "My Invoice Generator")
4. Click **Continue**
5. Disable Google Analytics (optional) or configure it
6. Click **Create project**
7. Wait for the project to be created, then click **Continue**

## Step 2: Enable Firestore Database (2 minutes)

1. In the Firebase Console sidebar, click **"Firestore Database"**
2. Click **"Create database"**
3. Select **"Start in test mode"** (for development)
   - ⚠️ This allows public read/write for 30 days
   - You'll need to update security rules later
4. Choose a Cloud Firestore location (closest to your users)
5. Click **"Enable"**

## Step 3: Register Your Web App (3 minutes)

1. In Firebase Console, click the **gear icon** (Project Settings)
2. Scroll down to **"Your apps"** section
3. Click the **web icon** (`</>`)
4. Enter an app nickname (e.g., "Invoice Web App")
5. **Don't** check "Also set up Firebase Hosting" (unless you want to deploy)
6. Click **"Register app"**
7. You'll see a code snippet with your Firebase configuration

## Step 4: Configure Your App (2 minutes)

1. **Copy your Firebase configuration** from the Firebase Console
   
   It looks like this:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
     authDomain: "your-project.firebaseapp.com",
     projectId: "your-project",
     storageBucket: "your-project.appspot.com",
     messagingSenderId: "123456789012",
     appId: "1:123456789012:web:abcdef123456"
   };
   ```

2. **Open `firebase-config.js`** in your project folder

3. **Replace the placeholder values** with your actual Firebase configuration:
   ```javascript
   // Replace this:
   const firebaseConfig = {
       apiKey: "YOUR_API_KEY",
       authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
       // ...
   };
   
   // With your actual values:
   const firebaseConfig = {
       apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
       authDomain: "your-project.firebaseapp.com",
       // ...
   };
   ```

4. **Save the file**

## Step 5: Run Your Application (1 minute)

### Option A: Simple File Open (Quick Test)
1. Double-click `index.html` to open it in your browser
2. ⚠️ Some features may not work due to CORS restrictions

### Option B: Local Web Server (Recommended)

**Using Python:**
```bash
# Navigate to your project folder
cd /Users/rehanraispinjari/MSPA-1

# Start server (Python 3)
python3 -m http.server 8000

# OR Python 2
python -m SimpleHTTPServer 8000
```

**Using Node.js:**
```bash
# Install http-server globally (one time)
npm install -g http-server

# Start server
http-server -p 8000
```

**Using PHP:**
```bash
php -S localhost:8000
```

Then open your browser and go to: **http://localhost:8000**

## Step 6: Test Your Setup (2 minutes)

1. **Create a test invoice:**
   - Fill in company name: "Test Company"
   - Fill in client name: "Test Client"
   - Add at least one line item
   - Click **"Preview Invoice"**
   - Click **"💾 Save to Database"**

2. **Check if it saved:**
   - You should see a success message
   - Go to Firebase Console > Firestore Database
   - You should see a new document in the `invoices` collection

3. **View invoice history:**
   - Click **"📊 View Invoice History"**
   - You should see your test invoice in the table
   - Check the **"📝 Activity Logs"** tab to see the creation log

## 🎉 You're Done!

Your Invoice Generator is now fully functional with Firebase backend!

## 🔒 Important: Update Security Rules (Before Production)

⚠️ **Test mode expires in 30 days!** Update your Firestore security rules:

1. Go to Firebase Console > Firestore Database > **Rules**
2. Copy the rules from `firestore.rules` file in your project
3. Choose the appropriate rule set:
   - **Development**: Allow all access (insecure)
   - **Public Access**: Allow public read/write (use with caution)
   - **Production**: Require authentication (recommended)
4. Click **"Publish"**

## 🆘 Troubleshooting

### "Permission denied" error
- Check that Firestore is in **test mode** or your security rules allow access
- Make sure your Firebase configuration is correct

### Invoices not appearing in history
- Check Firebase Console > Firestore Database to see if data is being saved
- Check browser console (F12) for error messages
- Verify your Firebase configuration in `firebase-config.js`

### Can't save invoices
- Ensure you filled in all required fields (company name, client name, at least one line item)
- Check browser console for error messages
- Verify Firestore is enabled in your Firebase project

## 📚 Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Customize the colors and styling in `styles.css`
- Add authentication for secure access
- Deploy to Firebase Hosting for public access

## 💡 Tips

- **Backup your data**: Export your Firestore data regularly
- **Monitor usage**: Check Firebase Console for usage statistics
- **Set up billing alerts**: Firebase has a generous free tier, but set alerts just in case
- **Version control**: Use Git to track changes to your code

---

**Need help?** Check the [README.md](README.md) or Firebase documentation.
