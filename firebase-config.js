// ==============================================
// Firebase Configuration
// ==============================================

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDnfvnoLWgNe9c6ntZR7gQCnjBt6sNv0MI",
  authDomain: "mspa-1.firebaseapp.com",
  projectId: "mspa-1",
  storageBucket: "mspa-1.firebasestorage.app",
  messagingSenderId: "292593492185",
  appId: "1:292593492185:web:0e0051b24ad126f8711ec8",
  measurementId: "G-JWFRVR3FZP"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firestore
const db = firebase.firestore();

// Collection references
const invoicesCollection = db.collection('invoices');
const logsCollection = db.collection('invoice_logs');

console.log('✅ Firebase initialized successfully');
