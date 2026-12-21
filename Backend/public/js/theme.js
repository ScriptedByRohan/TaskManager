
(() => {
    let saved = null;

    try {
        saved = localStorage.getItem("theme");
    } catch (error) {
        // Storage might be unavailable.
    }

    const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
    ).matches;

    const theme =
        saved === "dark" || saved === "light"
            ? saved
            : prefersDark ? "dark" : "light";

    document.documentElement.dataset.theme = theme;
})();

document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("themeToggle");

    if (!button) return;

    const updateLabel = () => {
        button.textContent =
            document.documentElement.dataset.theme === "dark"
                ? "Light mode"
                : "Dark mode";
    };

    updateLabel();

    button.addEventListener("click", () => {
        const next =
            document.documentElement.dataset.theme === "dark"
                ? "light"
                : "dark";

        document.documentElement.dataset.theme = next;

        try {
            localStorage.setItem("theme", next);
        } catch (error) {
            // Theme still works for this visit.
        }

        updateLabel();
    });
});
