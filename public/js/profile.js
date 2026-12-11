const profileAvatar = document.getElementById("profileAvatar");
const avatarFallback = document.getElementById("avatarFallback");
const avatarInput = document.getElementById("avatarInput");


const uploadAvatarButton = document.getElementById("uploadAvatarButton");
const removeAvatarButton = document.getElementById("removeAvatarButton");

const avatarMessage = document.getElementById("avatarMessage");
const profileMessage = document.getElementById("profileMessage");

const profileForm = document.getElementById("profileForm");
const chooseAvatarButton = document.getElementById("chooseAvatarButton");

chooseAvatarButton.addEventListener("click", () => {
    avatarInput.click();
});

let selectedAvatar = null;
let previewUrl = null;

// Display avatar or fallback initial
function displayAvatar(avatar) {
    if (avatar && avatar.startsWith("/avatars/")) {
        profileAvatar.src = avatar;
        profileAvatar.hidden = false;
        avatarFallback.hidden = true;
    } else {
        profileAvatar.removeAttribute("src");
        profileAvatar.hidden = true;
        avatarFallback.hidden = false;
    }
}

// Display messages
function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `message ${type}`;
}

// Load profile details
async function loadProfile() {
    try {
        const response = await fetch("/api/profile");
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load profile");
        }

        document.getElementById("name").value = data.user.name || "";

        document.getElementById("dateOfBirth").value =
            data.user.dateOfBirth
                ? String(data.user.dateOfBirth).slice(0, 10)
                : "";

        displayAvatar(data.user.avatar);

    } catch (error) {
        showMessage(profileMessage, error.message, "error");
    }
}

// Preview selected image
avatarInput.addEventListener("change", () => {
    const file = avatarInput.files[0];

    selectedAvatar = null;

    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrl = null;
    }

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        showMessage(
            avatarMessage,
            "Only JPG, PNG and WEBP images are allowed.",
            "error"
        );

        avatarInput.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        showMessage(
            avatarMessage,
            "Image size must be below 2 MB.",
            "error"
        );

        avatarInput.value = "";
        return;
    }

    selectedAvatar = file;
    previewUrl = URL.createObjectURL(file);

    profileAvatar.src = previewUrl;
    profileAvatar.hidden = false;
    avatarFallback.hidden = true;

    showMessage(
        avatarMessage,
        "Image preview ready. Click Upload Picture to save it.",
        "success"
    );
});

// Upload or replace avatar
uploadAvatarButton.addEventListener("click", async () => {
    if (!selectedAvatar) {
        showMessage(
            avatarMessage,
            "Please choose an image first.",
            "error"
        );
        return;
    }

    const formData = new FormData();
    formData.append("avatar", selectedAvatar);

    uploadAvatarButton.disabled = true;

    try {
        const response = await fetch("/api/profile/avatar", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Avatar upload failed");
        }

        selectedAvatar = null;
        avatarInput.value = "";

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            previewUrl = null;
        }

        displayAvatar(data.avatar);

        showMessage(
            avatarMessage,
            data.message || "Profile picture uploaded successfully.",
            "success"
        );

    } catch (error) {
        showMessage(avatarMessage, error.message, "error");
    } finally {
        uploadAvatarButton.disabled = false;
    }
});

// Remove avatar
removeAvatarButton.addEventListener("click", async () => {
    if (!confirm("Are you sure you want to remove your profile picture?")) {
        return;
    }

    removeAvatarButton.disabled = true;

    try {
        const response = await fetch("/api/profile/avatar", {
            method: "DELETE"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not remove avatar");
        }

        selectedAvatar = null;
        avatarInput.value = "";

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            previewUrl = null;
        }

        displayAvatar(null);

        showMessage(
            avatarMessage,
            data.message || "Profile picture removed.",
            "success"
        );

    } catch (error) {
        showMessage(avatarMessage, error.message, "error");
    } finally {
        removeAvatarButton.disabled = false;
    }
});

// Update name and date of birth
profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const dateOfBirth = document.getElementById("dateOfBirth").value;

    try {
        const response = await fetch("/api/profile", {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                dateOfBirth
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Profile update failed");
        }

        showMessage(
            profileMessage,
            data.message || "Profile updated successfully.",
            "success"
        );

    } catch (error) {
        showMessage(profileMessage, error.message, "error");
    }
});

// Initial load
loadProfile();