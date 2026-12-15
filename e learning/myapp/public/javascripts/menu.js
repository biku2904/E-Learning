// ===== USER ACCOUNT MENU SCRIPT =====

document.addEventListener("DOMContentLoaded", function () {

    const profileBtn = document.getElementById("profileBtn");
    const accountDropdown = document.getElementById("accountDropdown");

    const signInBtn = document.getElementById("signInBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    // Open and close account dropdown
    if (profileBtn && accountDropdown) {

        profileBtn.addEventListener("click", function (event) {
            event.stopPropagation();

            accountDropdown.classList.toggle("show");
        });

        // Close dropdown when clicking outside
        document.addEventListener("click", function (event) {

            if (!event.target.closest(".account-menu")) {
                accountDropdown.classList.remove("show");
            }

        });
    }

    // Navigate to a page
    function openAccountPage(pageName) {

        accountDropdown.classList.remove("show");

        const targetPage = document.getElementById("page-" + pageName);

        if (!targetPage) {
            alert("Page not found: " + pageName);
            return;
        }

        // Hide all pages
        document.querySelectorAll(".page").forEach(function (page) {
            page.classList.remove("active");
        });

        // Show selected page
        targetPage.classList.add("active");

        // Update sidebar active item, if your website uses this
        document.querySelectorAll("[data-page]").forEach(function (item) {
            item.classList.remove("active");
        });
    }

    // My Profile and Settings buttons
    document.querySelectorAll("[data-account-page]").forEach(function (button) {

        button.addEventListener("click", function () {

            const pageName = button.getAttribute("data-account-page");

            openAccountPage(pageName);

        });

    });

    // Sign In button
    if (signInBtn) {

        signInBtn.addEventListener("click", function () {
            openAccountPage("signin");
        });

    }

    // Logout button
    if (logoutBtn) {

        logoutBtn.addEventListener("click", async function () {

            const confirmLogout = confirm("Are you sure you want to logout?");

            if (!confirmLogout) {
                return;
            }

            // Call Firebase logout function if available
            if (typeof window.logoutUser === "function") {

                await window.logoutUser();

            } else {

                // Navigate to login page as a fallback
                openAccountPage("signin");

            }

        });

    }

});

