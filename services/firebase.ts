import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "gen-lang-client-0134508390",
  appId: "1:616019660107:web:36b1f4c93a6ad9efdaacce",
  apiKey: "AIzaSyBshgFRzqIiJ9RsOP3PLxjvXJPZVYX9lu4",
  authDomain: "gen-lang-client-0134508390.firebaseapp.com",
  storageBucket: "gen-lang-client-0134508390.firebasestorage.app",
  messagingSenderId: "616019660107"
};

const app = initializeApp(firebaseConfig);

// Initialize Firestore with custom databaseId if provided
const firestoreDatabaseId = "ai-studio-copyofatualmente-ad4fae80-4ea5-4f9b-abeb-45ec9bacd966";
export const db = firestoreDatabaseId 
  ? initializeFirestore(app, { databaseId: firestoreDatabaseId })
  : getFirestore(app);

export const auth = getAuth(app);
export default app;
