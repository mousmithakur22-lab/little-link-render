        const form = document.getElementById("uploadForm");
        const filesInput = document.getElementById("files");
        const folderInput = document.getElementById("folderFiles");
        const uploadBtn = document.getElementById("uploadBtn");
        const result = document.getElementById("result");
        const qrImage = document.getElementById("qrImage");
        const shareLink = document.getElementById("shareLink");
        const expiryInfo = document.getElementById("expiryInfo");
        const fileNames = document.getElementById("fileNames");
        let uploadMode = "files";

        const popupOverlay = document.getElementById("popupOverlay");
        const popupBox = document.getElementById("popupBox");
        const popupEmoji = document.getElementById("popupEmoji");
        const popupTitle = document.getElementById("popupTitle");
        const popupMessage = document.getElementById("popupMessage");
        const popupClose = document.getElementById("popupClose");

        let popupTimer;
        let csrfToken = document.querySelector('meta[name="csrf-token"]').content;
        let registerMode = false;
        let authActionVersion = 0;
        let currentUser = null;

        function showPopup(type, title, message) {
            clearTimeout(popupTimer);

            popupBox.className = "popup " + type;

            popupEmoji.textContent =
                type === "success" ? "🥳✨💚" : "😭💔🥺";

            popupTitle.textContent = title;
            popupMessage.textContent = message;

            popupOverlay.style.display = "flex";

            popupTimer = setTimeout(() => {
                popupOverlay.style.display = "none";
            }, 3500);
        }

        popupClose.addEventListener("click", () => {
            clearTimeout(popupTimer);
            popupOverlay.style.display = "none";
        });

        popupOverlay.addEventListener("click", (event) => {
            if (event.target === popupOverlay) {
                clearTimeout(popupTimer);
                popupOverlay.style.display = "none";
            }
        });

        const authForm = document.getElementById("authForm");
        const authTitle = document.getElementById("authTitle");
        const authHint = document.getElementById("authHint");
        const authSubmit = document.getElementById("authSubmit");
        const authToggle = document.getElementById("authToggle");
        const authError = document.getElementById("authError");
        const authPanel = document.getElementById("authPanel");
        const appPanel = document.getElementById("appPanel");
        const historyList = document.getElementById("historyList");
        const authPassword = document.getElementById("authPassword");
        const passwordToggle = document.getElementById("passwordToggle");
        const registrationEmailField = document.getElementById("registrationEmailField");
        const authEmail = document.getElementById("authEmail");
        const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");
        const recoveryPanel = document.getElementById("recoveryPanel");
        const recoveryMessage = document.getElementById("recoveryMessage");
        const accountEmailBtn = document.getElementById("accountEmailBtn");
        const accountEmailForm = document.getElementById("accountEmailForm");
        const accountEmailInput = document.getElementById("accountEmail");

        function setPasswordVisibility(visible) {
            authPassword.type = visible ? "text" : "password";
            passwordToggle.textContent = visible ? "Hide" : "Show";
            passwordToggle.setAttribute("aria-pressed", String(visible));
        }

        passwordToggle.addEventListener("click", () => {
            setPasswordVisibility(authPassword.type === "password");
        });
        authForm.addEventListener("reset", () => setPasswordVisibility(false));

        function showAuthenticated(username, email = null, emailVerified = false) {
            currentUser = username;
            authPanel.hidden = true;
            appPanel.hidden = false;
            document.getElementById("accountStatus").textContent = `Logged in as ${username}. Your uploads are saved to your account.${email && !emailVerified ? " Verify your recovery email to enable password reset." : ""}`;
            document.getElementById("accountLoginBtn").hidden = true;
            document.getElementById("logoutBtn").hidden = false;
            accountEmailBtn.hidden = Boolean(email && emailVerified);
            accountEmailBtn.textContent = email ? (emailVerified ? "Recovery email verified" : "Verify recovery email") : "Set recovery email";
            accountEmailBtn.disabled = Boolean(email && emailVerified);
            accountEmailForm.hidden = true;
            accountEmailInput.value = email || "";
        }

        function showLoggedOut() {
            currentUser = null;
            appPanel.hidden = false;
            authPanel.hidden = true;
            document.getElementById("authPassword").value = "";
            registerMode = false;
            authTitle.textContent = "Log in to Little Link";
            authHint.textContent = "Login is optional. Log in to save and see your upload history.";
            authSubmit.textContent = "Log In";
            authToggle.textContent = "Create account";
            document.getElementById("authPassword").autocomplete = "current-password";
            authError.textContent = "";
            registrationEmailField.hidden = true;
            authEmail.required = false;
            forgotPasswordBtn.hidden = false;
            recoveryPanel.hidden = true;
            document.getElementById("accountStatus").textContent = "Using Little Link as a guest. Login is optional.";
            document.getElementById("accountLoginBtn").hidden = false;
            document.getElementById("logoutBtn").hidden = true;
            accountEmailBtn.hidden = true;
            accountEmailForm.hidden = true;
            historyList.textContent = "Log in to save and view your upload history.";
        }

        document.getElementById("accountLoginBtn").addEventListener("click", () => {
            authPanel.hidden = false;
            authForm.hidden = false;
            authToggle.hidden = false;
            forgotPasswordBtn.hidden = false;
            document.getElementById("continueAsGuest").hidden = false;
            recoveryPanel.hidden = true;
            authTitle.textContent = "Log in to Little Link";
            authHint.textContent = "Login is optional. Log in to save and see your upload history.";
            authSubmit.textContent = "Log In";
            authToggle.textContent = "Create account";
            registerMode = false;
            registrationEmailField.hidden = true;
            authEmail.required = false;
            forgotPasswordBtn.hidden = false;
            recoveryPanel.hidden = true;
            authError.textContent = "";
            document.getElementById("authPassword").autocomplete = "current-password";
        });

        document.getElementById("continueAsGuest").addEventListener("click", () => {
            showLoggedOut();
            authForm.reset();
            authError.textContent = "";
        });

        authToggle.addEventListener("click", () => {
            registerMode = !registerMode;
            authTitle.textContent = registerMode ? "Create your account" : "Log in to Little Link";
            authHint.textContent = registerMode
                ? "Your uploads and history will be saved to this account."
                : "Log in to see your uploads and share new files.";
            registrationEmailField.hidden = !registerMode;
            authEmail.required = registerMode;
            forgotPasswordBtn.hidden = registerMode;
            authSubmit.textContent = registerMode ? "Create Account" : "Log In";
            authToggle.textContent = registerMode ? "I already have an account" : "Create account";
            document.getElementById("authPassword").autocomplete = registerMode ? "new-password" : "current-password";
            authError.textContent = "";
        });

        authForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            authActionVersion += 1;
            authSubmit.disabled = true;
            authError.textContent = "";
            try {
                const response = await fetch(registerMode ? "/api/auth/register" : "/api/auth/login", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRF-Token": csrfToken
                    },
                    body: JSON.stringify({
                        username: document.getElementById("authUsername").value,
                        email: authEmail.value,
                        password: document.getElementById("authPassword").value
                    })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || "Could not sign in.");
                csrfToken = data.csrf_token;
                document.querySelector('meta[name="csrf-token"]').content = csrfToken;
                authForm.reset();
                showAuthenticated(data.username, data.email, data.email_verified);
                await loadHistory();
            } catch (error) {
                authError.textContent = error.message || "Please try again.";
            } finally {
                authSubmit.disabled = false;
            }
        });

        async function loadHistory() {
            if (!currentUser) {
                historyList.textContent = "Log in to save and view your upload history.";
                return;
            }
            historyList.textContent = "Loading your uploads…";
            try {
                const response = await fetch("/api/history");
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || "Could not load your uploads.");
                historyList.replaceChildren();
                if (!data.uploads.length) {
                    historyList.textContent = "No uploads yet.";
                    return;
                }

                for (const upload of data.uploads) {
                    const item = document.createElement("article");
                    item.className = "history-item";
                    const link = document.createElement("a");
                    link.href = upload.file_url;
                    link.textContent = upload.filename;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";

                    const details = document.createElement("span");
                    details.className = "history-meta";
                    const uploadedAt = new Date(upload.uploaded_at).toLocaleString();
                    const expiresAt = upload.expires_at
                        ? new Date(upload.expires_at).toLocaleString()
                        : "No expiry";
                    details.textContent = `Uploaded ${uploadedAt} · Expires ${expiresAt}`;

                    const status = document.createElement("span");
                    status.className = `history-status ${upload.status}`;
                    status.textContent = upload.status === "expired" ? "Expired" : "Available";
                    item.append(link, details, status);
                    historyList.append(item);
                }
            } catch (error) {
                historyList.textContent = error.message || "Could not load your uploads.";
            }
        }

        document.getElementById("refreshHistory").addEventListener("click", loadHistory);

        forgotPasswordBtn.addEventListener("click", () => {
            recoveryPanel.hidden = false;
            authForm.hidden = true;
            authToggle.hidden = true;
            forgotPasswordBtn.hidden = true;
            document.getElementById("continueAsGuest").hidden = true;
            document.getElementById("forgotForm").hidden = false;
            document.getElementById("resetForm").hidden = true;
            recoveryMessage.textContent = "";
        });

        document.getElementById("recoveryBackBtn").addEventListener("click", () => {
            recoveryPanel.hidden = true;
            authForm.hidden = false;
            authToggle.hidden = false;
            forgotPasswordBtn.hidden = false;
            document.getElementById("continueAsGuest").hidden = false;
            authError.textContent = "";
        });

        document.getElementById("forgotForm").addEventListener("submit", async (event) => {
            event.preventDefault();
            recoveryMessage.textContent = "Sending…";
            try {
                const response = await fetch("/api/auth/forgot-password", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
                    body: JSON.stringify({ email: document.getElementById("recoveryEmail").value })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || "Could not send a reset link.");
                recoveryMessage.textContent = data.message;
            } catch (error) {
                recoveryMessage.textContent = error.message || "Could not send a reset link.";
            }
        });

        const resetToken = new URLSearchParams(window.location.hash.slice(1)).get("reset_token");
        if (resetToken) {
            authPanel.hidden = false;
            appPanel.hidden = true;
            recoveryPanel.hidden = false;
            authForm.hidden = true;
            authToggle.hidden = true;
            forgotPasswordBtn.hidden = true;
            document.getElementById("continueAsGuest").hidden = true;
            document.getElementById("forgotForm").hidden = true;
            document.getElementById("resetForm").hidden = false;
        }

        document.getElementById("resetForm").addEventListener("submit", async (event) => {
            event.preventDefault();
            recoveryMessage.textContent = "Saving…";
            try {
                const response = await fetch("/api/auth/reset-password", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
                    body: JSON.stringify({ token: resetToken, password: document.getElementById("newPassword").value })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || "Could not reset your password.");
                csrfToken = data.csrf_token;
                document.querySelector('meta[name="csrf-token"]').content = csrfToken;
                recoveryMessage.textContent = data.message;
                document.getElementById("resetForm").hidden = true;
                recoveryPanel.hidden = true;
                authForm.hidden = false;
                authToggle.hidden = false;
                forgotPasswordBtn.hidden = false;
                document.getElementById("continueAsGuest").hidden = false;
                authError.textContent = "";
                authHint.textContent = "Password updated. Log in with your new password.";
                history.replaceState(null, "", window.location.pathname);
            } catch (error) {
                recoveryMessage.textContent = error.message || "Could not reset your password.";
            }
        });

        accountEmailBtn.addEventListener("click", () => {
            accountEmailForm.hidden = false;
            accountEmailInput.focus();
        });
        accountEmailForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            const message = document.getElementById("accountEmailMessage");
            message.textContent = "Saving…";
            try {
                const response = await fetch("/api/account/email", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
                    body: JSON.stringify({ email: accountEmailInput.value })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || "Could not save your email.");
                message.textContent = data.message || "Recovery email saved.";
                accountEmailBtn.hidden = Boolean(data.email_verified);
                accountEmailBtn.disabled = Boolean(data.email_verified);
                accountEmailBtn.textContent = data.email_verified ? "Recovery email verified" : "Resend verification email";
                if (data.email_verified) accountEmailForm.hidden = true;
            } catch (error) {
                message.textContent = error.message || "Could not save your email.";
            }
        });

        document.getElementById("logoutBtn").addEventListener("click", async () => {
            authActionVersion += 1;
            try {
                const response = await fetch("/api/auth/logout", {
                    method: "POST",
                    headers: { "X-CSRF-Token": csrfToken }
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || "Could not log out.");
                csrfToken = data.csrf_token;
                document.querySelector('meta[name="csrf-token"]').content = csrfToken;
                showLoggedOut();
            } catch (error) {
                showPopup("error", "Could not log out", error.message || "Please refresh and try again.");
            }
        });

        (async function restoreLogin() {
            if (resetToken) return;
            const requestVersion = authActionVersion;
            try {
                const response = await fetch("/api/auth/status");
                const data = await response.json();
                if (requestVersion !== authActionVersion) return;
                if (data.authenticated) {
                    showAuthenticated(data.username, data.email, data.email_verified);
                    await loadHistory();
                } else {
                    showLoggedOut();
                }
            } catch (_) {
                if (requestVersion === authActionVersion) showLoggedOut();
            }
        })();

        form.addEventListener("submit", async (event) => {
            event.preventDefault();

            const selectedFiles = uploadMode === "folder" ? folderInput.files : filesInput.files;
            if (!selectedFiles.length) {
                showPopup("error", "Oops!", "Please choose files or one folder.");
                return;
            }

            const formData = new FormData();
            formData.append("upload_mode", uploadMode);
            for (const file of selectedFiles) {
                formData.append("files", file);
                if (uploadMode === "folder") {
                    formData.append("relative_paths", file.webkitRelativePath || file.name);
                }
            }
            formData.append("expiry_hours", document.getElementById("expiry").value);

            uploadBtn.disabled = true;
            uploadBtn.textContent = "Starting upload...";
            result.style.display = "none";
            const progressContainer = document.getElementById("progressContainer");
            const uploadProgress = document.getElementById("uploadProgress");
            const progressText = document.getElementById("progressText");
            progressContainer.hidden = false;
            uploadProgress.value = 0;
            progressText.textContent = "Uploading 0%";

            try {
                const data = await new Promise((resolve, reject) => {
                    const xhr = new XMLHttpRequest();
                    xhr.open("POST", "/api/upload");
                    xhr.setRequestHeader("X-CSRF-Token", csrfToken);
                    xhr.upload.addEventListener("progress", (progressEvent) => {
                        if (!progressEvent.lengthComputable) return;
                        const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100);
                        uploadProgress.value = percent;
                        progressText.textContent = percent < 100
                            ? `Uploading ${percent}%`
                            : "Upload sent; creating link and QR…";
                    });
                    xhr.addEventListener("load", () => {
                        let responseData;
                        try {
                            responseData = JSON.parse(xhr.responseText);
                        } catch (_) {
                            reject(new Error("The server returned an invalid response."));
                            return;
                        }
                        if (xhr.status < 200 || xhr.status >= 300) {
                            reject(new Error(responseData.error || "Upload failed."));
                            return;
                        }
                        resolve(responseData);
                    });
                    xhr.addEventListener("error", () => reject(new Error("Network error during upload.")));
                    xhr.addEventListener("abort", () => reject(new Error("Upload was cancelled.")));
                    xhr.send(formData);
                });

                qrImage.src = data.qr_url;
                shareLink.textContent = data.file_url;
                expiryInfo.textContent = `Link expires: ${new Date(data.expires_at).toLocaleString()}`;
                const additionalResults = document.getElementById("additionalResults");
                additionalResults.replaceChildren();
                for (const uploaded of (data.files || []).slice(1)) {
                    const item = document.createElement("article");
                    item.className = "history-item upload-result-item";
                    const name = document.createElement("strong");
                    name.textContent = uploaded.filename;
                    const link = document.createElement("a");
                    link.href = uploaded.file_url;
                    link.textContent = uploaded.file_url;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";
                    const image = document.createElement("img");
                    image.src = uploaded.qr_url;
                    image.alt = `QR code for ${uploaded.filename}`;
                    image.loading = "lazy";
                    const expiry = document.createElement("span");
                    expiry.className = "history-meta";
                    expiry.textContent = `Expires ${new Date(uploaded.expires_at).toLocaleString()}`;
                    item.append(name, image, link, expiry);
                    additionalResults.append(item);
                }
                result.style.display = "block";
                showPopup("success", "Yay! QR Ready!", uploadMode === "folder" ? "Your folder is ready to download as a ZIP." : "Your file has been uploaded successfully!");
                await loadHistory();
            } catch (error) {
                console.error("Upload error:", error);
                showPopup("error", "Oops! Something went wrong!", error.message || "Please try again.");
            } finally {
                uploadBtn.disabled = false;
                uploadBtn.textContent = "Generate QR Code";
                progressContainer.hidden = true;
            }
        });

        filesInput.addEventListener("change", () => {
            uploadMode = "files";
            folderInput.value = "";
            const names = Array.from(filesInput.files).map(file => file.name);
            fileNames.textContent = names.length ? "✨ " + names.join(", ") : "No files selected yet 🥺";
        });

        folderInput.addEventListener("change", () => {
            uploadMode = "folder";
            filesInput.value = "";
            const selected = Array.from(folderInput.files);
            const rootName = selected[0]?.webkitRelativePath.split("/")[0];
            fileNames.textContent = selected.length
                ? `🗂️ ${rootName} (${selected.length} files)`
                : "No folder selected yet 🥺";
        });

        const scanBtn = document.getElementById("scanBtn");
        const reader = document.getElementById("reader");
        const scanResult = document.getElementById("scanResult");
        const scanText = document.getElementById("scanText");
        const openScannedLink = document.getElementById("openScannedLink");
        let qrScanner;
        let scanHandled = false;

        scanBtn.addEventListener("click", () => {
            if (typeof Html5QrcodeScanner === "undefined") {
                showPopup("error", "Scanner unavailable", "Please check your internet connection and try again.");
                return;
            }

            reader.hidden = false;
            scanResult.hidden = true;
            scanHandled = false;
            if (qrScanner) return;

            qrScanner = new Html5QrcodeScanner("reader", {
                fps: 10,
                qrbox: { width: 230, height: 230 },
                formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE]
            }, false);
            qrScanner.render(async (decodedText) => {
                if (scanHandled) return;
                scanHandled = true;
                scanText.textContent = "Scanned: " + decodedText;
                openScannedLink.hidden = true;
                try {
                    const scannedUrl = new URL(decodedText);
                    if (scannedUrl.protocol === "http:" || scannedUrl.protocol === "https:") {
                        openScannedLink.href = scannedUrl.href;
                        openScannedLink.hidden = false;
                    }
                } catch (_) {}
                scanResult.hidden = false;
                scanBtn.textContent = "Scanner Open";
                try { await qrScanner.clear(); } catch (_) {}
                qrScanner = null;
                scanBtn.textContent = "Open QR Scanner Again";
            });
        });
        document.getElementById("copyBtn").addEventListener(
            "click",
            async () => {
                try {
                    await navigator.clipboard.writeText(
                        shareLink.textContent
                    );

                    showPopup(
                        "success",
                        "Copied! 🎉",
                        "Your share link is copied! "
                    );

                } catch {
                    showPopup(
                        "error",
                        "Oops! 😭",
                        "Couldn't copy the link. Please copy it manually."
                    );
                }
            }
        );

        document.getElementById("downloadBtn").addEventListener(
            "click",
            () => {
                const link = document.createElement("a");

                link.href = qrImage.src;
                link.download = "Little-Link-QR.png";

                document.body.appendChild(link);
                link.click();
                link.remove();
            }
        );

    
