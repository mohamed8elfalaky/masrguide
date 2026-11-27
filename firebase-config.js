/* MasrGuide — Firebase config
   The app works fully WITHOUT Firebase (seed data + localStorage).
   To enable cloud sync, create a Firebase project, enable Firestore,
   and paste your web app config below, replacing the placeholder values.
   Places then sync with the Firestore collection "places". */
window.MG_FIREBASE_CONFIG = {
  apiKey: "PASTE_YOUR_API_KEY",
  authDomain: "PASTE_YOUR_PROJECT.firebaseapp.com",
  projectId: "PASTE_YOUR_PROJECT_ID",
  storageBucket: "PASTE_YOUR_PROJECT.appspot.com",
  messagingSenderId: "PASTE_YOUR_SENDER_ID",
  appId: "PASTE_YOUR_APP_ID"
};
