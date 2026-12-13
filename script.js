
// Lapuan Lepakot ry
// E4 - API Integration
// E8 - Individual Team Filtering

const API = "https://vectorsigma.org/briefer/api/v1";
const CUSTOMER = 2;
const PAGE_SIZE = 6;


// ========================================
// 1. API configuration
// ========================================

function apiUrl(path, params = {}) {

    const url = new URL(API + path);

    url.searchParams.set("customer", CUSTOMER);

    for (const [name, value] of Object.entries(params)) {

        if (value != null && value !== "") {
            url.searchParams.set(name, value);
        }
    }

    return url;
}


// ========================================
// 2. Fetch API data
// ========================================

async function getJSON(url) {

    const response = await fetch(url);

    if (!response.ok) {

        const error = new Error(`HTTP ${response.status}`);

        error.status = response.status;

        const retryAfter = response.headers.get("Retry-After");

        if (retryAfter !== null && /^\d+$/.test(retryAfter)) {

            error.retryAfter = Number(retryAfter);

        } else {

            const retryDate = Date.parse(retryAfter);

            error.retryAfter = Number.isFinite(retryDate)
                ? Math.max(0, (retryDate - Date.now()) / 1000)
                : 3;
        }

        throw error;
    }

    return response.json();
}


// ========================================
// 3. HTTP 429 retry handling
// ========================================

function wait(ms) {

    return new Promise(resolve => setTimeout(resolve, ms));
}

async function getWithRetry(url, statusElement) {

    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {

        try {

            return await getJSON(url);

        } catch (error) {

            if (error.status !== 429 || attempt === maxAttempts) {

                throw error;
            }

            if (statusElement) {

                statusElement.textContent =
                    `Server is busy. Trying again in ${Math.ceil(error.retryAfter)} seconds...`;
            }

            await wait(error.retryAfter * 1000);
        }
    }
}


// ========================================
// 4. Helper functions
// ========================================

// Prevent null and undefined values on the website

function safeText(value, fallback = "Not available") {

    if (value == null || String(value).trim() === "") {

        return fallback;
    }

    return String(value);
}


// Format match dates

function formatDate(value) {

    if (!value) {
        return "Not available";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return safeText(value);
    }

    return date.toLocaleDateString("fi-FI", {
        timeZone: "UTC"
    });
}


// Create table cells safely

function createCell(row, value) {

    const cell = document.createElement("td");

    cell.textContent = safeText(value);

    row.appendChild(cell);
}


// Convert API team names into filter categories

function getTeamCategory(team) {

    const name = safeText(team, "").trim().toLowerCase();

    if (name === "men") {
        return "men";
    }

    if (name === "women") {
        return "women";
    }

    if (/boys|girls|junior|u\d+/i.test(name)) {
        return "juniors";
    }

    return "other";
}


// ========================================
// 5. Match data and pagination
// ========================================

const matchBody = document.querySelector("#match-body");
const matchStatus = document.querySelector("#match-status");
const showMoreButton = document.querySelector("#show-more");
const retryMatchesButton = document.querySelector("#retry-matches");
const filterButtons = document.querySelectorAll("[data-filter]");
const specificTeam = document.querySelector("#specific-team");

