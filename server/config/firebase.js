const admin = require('firebase-admin');
const dotenv = require('dotenv');

dotenv.config();

// Initialize Firebase Admin SDK
// You can use either service account key file or environment variables
let firebaseConfig = {};

if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
  // If service account key is provided as JSON string in env
  firebaseConfig = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
} else if (process.env.FIREBASE_PROJECT_ID) {
  // Use individual environment variables
  firebaseConfig = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  };
} else {
  // Try to load from service account file
  try {
    const serviceAccount = require('../../firebase-service-account.json');
    firebaseConfig = serviceAccount;
  } catch (error) {
    console.warn('⚠️  Firebase service account not found. Using default configuration.');
    console.warn('   Please set up Firebase credentials in environment variables or firebase-service-account.json');
  }
}

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(firebaseConfig),
    });
    console.log('✅ Firebase Admin initialized successfully');
  } catch (error) {
    console.error('❌ Firebase initialization error:', error.message);
    console.error('💡 Make sure Firebase credentials are properly configured');
  }
}

const db = admin.firestore();

module.exports = { admin, db };
