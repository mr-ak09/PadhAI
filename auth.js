
// PADHAI - LOGIN & SIGNUP FUNCTIONALITY


document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");

    const showSignup = document.getElementById("showSignup");
    const showLogin = document.getElementById("showLogin");

    const loginSection = document.getElementById("loginSection");
    const signupSection = document.getElementById("signupSection");

    const API_URL = "http://localhost:8080/api/auth";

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
        signupForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const name = document.getElementById("signupName").value.trim();
            const email = document.getElementById("signupEmail").value.trim();
            const password = document.getElementById("signupPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            if (!name || !email || !password || !confirmPassword) {
                alert("Please fill in all fields.");
                return;
            }

            if (password.length < 8) {
                alert("Password must contain at least 8 characters.");
                return;
            }

            if (password !== confirmPassword) {
                alert("Passwords do not match.");
                return;
            }

            try {
                const response = await fetch(`${API_URL}/register`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: name,
                        email: email,
                        password: password
                    })
                });

                const message = await response.text();

                if (!response.ok) {
                    throw new Error(message);
                }

                alert("Signup successful! You can now log in.");

                signupForm.reset();

                document.getElementById("loginEmail").value = email;

                signupSection.style.display = "none";
                loginSection.style.display = "block";

            } catch (error) {
                alert(error.message || "Signup failed. Please try again.");
            }
        });
    }

    // Login Form
    if (loginForm) {
        loginForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const email = document.getElementById("loginEmail").value.trim();
            const password = document.getElementById("loginPassword").value;

            if (!email || !password) {
                alert("Please enter your email and password.");
                return;
            }

            try {
                const response = await fetch(`${API_URL}/login`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        typeof data === "string" ? data : "Invalid email or password."
                    );
                }

                // Store JWT token and user information
                localStorage.setItem("padhai_token", data.token);

                localStorage.setItem("padhai_demo_user", JSON.stringify({
                    name: data.name,
                    email: data.email
                }));

                localStorage.setItem("padhai_logged_in", "true");

                alert("Login successful! Welcome to PadhAI.");

                loginForm.reset();

                window.location.href = "dashboard.html";

            } catch (error) {
                alert(error.message || "Login failed. Please try again.");
            }
        });
    }

});