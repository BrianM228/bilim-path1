import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, initializeFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Use initializeFirestore with long polling to bypass potential network/proxy issues
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
}, firebaseConfig.firestoreDatabaseId);

// Test Connection
async function testConnection() {
  try {
    // Only test if not on server side
    if (typeof window !== 'undefined') {
      await getDocFromServer(doc(db, '_connection_test_', 'check'));
    }
  } catch (error: any) {
    if (error.message?.includes('offline')) {
      console.warn("Firestore is offline or connection restricted.");
    }
  }
}
testConnection();
