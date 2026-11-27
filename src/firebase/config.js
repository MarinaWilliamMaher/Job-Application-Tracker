import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAWFm_aysHxcnAwxaTPO1CJjR78BRQOvu0",
  authDomain: "job-application-tracker-9393b.firebaseapp.com",
  projectId: "job-application-tracker-9393b",
  storageBucket: "job-application-tracker-9393b.firebasestorage.app",
  messagingSenderId: "843239221666",
  appId: "1:843239221666:web:cc39a65a74ee3ec2922afb",
  measurementId: "G-ZVX9L743GE"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);