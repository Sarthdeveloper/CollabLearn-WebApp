import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC2HdZiNuj8AwMZPoS6eY6NLPHKKcZAjPc",
  authDomain: "collablearn-real.firebaseapp.com",
  projectId: "collablearn-real",
  storageBucket: "collablearn-real.firebasestorage.app",
  messagingSenderId: "481007877311",
  appId: "1:481007877311:web:f40983b16adcc6699ada0a"
};
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);