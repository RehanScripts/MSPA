# 📄 Invoice Generator with Firebase

A modern, professional invoice generator with Firebase backend integration for storing invoices and tracking activity logs.

## ✨ Features

- **Modern UI Design** - Clean, professional interface with smooth animations
- **Invoice Creation** - Create detailed invoices with line items, taxes, and notes
- **Company Logo Upload** - Add your company logo to invoices
- **PDF Export** - Download invoices as PDF files
- **Firebase Integration** - Save invoices to Firebase Firestore database
- **Invoice History** - View all created invoices in a searchable table
- **Activity Logs** - Track all invoice actions (created, updated, deleted, downloaded)
- **Statistics Dashboard** - View total invoices, amounts, and more
- **Responsive Design** - Works on desktop, tablet, and mobile devices

## 🚀 Getting Started

### Prerequisites

- A web browser (Chrome, Firefox, Safari, or Edge)
- A Firebase account (free tier is sufficient)

### Firebase Setup

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add project" and follow the setup wizard
   - Give your project a name (e.g., "Invoice Generator")

2. **Enable Firestore Database**
   - In your Firebase project, go to "Firestore Database"
   - Click "Create database"
   - Start in **test mode** (for development) or **production mode** (for production)
   - Choose a Cloud Firestore location

3. **Get Firebase Configuration**
   - In Firebase Console, go to Project Settings (gear icon)
   - Scroll down to "Your apps" section
   - Click the web icon (`</>`) to add a web app
   - Register your app with a nickname
   - Copy the Firebase configuration object

4. **Update Firebase Configuration**
   - Open `firebase-config.js` in your project
   - Replace the placeholder values with your Firebase configuration:

   ```javascript
   const firebaseConfig = {
       apiKey: "YOUR_API_KEY",
       authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
       projectId: "YOUR_PROJECT_ID",
       storageBucket: "YOUR_PROJECT_ID.appspot.com",
       messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
       appId: "YOUR_APP_ID"
   };
   ```

5. **Configure Firestore Security Rules** (Important!)
   - In Firebase Console, go to Firestore Database > Rules
   - For development, you can use these rules (⚠️ **NOT for production**):

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if true;
       }
     }
   }
   ```

   - For production, implement proper authentication and security rules

### Running the Application

1. **Option 1: Local File System**
   - Simply open `index.html` in your web browser
   - Note: Some features may be limited due to CORS restrictions

2. **Option 2: Local Web Server (Recommended)**
   - Using Python:
     ```bash
     # Python 3
     python -m http.server 8000
     
     # Python 2
     python -m SimpleHTTPServer 8000
     ```
   - Using Node.js (http-server):
     ```bash
     npx http-server -p 8000
     ```
   - Using PHP:
     ```bash
     php -S localhost:8000
     ```
   - Open `http://localhost:8000` in your browser

3. **Option 3: Deploy to Firebase Hosting**
   - Install Firebase CLI: `npm install -g firebase-tools`
   - Login: `firebase login`
   - Initialize: `firebase init hosting`
   - Deploy: `firebase deploy`

## 📖 Usage Guide

### Creating an Invoice

1. **Company Information**
   - Upload your company logo (optional)
   - Enter your company name, address, email, and phone

2. **Invoice Information**
   - Click "Generate" to create a unique invoice number
   - Set the invoice date and due date

3. **Client Information**
   - Enter client name, address, email, and phone

4. **Line Items**
   - Add items with description, quantity, rate, and tax percentage
   - Click "+ Add Line Item" to add more items
   - Click "Remove" to delete an item

5. **Additional Notes**
   - Add payment terms, thank you message, or other notes

6. **Actions**
   - **Preview Invoice**: See how your invoice looks
   - **Save to Database**: Save the invoice to Firebase
   - **Download PDF**: Export the invoice as a PDF file
   - **Clear All**: Reset the form

### Viewing Invoice History

1. Click "📊 View Invoice History" button on the main page
2. View statistics dashboard showing:
   - Total number of invoices
   - Total amount
   - Paid amount
   - Pending amount

3. **Table View**
   - See all invoices in a sortable table
   - Click "👁️ View" to see invoice details
   - Click "🗑️" to delete an invoice
   - Use the search bar to find specific invoices

4. **Activity Logs View**
   - Switch to "📝 Activity Logs" tab
   - See all actions performed on invoices
   - Color-coded by action type (created, updated, deleted, downloaded)

## 🗂️ Project Structure

```
MSPA-1/
├── index.html              # Main invoice creation page
├── history.html            # Invoice history and logs page
├── styles.css              # Main stylesheet
├── history-styles.css      # History page specific styles
├── app.js                  # Main application logic
├── history.js              # History page logic
├── firebase-config.js      # Firebase configuration
├── firebase-service.js     # Firebase service functions
└── README.md              # This file
```

## 🔧 Customization

### Changing Colors

Edit the CSS variables in `styles.css`:

```css
:root {
    --primary-color: #2563eb;
    --primary-hover: #1d4ed8;
    --secondary-color: #64748b;
    --success-color: #10b981;
    --danger-color: #ef4444;
    /* ... */
}
```

### Modifying Invoice Template

Edit the `generateInvoiceHTML()` function in `app.js` to customize the invoice layout.

### Adding Payment Status

You can extend the invoice data structure to include payment status:

1. Add a status field in the form
2. Update `saveInvoiceToFirebase()` to include the status
3. Modify the history page to display and filter by status

## 📊 Database Structure

### Invoices Collection

```javascript
{
  invoiceNumber: "INV-202411-1234",
  invoiceDate: "2024-11-04",
  dueDate: "2024-12-04",
  companyInfo: {
    name: "Company Name",
    address: "Company Address",
    email: "company@email.com",
    phone: "123-456-7890"
  },
  clientInfo: {
    name: "Client Name",
    address: "Client Address",
    email: "client@email.com",
    phone: "098-765-4321"
  },
  lineItems: [
    {
      description: "Service/Product",
      quantity: 1,
      rate: 100,
      taxPercent: 10,
      subtotal: 100,
      taxAmount: 10,
      total: 110
    }
  ],
  totals: {
    subtotal: 100,
    tax: 10,
    total: 110
  },
  notes: "Payment terms...",
  logo: "data:image/png;base64,...",
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### Invoice Logs Collection

```javascript
{
  invoiceNumber: "INV-202411-1234",
  action: "CREATED",
  details: "Invoice created with 3 items",
  metadata: {
    invoiceId: "abc123",
    total: 110
  },
  timestamp: Timestamp
}
```

## 🔒 Security Considerations

1. **Firestore Security Rules**: Implement proper authentication and authorization
2. **API Keys**: Consider using environment variables for sensitive data
3. **Input Validation**: All user inputs are validated before saving
4. **XSS Prevention**: HTML is escaped to prevent cross-site scripting

## 🐛 Troubleshooting

### Firebase Connection Issues

- Check that your Firebase configuration is correct
- Verify that Firestore is enabled in your Firebase project
- Check browser console for error messages
- Ensure security rules allow read/write access

### PDF Generation Issues

- Make sure you have an active internet connection (for CDN libraries)
- Check that the invoice preview is generated before downloading
- Try a different browser if issues persist

### Invoices Not Saving

- Check Firebase Console > Firestore Database to see if data is being written
- Verify your security rules allow write access
- Check browser console for error messages

## 📝 License

This project is open source and available for personal and commercial use.

## 🤝 Contributing

Feel free to fork this project and submit pull requests for improvements!

## 📧 Support

For issues or questions, please check the Firebase documentation or create an issue in the project repository.

---

**Happy Invoicing! 🎉**
