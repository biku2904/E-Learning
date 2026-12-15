
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";


const firebaseConfig = {
  apiKey: "AIzaSyCQlNSwwOM75G9Amz_w25rIDoZECl2blu4",
  authDomain: "smart-education-b0b3f.firebaseapp.com",
  projectId: "smart-education-b0b3f",
  storageBucket: "smart-education-b0b3f.firebasestorage.app",
  messagingSenderId: "830971835443",
  appId: "1:830971835443:web:cd905d44b46c4aeddb5f46a",
  measurementId: "G-258T723H7R"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const $ = (id) => document.getElementById(id);

// ---------- Error Messages ----------

const FRIENDLY_ERRORS = {
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/wrong-password": "Incorrect email or password.",
  "auth/user-not-found": "No account found with this email.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/email-already-in-use": "Email already registered.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/too-many-requests": "Too many attempts. Try again later.",
  "auth/network-request-failed": "Check your internet connection.",
  "auth/popup-blocked": "Google popup was blocked.",
  "auth/unauthorized-domain": "Domain not authorized in Firebase."
};

const showError = (err) => {
  $("message").style.color = "";
  $("message").textContent =
    FRIENDLY_ERRORS[err.code] || err.message;
};

const showSuccess = (text) => {
  $("message").style.color = "#188038";
  $("message").textContent = text;
};

const clearMessage = () => {
  $("message").textContent = "";
  $("message").style.color = "";
};

// ---------- Login / Register Switch ----------

function showView(name) {
  $("login-view").hidden = name !== "login";
  $("register-view").hidden = name !== "register";
  clearMessage();
}

$("show-register").addEventListener("click", () => showView("register"));
$("show-login").addEventListener("click", () => showView("login"));

// ---------- Email Login ----------

$("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearMessage();

  try {
    await signInWithEmailAndPassword(
      auth,
      $("login-email").value.trim(),
      $("login-password").value
    );
  } catch (err) {
    showError(err);
  }
});

// ---------- Register ----------

$("register-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearMessage();

  try {
    const name = $("reg-username").value.trim();

    const cred = await createUserWithEmailAndPassword(
      auth,
      $("reg-email").value.trim(),
      $("reg-password").value
    );

    await updateProfile(cred.user, {
      displayName: name
    });

  } catch (err) {
    showError(err);
  }
});

// ---------- Google Login ----------

document.querySelectorAll(".google-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();

    signInWithPopup(auth, new GoogleAuthProvider())
      .catch(showError);
  });
});

// ---------- Forgot Password ----------

$("forgot-password").addEventListener("click", async (e) => {
  e.preventDefault();

  const email = $("login-email").value.trim();

  if (!email) {
    showError({ message: "Enter your email first." });
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);
    showSuccess("Password reset email sent.");
  } catch (err) {
    showError(err);
  }
});


// ---------- Authentication State ----------

onAuthStateChanged(auth, async (user) => {

  if (user) {
    try {

      await createServerSession(user);

    } catch (error) {

      console.error("Session creation error:", error);

      showError(error);

      await signOut(auth);

    }
  }

});


// ---------- Create Express Session ----------

async function createServerSession(user) {

  const token = await user.getIdToken();

  const response = await fetch('/auth/session', {

    method: 'POST',

    credentials: 'same-origin',

    headers: {
      'Authorization': `Bearer ${token}`
    }

  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Unable to create login session');
  }

  window.location.replace('/home');

}
