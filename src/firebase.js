// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAXxzKDzquosVr6BBhRtK0vaPpWal3c7EI",
  authDomain: "larkana-e-services.firebaseapp.com",
  projectId: "larkana-e-services",
  storageBucket: "larkana-e-services.firebasestorage.app",
  messagingSenderId: "506342453714",
  appId: "1:506342453714:web:c270b016d8960ea2e2180b",
  measurementId: "G-SPJ3YPRGHL"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
