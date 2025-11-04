import { useState } from 'react';
import { auth } from '../config/firebase';
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup 
} from 'firebase/auth';

const AuthTest = () => {
  const [email, setEmail] = useState('test@example.com');
  const [password, setPassword] = useState('test123456');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const testSignup = async () => {
    setResult('');
    setError('');
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      setResult(`✅ Signup successful! User: ${userCredential.user.email}`);
      console.log('Signup success:', userCredential);
    } catch (err) {
      setError(`❌ Signup failed: ${err.code} - ${err.message}`);
      console.error('Signup error:', err);
    }
  };

  const testLogin = async () => {
    setResult('');
    setError('');
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      setResult(`✅ Login successful! User: ${userCredential.user.email}`);
      console.log('Login success:', userCredential);
    } catch (err) {
      setError(`❌ Login failed: ${err.code} - ${err.message}`);
      console.error('Login error:', err);
    }
  };

  const testGoogleSignIn = async () => {
    setResult('');
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      setResult(`✅ Google sign-in successful! User: ${userCredential.user.email}`);
      console.log('Google sign-in success:', userCredential);
    } catch (err) {
      setError(`❌ Google sign-in failed: ${err.code} - ${err.message}`);
      console.error('Google sign-in error:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="card">
          <h1 className="text-3xl font-bold mb-6">🔥 Firebase Auth Test</h1>
          
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="test@example.com"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="test123456"
              />
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <button onClick={testSignup} className="btn-primary w-full">
              Test Signup
            </button>
            <button onClick={testLogin} className="btn-secondary w-full">
              Test Login
            </button>
            <button onClick={testGoogleSignIn} className="btn-secondary w-full">
              Test Google Sign-In
            </button>
          </div>

          {result && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg mb-4">
              <p className="text-green-800 font-semibold">{result}</p>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-4">
              <p className="text-red-800 font-semibold">{error}</p>
              <p className="text-sm text-red-600 mt-2">
                Check the browser console for more details
              </p>
            </div>
          )}

          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-bold text-blue-900 mb-2">📋 Setup Checklist:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>✓ Firebase project created</li>
              <li>✓ Firebase config added</li>
              <li>? Email/Password auth enabled in Firebase Console</li>
              <li>? Google auth enabled in Firebase Console</li>
              <li>? localhost added to authorized domains</li>
            </ul>
            <a 
              href="https://console.firebase.google.com/project/mspa-1/authentication"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline text-sm mt-2 inline-block"
            >
              → Open Firebase Console
            </a>
          </div>

          <div className="mt-4">
            <a href="/" className="text-primary-600 hover:underline">
              ← Back to Landing Page
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthTest;
