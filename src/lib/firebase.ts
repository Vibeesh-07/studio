// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth, connectAuthEmulator } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  "apiKey": "AIzaSyC5B1cNj_zc0DhWcfvrzULuh0BChfuUtLo",
  "authDomain": "bidhome-cry6v.firebaseapp.com",
  "projectId": "bidhome-cry6v",
  "storageBucket": "bidhome-cry6v.appspot.com",
  "messagingSenderId": "100720833705",
  "appId": "1:100720833705:web:c0a4ee58af9c3d8b9265b8",
  "measurementId": ""
};


// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

export { app, db, storage, auth };