if (matchBody && matchStatus) {

    let nextCursor = null;
    let totalMatches = null;
    let loadingMatches = false;
    let matchLoadFailed = false;
    let selectedTeam = "all";

    const loadedIds = new Set();

    // Restore saved team filter

    try {

        selectedTeam =
            localStorage.getItem("selectedTeam") || "all";

    } catch (error) {

        console.warn("LocalStorage is unavailable.");
    }

    // E8 - Support individual teams

    const validTeams = [
        "all",
        "men",
        "women",
        "juniors",
        "boys u12",
        "girls u12",
        "boys u15"
    ];

    if (!validTeams.includes(selectedTeam)) {

        selectedTeam = "all";
    }


    // ========================================
    // 6. Filter API-loaded matches
    // ========================================

    function filterMatches() {

        const rows = matchBody.querySelectorAll("tr");

        let visibleCount = 0;

        // Synchronize individual team dropdown

        if (specificTeam) {
            specificTeam.value = selectedTeam;
        }

        for (const row of rows) {

            const matchesTeam =
                selectedTeam === "all" ||
                row.dataset.team === selectedTeam ||
                row.dataset.specificTeam === selectedTeam;

            row.hidden = !matchesTeam;

            if (matchesTeam) {
                visibleCount++;
            }
        }

        for (const button of filterButtons) {

            button.setAttribute(
                "aria-pressed",
                String(button.dataset.filter === selectedTeam)
            );
        }

        // Preserve loading and error messages

        if (loadingMatches || matchLoadFailed) {
            return;
        }

        if (rows.length === 0) {

            matchStatus.textContent = "No matches available.";

        } else if (visibleCount === 0) {

            matchStatus.textContent = nextCursor
                ? "No matching teams in the loaded matches. Select Show More to load more."
                : "No matches found for the selected team.";

        } else {

            const total = totalMatches ?? rows.length;

            matchStatus.textContent =
                `Showing ${visibleCount} of ${rows.length} loaded matches (${total} total).`;
        }
    }


    // Display one match

    function displayMatch(match) {

        const row = document.createElement("tr");

        row.dataset.team = getTeamCategory(match.team);

        // E8 - Store the individual team name

        row.dataset.specificTeam =
            safeText(match.team, "").trim().toLowerCase();

        createCell(row, formatDate(match.date));
        createCell(row, match.team);
        createCell(row, match.opponent);
        createCell(row, match.time);
        createCell(row, match.venue);

        createCell(
            row,
            safeText(match.result, "Not played")
        );

        matchBody.appendChild(row);
    }


    // Load matches from the API

    async function loadMatches(reset = false) {

        if (loadingMatches) {
            return;
        }

        loadingMatches = true;
        matchLoadFailed = false;

        retryMatchesButton.hidden = true;
        showMoreButton.disabled = true;

        for (const button of filterButtons) {
            button.disabled = true;
        }

        if (specificTeam) {
            specificTeam.disabled = true;
        }

        matchStatus.textContent = "Loading matches...";

        if (reset) {

            matchBody.replaceChildren();

            loadedIds.clear();

            nextCursor = null;
            totalMatches = null;
        }

        try {

            const data = await getWithRetry(
                apiUrl("/items", {
                    limit: PAGE_SIZE,
                    cursor: nextCursor
                }),
                matchStatus
            );

            if (!data || !Array.isArray(data.items)) {

                throw new Error("Invalid match data.");
            }

            for (const match of data.items) {

                if (!match || typeof match !== "object") {
                    continue;
                }

                // Prevent duplicate matches

                if (match.id != null) {

                    if (loadedIds.has(match.id)) {
                        continue;
                    }

                    loadedIds.add(match.id);
                }

                displayMatch(match);
            }

            nextCursor = data.next ?? null;

            if (Number.isFinite(data.total)) {
                totalMatches = data.total;
            }

            showMoreButton.hidden = !nextCursor;

        } catch (error) {

            matchLoadFailed = true;

            matchStatus.textContent =
                error.status === 429
                    ? "The server is still busy. Please try again later."
                    : "Could not load matches. Please try again.";

            retryMatchesButton.hidden = false;
            showMoreButton.hidden = true;

            console.error("Match API error:", error);

        } finally {

            loadingMatches = false;

            showMoreButton.disabled = false;

            for (const button of filterButtons) {
                button.disabled = false;
            }

            if (specificTeam) {
                specificTeam.disabled = false;
            }

            filterMatches();
        }
    }


    // Change and save selected team

    function changeTeam(team) {

        if (!validTeams.includes(team)) {
            return;
        }

        selectedTeam = team;

        try {

            localStorage.setItem(
                "selectedTeam",
                selectedTeam
            );

        } catch (error) {

            console.warn("Could not save the selected team.");
        }

        filterMatches();
    }


    // Team filter button events

    for (const button of filterButtons) {

        button.addEventListener("click", () => {

            changeTeam(button.dataset.filter);
        });
    }


    // E8 - Individual team dropdown event

    if (specificTeam) {

        specificTeam.value = selectedTeam;

        specificTeam.addEventListener("change", () => {

            changeTeam(specificTeam.value);
        });
    }


    // Show More button

    showMoreButton.addEventListener("click", () => {

        if (nextCursor) {

            loadMatches();
        }
    });


    // Retry button

    retryMatchesButton.addEventListener("click", () => {

        loadMatches();
    });


    // Restore filter and load the first page

    filterMatches();

    loadMatches(true);
}


// ========================================
// 7. Training schedules
// ========================================

const trainingBody = document.querySelector("#training-body");
const trainingStatus = document.querySelector("#training-status");
const retryTrainingButton = document.querySelector("#retry-training");

