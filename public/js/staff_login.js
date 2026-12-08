/* ============================================================
    MB.EA STAFF LOGIN — direct role-based authentication
   ============================================================ */

document.addEventListener("DOMContentLoaded", function () {

    var sectionPortal       = document.getElementById("section-portal");
    var sectionLogin        = document.getElementById("section-login");
    var btnRolePsychiatrist = document.getElementById("btn-role-psychiatrist");
    var btnRoleCoach        = document.getElementById("btn-role-coach");
    var btnBackPortal       = document.getElementById("btn-back-portal");
    var loginForm           = document.getElementById("login-form");
    var emailInput          = document.getElementById("email");
    var passwordInput       = document.getElementById("password");
    var eyeToggle           = document.getElementById("eye-toggle");
    var rememberCheck       = document.getElementById("remember-me");
    var errorBox            = document.getElementById("error-box");
    var errorMsg            = document.getElementById("error-message");
    var btnSubmit           = document.getElementById("btn-submit");
    var submitText          = document.getElementById("submit-text");
    var selectedRoleInput   = document.getElementById("selected-role");
    var roleSubtitle        = document.getElementById("role-subtitle");
    var rolePill            = document.getElementById("role-pill");
    var loginRoleIcon       = document.getElementById("login-role-icon");

    // Loading screen shown while the browser fetches the dashboard.
    var loadingScreen       = document.getElementById("loading-screen");
    var loadingCircle       = document.getElementById("loading-circle");
    var loadingRoleIconSpin = document.getElementById("loading-role-icon-spinner");
    var loadingTextWrap     = document.getElementById("loading-text");
    var loadingLabel        = document.getElementById("loading-label");
    var loadingRoleName     = document.getElementById("loading-role-name");
    var mismatchOverlay     = document.getElementById("mismatch-overlay");
    var mismatchSelected    = document.getElementById("mismatch-selected");
    var mismatchActual      = document.getElementById("mismatch-actual");
    var mismatchCorrectLbl  = document.getElementById("mismatch-correct-label");
    var mismatchYes         = document.getElementById("mismatch-yes");
    var mismatchNo          = document.getElementById("mismatch-no");

    var currentRole = "Psychiatrist";
    var pendingRoleChallenge = null;
    var pendingActualRole = null;

    // ── Helpers ──────────────────────────────────────────────
    function show(el) { if (el) el.classList.remove("hidden"); }
    function hide(el) { if (el) el.classList.add("hidden"); }
    function reIcons() { if (window.feather) window.feather.replace(); }

    function showError(msg) {
        if (errorMsg) errorMsg.textContent = msg;
        show(errorBox);
    }

    function clearError() { hide(errorBox); }

    // ── Section transitions ───────────────────────────────────
    function animateToSection(target) {
        var current = sectionPortal.classList.contains("hidden") ? sectionLogin : sectionPortal;
        if (!target || current === target) return;

        current.style.transition = "opacity 0.22s ease, transform 0.22s ease";
        current.style.opacity    = "0";
        current.style.transform  = "translateY(-8px)";

        show(target);
        target.style.transition = "opacity 0.22s ease, transform 0.22s ease";
        target.style.opacity    = "0";
        target.style.transform  = "translateY(10px)";

        requestAnimationFrame(function () {
            target.style.opacity   = "1";
            target.style.transform = "translateY(0)";
        });

        setTimeout(function () {
            hide(current);
            current.style.cssText   = "";
            target.style.transition = "";
        }, 240);
    }

    function showPortal() {
        clearError();
        animateToSection(sectionPortal);
        reIcons();
    }

    function showLoginFor(role) {
        currentRole = role;
        if (selectedRoleInput) selectedRoleInput.value = role;

        if (rolePill) {
            rolePill.textContent = role;
            rolePill.className   = "role-pill " + (role === "Life Coach" ? "role-pill-green" : "role-pill-blue");
        }

        if (roleSubtitle) {
            roleSubtitle.textContent = role === "Life Coach"
                ? "Coaching sessions and lifestyle tracking"
                : "Patient assessments and prescriptions";
        }

        if (loginRoleIcon) {
            loginRoleIcon.setAttribute("data-feather", role === "Life Coach" ? "heart" : "cpu");
        }

        clearError();
        animateToSection(sectionLogin);
        reIcons();
    }

    // ── Role selection ────────────────────────────────────────
    if (btnRolePsychiatrist) {
        btnRolePsychiatrist.addEventListener("click", function (e) {
            e.preventDefault();
            showLoginFor("Psychiatrist");
        });
    }

    if (btnRoleCoach) {
        btnRoleCoach.addEventListener("click", function (e) {
            e.preventDefault();
            showLoginFor("Life Coach");
        });
    }

    if (btnBackPortal) {
        btnBackPortal.addEventListener("click", function (e) {
            e.preventDefault();
            showPortal();
        });
    }

    // ── Password toggle ───────────────────────────────────────
    var pwVisible = false;
    if (eyeToggle && passwordInput) {
        eyeToggle.addEventListener("click", function (e) {
            e.preventDefault(); e.stopPropagation();
            pwVisible = !pwVisible;
            passwordInput.type    = pwVisible ? "text" : "password";
            eyeToggle.textContent = pwVisible ? "Hide" : "Show";
            if (passwordInput.value) {
                passwordInput.focus();
                passwordInput.setSelectionRange(passwordInput.value.length, passwordInput.value.length);
            }
        });
    }

    // ── Remember me restore ───────────────────────────────────
    try {
        var saved = localStorage.getItem("mbea_email") || "";
        if (saved && emailInput) {
            emailInput.value = saved;
            if (rememberCheck) rememberCheck.checked = true;
        }
    } catch (e) {}

    function showLoading(role) {
        if (!loadingScreen) return;
        show(loadingScreen);
        hide(loadingTextWrap);

        if (loadingLabel) loadingLabel.textContent = "Verifying credentials";
        var isCoach = role === "Life Coach";
        if (loadingCircle) loadingCircle.className = "loading-circle " + (isCoach ? "green-role" : "blue-role");
        if (loadingRoleIconSpin) loadingRoleIconSpin.setAttribute("data-feather", isCoach ? "heart" : "cpu");
        if (loadingRoleName) {
            loadingRoleName.textContent = role;
            loadingRoleName.className = "loading-role " + (isCoach ? "green-role" : "blue-role");
        }

        reIcons();
        show(loadingTextWrap);
    }

    function showLoadingStage(label) {
        if (loadingLabel) loadingLabel.textContent = label;
    }

    function resetLoginForm() {
        hide(loadingScreen);
        if (btnSubmit) {
            btnSubmit.disabled = false;
            btnSubmit.classList.remove("is-loading");
        }
        if (submitText) submitText.textContent = "Sign In";
    }

    function showRoleMismatch(result) {
        pendingRoleChallenge = result.challenge;
        pendingActualRole = result.actual_role;
        if (mismatchSelected) mismatchSelected.textContent = result.selected_role;
        if (mismatchActual) mismatchActual.textContent = result.actual_role;
        if (mismatchCorrectLbl) mismatchCorrectLbl.textContent = result.actual_role;
        resetLoginForm();
        show(mismatchOverlay);
        reIcons();
    }

    async function confirmRoleAndSignIn() {
        if (!pendingRoleChallenge) return;

        hide(mismatchOverlay);
        showLoading(pendingActualRole);
        showLoadingStage("Signing in");
        if (mismatchYes) mismatchYes.disabled = true;

        try {
            var token = loginForm.querySelector('input[name="_token"]').value;
            var response = await fetch(loginForm.dataset.confirmUrl, {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Accept": "application/json",
                    "X-Requested-With": "XMLHttpRequest",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ _token: token, challenge: pendingRoleChallenge })
            });
            var result = await response.json().catch(function () { return {}; });

            if (!response.ok || !result.redirect) {
                resetLoginForm();
                pendingRoleChallenge = null;
                showError(result.message || "Role confirmation expired. Please sign in again.");
                return;
            }

            window.location.assign(result.redirect);
        } catch (error) {
            resetLoginForm();
            showError("Unable to complete sign-in. Please try again.");
        } finally {
            if (mismatchYes) mismatchYes.disabled = false;
        }
    }

    async function cancelRoleConfirmation() {
        if (mismatchNo) mismatchNo.disabled = true;
        var cancellationFailed = false;

        try {
            var token = loginForm.querySelector('input[name="_token"]').value;
            await fetch(loginForm.dataset.cancelUrl, {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Accept": "application/json",
                    "X-Requested-With": "XMLHttpRequest",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ _token: token })
            });
        } catch (error) {
            cancellationFailed = true;
        } finally {
            pendingRoleChallenge = null;
            hide(mismatchOverlay);
            if (passwordInput) passwordInput.value = "";
            resetLoginForm();
            showError(cancellationFailed
                ? "Sign-in was not completed. Refresh the page before trying again."
                : "Sign-in cancelled. Select the correct role and try again.");
            if (mismatchNo) mismatchNo.disabled = false;
        }
    }

    if (mismatchYes) mismatchYes.addEventListener("click", confirmRoleAndSignIn);
    if (mismatchNo) mismatchNo.addEventListener("click", cancelRoleConfirmation);

    // ── Verify once; require confirmation when the selected role differs ──
    async function doRealLogin(email, role) {
        if (submitText) submitText.textContent = "Signing in...";

        if (rememberCheck && rememberCheck.checked) {
            try { localStorage.setItem("mbea_email", email); } catch (e) {}
        }

        showLoading(role);

        try {
            var response = await fetch(loginForm.action, {
                method: loginForm.method.toUpperCase(),
                body: new FormData(loginForm),
                credentials: "same-origin",
                headers: {
                    "Accept": "application/json",
                    "X-Requested-With": "XMLHttpRequest"
                }
            });
            var result = await response.json().catch(function () { return {}; });

            if (!response.ok) {
                resetLoginForm();
                showError(response.status === 419
                    ? "Your session expired. Refresh the page and try signing in again."
                    : (result.message || (result.errors && result.errors.email && result.errors.email[0]) || "Unable to sign in. Please try again."));
                return;
            }

            if (result.role_mismatch) {
                showRoleMismatch(result);
                return;
            }

            if (!result.redirect) {
                throw new Error("The login response did not include a destination.");
            }

            showLoadingStage("Signing in");
            window.location.assign(result.redirect);
        } catch (error) {
            resetLoginForm();
            showError("Unable to reach the sign-in service. Check your connection and try again.");
        }
    }

    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();
            clearError();

            var email    = emailInput    ? emailInput.value.trim() : "";
            var password = passwordInput ? passwordInput.value     : "";

            if (!email || !password) {
                showError("Please enter your email and password.");
                return;
            }

            if (selectedRoleInput) selectedRoleInput.value = currentRole;
            if (btnSubmit) { btnSubmit.disabled = true; btnSubmit.classList.add("is-loading"); }
            doRealLogin(email, currentRole);
        });
    }

    showPortal();
    reIcons();
    if (window.LOGIN_ERROR) {
        showLoginFor(window.LOGIN_ROLE || "Psychiatrist");
        showError(window.LOGIN_ERROR);
    }
});