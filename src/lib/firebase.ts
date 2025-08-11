// Import the functions you need from the SDKs you need
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  projectId: "emran-shop-bd-ia7jw",
  appId: "1:1017339824877:web:eaa825f49068af15045ae4",
  storageBucket: "emran-shop-bd-ia7jw.firebasestorage.app",
  apiKey: "AIzaSyA5w5z5iprOJ-DGuNX3atCEJv15Ytb4a38",
  authDomain: "emran-shop-bd-ia7jw.firebaseapp.com",
  messagingSenderId: "1017339824877",
};

// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
}

const auth = getAuth(app);

export { app, auth };
