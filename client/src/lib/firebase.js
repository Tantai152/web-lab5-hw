import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// Gracefully handle placeholder env keys so the UI always renders for demo/screenshot.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'demo-api-key',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'demo.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'demo-project',
};

let app;
try {
  app = initializeApp(firebaseConfig);
} catch (err) {
  console.warn('Firebase initialization failed (demo mode):', err.message);
}

export const auth = app ? getAuth(app) : null;
export const googleProvider = new GoogleAuthProvider();
export default app;