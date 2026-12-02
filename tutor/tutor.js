
const titleInput = document.getElementById("letterTitleInput");
const descriptionInput = document.getElementById("letterDescriptionInput");
const contentInput = document.getElementById("letterContentInput");
const sendLetterBtn = document.getElementById("sendLetterBtn");
const statusMessage = document.getElementById("statusMessage");


// =====================================================================
// POPUP SYSTEM
// =====================================================================

function closeAllPopups() {
    document.querySelectorAll(".tooltip-popup").forEach(popup => {
        popup.classList.add("hidden");
    });
}

document.querySelectorAll(".info-icon").forEach(button => {
    button.addEventListener("click", () => {
        const popupId = button.dataset.popup;
        const popup = document.getElementById(popupId);

        if (!popup) return;

        // makes only 1 popup open at a time
        closeAllPopups();
        popup.classList.remove("hidden");
    });
});

document.querySelectorAll(".close-pop").forEach(button => {
    button.addEventListener("click", () => {
        const popup = button.closest(".tooltip-popup");

        if (!popup) return;

        popup.classList.add("hidden");
    });
});

