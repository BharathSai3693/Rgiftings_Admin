import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyDQaHYa3SxEz2_SZLkZoR0nXwV02Trdk04',
  authDomain: 'rgiftings-6dc36.firebaseapp.com',
  projectId: 'rgiftings-6dc36',
  storageBucket: 'rgiftings-6dc36.firebasestorage.app',
  messagingSenderId: '1061821893310',
  appId: '1:1061821893310:web:725a9ce15db5e7bb212cef',
  measurementId: 'G-951ZCDXN2P',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
