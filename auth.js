// ======================================
// PADHAI - LOGIN & SIGNUP FUNCTIONALITY
// ======================================

document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");

    const showSignup = document.getElementById("showSignup");
    const showLogin = document.getElementById("showLogin");

    const loginSection = document.getElementById("loginSection");
    const signupSection = document.getElementById("signupSection");

    // Switch to Signup
    if (showSignup) {
        showSignup.addEventListener("click", function (event) {
            event.preventDefault();

            loginSection.style.display = "none";
            signupSection.style.display = "block";
        });
    }

    // Switch to Login
    if (showLogin) {
        showLogin.addEventListener("click", function (event) {
            event.preventDefault();

            signupSection.style.display = "none";
            loginSection.style.display = "block";
        });
    }

    // Signup Form
    if (signupForm) {
        signupForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const name = document.getElementById("signupName").value.trim();
            const email = document.getElementById("signupEmail").value.trim();
            const password = document.getElementById("signupPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            if (!name || !email || !password || !confirmPassword) {
                alert("Please fill in all fields.");
                return;
            }

            if (password.length < 6) {
                alert("Password must contain at least 6 characters.");
                return;
            }

            if (password !== confirmPassword) {
                alert("Passwords do not match.");
                return;
            }

            alert("Signup successful! You can now log in.");

            signupForm.reset();

            signupSection.style.display = "none";
            loginSection.style.display = "block";
        });
    }

    // Login Form
    if (loginForm) {
        loginForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const email = document.getElementById("loginEmail").value.trim();
            const password = document.getElementById("loginPassword").value;

            if (!email || !password) {
                alert("Please enter your email and password.");
                return;
            }

            alert("Login interface is working! Real authentication will be added with the backend.");

            loginForm.reset();
        });
    }

});