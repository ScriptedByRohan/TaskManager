
const showMessage = (message, type = "error") => {
    const element = document.getElementById("message");
    if (!element) return;

    element.textContent = message;
    element.className = `message-${type}`;
};

const registerForm = document.getElementById("registerForm");
if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = registerForm.querySelector('button[type="submit"]');
        button.disabled = true;
        button.textContent = "Creating account...";

        const formData = new FormData(registerForm);

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.get("name"),
                    email: formData.get("email"),
                    password: formData.get("password")
                })
            });

            const result = await response.json();

            if (!response.ok) {
                showMessage(result.message || "Registration failed.");
                return;
            }

            sessionStorage.setItem("verificationEmail", formData.get("email"));
            window.location.href = "/verify-otp";

        } catch (error) {
            showMessage("Unable to connect. Please try again.");
        } finally {
            button.disabled = false;
            button.textContent = "Create account";
        }
    });
}

const verifyForm = document.getElementById("verifyForm");
if (verifyForm) {
    const emailInput = verifyForm.elements.email;
    emailInput.value = sessionStorage.getItem("verificationEmail") || "";

    verifyForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = verifyForm.querySelector('button[type="submit"]');
        button.disabled = true;
        button.textContent = "Verifying...";

        const formData = new FormData(verifyForm);

        try {
            const response = await fetch("/api/auth/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: formData.get("email"),
                    otp: formData.get("otp")
                })
            });

            const result = await response.json();

            if (!response.ok) {
                showMessage(result.message || "Verification failed.");
                return;
            }

            sessionStorage.removeItem("verificationEmail");
            showMessage("Email verified! Redirecting to login...", "success");

            setTimeout(() => {
                window.location.href = "/login";
            }, 1200);

        } catch (error) {
            showMessage("Unable to connect. Please try again.");
        } finally {
            button.disabled = false;
            button.textContent = "Verify account";
        }
    });
}

const resendButton = document.getElementById("resendOtp");
if (resendButton) {
    resendButton.addEventListener("click", async () => {
        const email = document.getElementById("email").value.trim();

        if (!email) {
            showMessage("Enter your email address first.");
            return;
        }

        resendButton.disabled = true;

        try {
            const response = await fetch("/api/auth/resend-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email })
            });

            const result = await response.json();

            showMessage(result.message || "If eligible, a new code has been sent.", "success");

        } catch (error) {
            showMessage("Unable to resend code.");
        } finally {
            resendButton.disabled = false;
        }
    });
}


// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = loginForm.querySelector('button[type="submit"]');
        const formData = new FormData(loginForm);

        button.disabled = true;
        button.textContent = "Signing in...";

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "same-origin",
                body: JSON.stringify({
                    email: formData.get("email"),
                    password: formData.get("password")
                })
            });

            const result = await response.json();

            if (!response.ok) {
                showMessage(result.message || "Login failed.");
                return;
            }

            window.location.href = "/dashboard";

        } catch (error) {
            showMessage("Unable to connect. Please try again.");
        } finally {
            button.disabled = false;
            button.textContent = "Sign in";
        }
    });
}

// LOGOUT
const logoutButton = document.getElementById("logoutButton");
if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
        try {
            const response = await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "same-origin"
            });

            if (response.ok) {
                window.location.href = "/login";
            }
        } catch (error) {
            alert("Logout failed. Please try again.");
        }
    });
}

const forgotPasswordForm = document.getElementById("forgotPasswordForm");
const verifyResetForm = document.getElementById("verifyResetForm");
const resetPasswordForm = document.getElementById("resetPasswordForm");

if (forgotPasswordForm && verifyResetForm && resetPasswordForm) {
    const resetMessage = document.getElementById("resetMessage");
    const resetEmail = document.getElementById("resetEmail");

    const showResetMessage = (message, type = "error") => {
        resetMessage.textContent = message;
        resetMessage.className = `message-${type}`;
    };

    let email = "";

    // STEP 1: Send OTP
    forgotPasswordForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        email = resetEmail.value.trim();

        const button = forgotPasswordForm.querySelector("button");
        button.disabled = true;
        button.textContent = "Sending...";

        try {
            const response = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Could not send OTP");
            }

            forgotPasswordForm.hidden = true;
            verifyResetForm.hidden = false;

            showResetMessage(result.message, "success");

        } catch (error) {
            showResetMessage(error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Send OTP";
        }
    });

    // STEP 2: Verify OTP
    verifyResetForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const otp = document.getElementById("resetOtp").value.trim();
        const button = verifyResetForm.querySelector("button");

        button.disabled = true;
        button.textContent = "Verifying...";

        try {
            const response = await fetch("/api/auth/verify-reset-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "OTP verification failed");
            }

            verifyResetForm.hidden = true;
            resetPasswordForm.hidden = false;

            showResetMessage(result.message, "success");

        } catch (error) {
            showResetMessage(error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Verify OTP";
        }
    });

    // STEP 3: Reset password
    resetPasswordForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const password = document.getElementById("newPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const button = resetPasswordForm.querySelector("button");

        if (password !== confirmPassword) {
            showResetMessage("Passwords do not match.");
            return;
        }

        button.disabled = true;
        button.textContent = "Resetting...";

        try {
            const response = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, confirmPassword })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Password reset failed");
            }

            resetPasswordForm.hidden = true;

            showResetMessage(
                "Password reset successful! Redirecting to login...",
                "success"
            );

            setTimeout(() => {
                window.location.href = "/login";
            }, 1500);

        } catch (error) {
            showResetMessage(error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Reset Password";
        }
    });
}
