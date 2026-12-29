
let applications = getApplications();

const modal = document.getElementById("applicationModal");
const form = document.getElementById("applicationForm");

const addBtn = document.getElementById("addApplicationBtn");
const closeBtn = document.getElementById("closeModalBtn");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

// Open modal
addBtn.addEventListener("click", () => {
    form.reset();

    document.getElementById("applicationId").value = "";
    document.getElementById("modalTitle").textContent =
        "Add Application";

    modal.classList.add("show");
});

// Close modal
closeBtn.addEventListener("click", closeModal);

function closeModal() {
    modal.classList.remove("show");
}

// Save application
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const id = document.getElementById("applicationId").value;

    const application = {
        id: id || Date.now().toString(),

        company: document.getElementById("company").value.trim(),

        jobTitle: document.getElementById("jobTitle").value.trim(),

        location: document.getElementById("location").value.trim(),

        jobType: document.getElementById("jobType").value,

        salary: document.getElementById("salary").value.trim(),

        dateApplied: document.getElementById("dateApplied").value,

        status: document.getElementById("status").value,

        interviewDate: document.getElementById("interviewDate").value,

        description: document.getElementById("description").value.trim()
    };

    if (id) {

        applications = applications.map(item =>
            item.id === id ? application : item
        );

    } else {

        applications.push(application);

    }

    saveApplications(applications);

    renderApplications();

    form.reset();

    closeModal();

});

// Render applications
function renderApplications() {

    const list = document.getElementById("applicationList");

    const recent = document.getElementById("recentApplications");

    const search = searchInput.value.toLowerCase();

    const filter = statusFilter.value;

    const filtered = applications.filter(item => {

        const matchesSearch =
            item.company.toLowerCase().includes(search) ||
            item.jobTitle.toLowerCase().includes(search);

        const matchesStatus =
            filter === "All" || item.status === filter;

        return matchesSearch && matchesStatus;

    });

    list.innerHTML = "";

    recent.innerHTML = "";

    if (filtered.length === 0) {

        list.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    No applications found.
                </td>
            </tr>
        `;

    }

    filtered.forEach(item => {

        list.innerHTML += `
            <tr>
                <td>${escapeHTML(item.company)}</td>

                <td>${escapeHTML(item.jobTitle)}</td>

                <td>${escapeHTML(item.location)}</td>

                <td>${item.dateApplied}</td>

                <td>
                    <span class="status ${item.status}">
                        ${item.status}
                    </span>
                </td>

                <td>
                    <button
                        class="action-btn edit-btn"
                        data-action="edit"
                        data-id="${item.id}">
                        Edit
                    </button>

                    <button
                        class="action-btn delete-btn"
                        data-action="delete"
                        data-id="${item.id}">
                        Delete
                    </button>
                </td>
            </tr>
        `;

    });

    // Recent applications
    const recentItems = [...applications]
        .sort((a, b) => b.dateApplied.localeCompare(a.dateApplied))
        .slice(0, 5);

    recentItems.forEach(item => {

        recent.innerHTML += `
            <tr>
                <td>${escapeHTML(item.company)}</td>

                <td>${escapeHTML(item.jobTitle)}</td>

                <td>${item.dateApplied}</td>

                <td>
                    <span class="status ${item.status}">
                        ${item.status}
                    </span>
                </td>
            </tr>
        `;

    });

    if (recentItems.length === 0) {
        recent.innerHTML = `
            <tr>
                <td colspan="4" class="empty-message">
                    No applications added yet.
                </td>
            </tr>
        `;
    }

    updateStatistics();

    renderInterviews();

}

// Prevent HTML injection in user-entered text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Edit and Delete
document.getElementById("applicationList")
    .addEventListener("click", function(event) {

        const button = event.target.closest("button");

        if (!button) return;

        const id = button.dataset.id;

        const action = button.dataset.action;

        if (action === "edit") {
            editApplication(id);
        }

        if (action === "delete") {
            deleteApplication(id);
        }

    });

// Edit application
function editApplication(id) {

    const item = applications.find(app => app.id === id);

    if (!item) return;

    document.getElementById("applicationId").value = item.id;

    document.getElementById("company").value = item.company;

    document.getElementById("jobTitle").value = item.jobTitle;

    document.getElementById("location").value = item.location;

    document.getElementById("jobType").value = item.jobType;

    document.getElementById("salary").value = item.salary;

    document.getElementById("dateApplied").value = item.dateApplied;

    document.getElementById("status").value = item.status;

    document.getElementById("interviewDate").value =
        item.interviewDate || "";

    document.getElementById("description").value =
        item.description || "";

    document.getElementById("modalTitle").textContent =
        "Edit Application";

    modal.classList.add("show");

}

// Delete application
function deleteApplication(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this application?"
    );

    if (!confirmDelete) return;

    applications = applications.filter(item => item.id !== id);

    saveApplications(applications);

    renderApplications();

}

// Update statistics
function updateStatistics() {

    document.getElementById("totalApplications").textContent =
        applications.length;

    document.getElementById("totalInterviews").textContent =
        applications.filter(item =>
            item.status === "Interview"
        ).length;

    document.getElementById("totalSelected").textContent =
        applications.filter(item =>
            item.status === "Selected"
        ).length;

    document.getElementById("totalRejected").textContent =
        applications.filter(item =>
            item.status === "Rejected"
        ).length;

}

// Search
searchInput.addEventListener("input", renderApplications);

// Filter
statusFilter.addEventListener("change", renderApplications);

// Interview tracking
function renderInterviews() {

    const container = document.getElementById("interviewList");

    const upcoming = applications
        .filter(item =>
            item.interviewDate &&
            item.status === "Interview" &&
            item.interviewDate >= new Date().toLocaleDateString("en-CA")
        )
        .sort((a, b) =>
            a.interviewDate.localeCompare(b.interviewDate)
        );

    if (upcoming.length === 0) {

        container.innerHTML = `
            <p class="empty-message">
                No upcoming interviews.
            </p>
        `;

        return;

    }

    container.innerHTML = upcoming.map(item => `
        <div class="interview-card">
            <h3>${escapeHTML(item.company)}</h3>

            <p>Position: ${escapeHTML(item.jobTitle)}</p>

            <p>Interview Date: ${item.interviewDate}</p>

            <p>Location: ${escapeHTML(item.location)}</p>
        </div>
    `).join("");

}

// Navigation
document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", function() {

        document.querySelectorAll(".nav-link")
            .forEach(nav => nav.classList.remove("active"));

        this.classList.add("active");

        document.getElementById("pageTitle").textContent =
            this.textContent;

    });

});

// Initial rendering
renderApplications();
