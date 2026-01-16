# Firebase Setup Guide

This application now uses **Firebase Firestore** as the database instead of MySQL.

## Prerequisites

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Firestore Database in your Firebase project
3. Get your Firebase service account credentials

## Setup Instructions

### Option 1: Using Service Account JSON File (Recommended)

1. Go to Firebase Console → Project Settings → Service Accounts
2. Click "Generate New Private Key" to download the service account JSON file
3. Save the file as `firebase-service-account.json` in the project root directory
4. The application will automatically detect and use this file

### Option 2: Using Environment Variables

1. Create a `.env` file in the project root (copy from `.env.example`)
2. Set the following environment variables:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email
```

**Note:** When setting `FIREBASE_PRIVATE_KEY`, make sure to include the full key including `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----`. If using a `.env` file, you may need to wrap it in quotes or use a single-line format.

### Option 3: Using JSON String

You can also provide the entire service account key as a JSON string:

```env
FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account","project_id":"...","private_key":"...","client_email":"..."}'
```

## Firestore Security Rules

Set up appropriate security rules in Firebase Console. For development, you can use:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**Note:** For production, implement proper security rules based on your requirements.

## Collections Structure

The application uses the following Firestore collections:

- `users` - User accounts
- `transactions` - Financial transactions
- `categories` - Transaction categories
- `accounts` - User accounts (bank accounts, cash, etc.)
- `budgets` - Budget plans
- `recurring_transactions` - Recurring transaction templates

## Migration Notes

- All Sequelize models have been replaced with Firebase services
- MySQL dependencies have been removed from `package.json`
- The database connection is now handled through Firebase Admin SDK
- All routes have been updated to use Firebase services

## Testing

After setting up Firebase:

1. Start the server: `npm run server`
2. Check the console for Firebase initialization message
3. Test the API endpoints to ensure everything works

## Troubleshooting

### Firebase initialization error
- Verify your service account credentials are correct
- Check that Firestore is enabled in your Firebase project
- Ensure the service account has proper permissions

### Authentication errors
- Make sure JWT_SECRET is set in your `.env` file
- Verify token expiration settings

### Data not appearing
- Check Firestore security rules
- Verify the collections are being created correctly
- Check server logs for any errors