if (trainingBody && trainingStatus) {

    async function loadTraining() {

        trainingStatus.textContent =
            "Loading training schedules...";

        retryTrainingButton.hidden = true;

        trainingBody.replaceChildren();

        try {

            const data = await getWithRetry(
                apiUrl("/customer"),
                trainingStatus
            );

            const training = data?.training;

            if (!Array.isArray(training)) {

                throw new Error("Invalid training data.");
            }

            let count = 0;

            for (const session of training) {

                if (!session || typeof session !== "object") {
                    continue;
                }

                const row = document.createElement("tr");

                createCell(row, session.team);
                createCell(row, session.day);
                createCell(row, session.time);
                createCell(row, session.place);

                trainingBody.appendChild(row);

                count++;
            }

            trainingStatus.textContent = count === 0
                ? "No training schedules available."
                : `Showing ${count} training schedules.`;

        } catch (error) {

            trainingStatus.textContent =
                error.status === 429
                    ? "The server is still busy. Please try again later."
                    : "Could not load training schedules. Please try again.";

            retryTrainingButton.hidden = false;

            console.error("Training API error:", error);
        }
    }

    retryTrainingButton.addEventListener("click", loadTraining);

    loadTraining();
}


// ========================================
// 8. Customer contact information
// ========================================

const customerStatus = document.querySelector("#customer-status");
const customerDetails = document.querySelector("#customer-details");
const retryCustomerButton = document.querySelector("#retry-customer");

if (customerStatus && customerDetails) {

    async function loadCustomer() {

        customerStatus.textContent =
            "Loading customer information...";

        customerDetails.hidden = true;
        retryCustomerButton.hidden = true;

        try {

            const data = await getWithRetry(
                apiUrl("/customer"),
                customerStatus
            );

            if (!data || typeof data !== "object" ||
                Array.isArray(data)) {

                throw new Error("Invalid customer data.");
            }

            if (!data.company && !data.type &&
                !data.town && !data.contact) {

                customerStatus.textContent =
                    "No customer information available.";

                return;
            }

            document.querySelector("#customer-company")
                .textContent = safeText(data.company);

            document.querySelector("#customer-type")
                .textContent = safeText(data.type);

            document.querySelector("#customer-town")
                .textContent = safeText(data.town);

            document.querySelector("#customer-contact")
                .textContent = safeText(data.contact);

            customerDetails.hidden = false;

            customerStatus.textContent =
                "Club information loaded.";

        } catch (error) {

            customerStatus.textContent =
                error.status === 429
                    ? "The server is still busy. Please try again later."
                    : "Could not load club information. Please try again.";

            retryCustomerButton.hidden = false;

            console.error("Customer API error:", error);
        }
    }

    retryCustomerButton.addEventListener("click", loadCustomer);

    loadCustomer();
}


// ========================================
// 9. Registration form validation
// ========================================

const registrationForm =
    document.querySelector("#registration-form");

if (registrationForm) {

    const nameInput = document.querySelector("#name");
    const emailInput = document.querySelector("#email");
    const teamInput = document.querySelector("#team");
    const formStatus = document.querySelector("#form-status");
    const submitButton =
        document.querySelector("#submit-registration");

    registrationForm.noValidate = true;

    function showError(input, message) {

        const error =
            document.querySelector(`#${input.id}-error`);

        error.textContent = message;

        input.setAttribute("aria-invalid", "true");
    }

    function clearError(input) {

        const error =
            document.querySelector(`#${input.id}-error`);

        error.textContent = "";

        input.removeAttribute("aria-invalid");
    }

    registrationForm.addEventListener("submit", (event) => {

        event.preventDefault();

        let firstInvalid = null;

        clearError(nameInput);
        clearError(emailInput);
        clearError(teamInput);

        formStatus.textContent = "";
        formStatus.classList.remove("success-message");

        // Validate name

        if (nameInput.value.trim().length < 2) {

            showError(nameInput, "Please enter your full name.");

            firstInvalid = nameInput;
        }

        // Validate email

        if (emailInput.value.trim() === "" ||
            !emailInput.validity.valid) {

            showError(
                emailInput,
                "Please enter a valid email address."
            );

            if (!firstInvalid) {

                firstInvalid = emailInput;
            }
        }

        // Validate team

        if (teamInput.value === "") {

            showError(teamInput, "Please select a team.");

            if (!firstInvalid) {

                firstInvalid = teamInput;
            }
        }

        // Focus on the first invalid field

        if (firstInvalid) {

            formStatus.textContent =
                "Please correct the highlighted fields.";

            firstInvalid.focus();

            return;
        }

        // Registration is ready

        formStatus.textContent =
            "Your registration is ready for review. This demonstration form only checks your details.";

        formStatus.classList.add("success-message");
    });

    registrationForm.addEventListener("input", (event) => {

        if ([nameInput, emailInput, teamInput].includes(event.target)) {

            clearError(event.target);
        }

        formStatus.textContent = "";

        formStatus.classList.remove("success-message");
    });

    submitButton.disabled = false;
}
