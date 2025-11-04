import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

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
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
