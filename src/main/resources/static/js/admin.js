const JOBS_API = "/api/jobs";
const APPLICATIONS_API = "/api/applications";

// Dashboard Stats Loader
function loadDashboardStats() {
    // Fetch Jobs Count
    fetch(JOBS_API)
        .then(res => res.json())
        .then(jobs => {
            document.getElementById("totalJobs").innerText = jobs.length;
            
            // Render Recent Jobs
            const recentJobs = jobs.slice(-5).reverse();
            const recentJobsTable = document.getElementById("recentJobsTable");
            if (recentJobsTable) {
                if (recentJobs.length === 0) {
                    recentJobsTable.innerHTML = `<tr><td colspan="2" class="text-center">No jobs posted yet</td></tr>`;
                } else {
                    recentJobsTable.innerHTML = recentJobs.map(job => `
                        <tr>
                            <td><strong>${job.jobTitle}</strong></td>
                            <td><span class="badge badge-indigo">${job.department}</span></td>
                        </tr>
                    `).join('');
                }
            }
        })
        .catch(err => console.error("Error loading jobs stats:", err));

    // Fetch Applications Count
    fetch(APPLICATIONS_API)
        .then(res => res.json())
        .then(apps => {
            document.getElementById("totalApplications").innerText = apps.length;

            // Render Recent Applications
            const recentApps = apps.slice(-5).reverse();
            const recentAppsTable = document.getElementById("recentApplicationsTable");
            if (recentAppsTable) {
                if (recentApps.length === 0) {
                    recentAppsTable.innerHTML = `<tr><td colspan="4" class="text-center">No applications submitted yet</td></tr>`;
                } else {
                    recentAppsTable.innerHTML = recentApps.map(app => `
                        <tr>
                            <td>${app.candidate ? app.candidate.fullName : 'N/A'}</td>
                            <td>${app.job ? app.job.jobTitle : 'N/A'}</td>
                            <td>${app.appliedDate || 'N/A'}</td>
                            <td><span class="status-badge status-${(app.status || 'applied').toLowerCase().replace(' ', '-')}">${app.status || 'Applied'}</span></td>
                        </tr>
                    `).join('');
                }
            }
        })
        .catch(err => console.error("Error loading applications stats:", err));
}

// Jobs CRUD
let allJobs = [];

function loadAdminJobsList() {
    fetch(JOBS_API)
        .then(res => res.json())
        .then(jobs => {
            allJobs = jobs;
            renderJobsGrid(jobs);
            populateLocationFilter(jobs);
        })
        .catch(err => console.error("Error fetching jobs:", err));
}

function renderJobsGrid(jobs) {
    const jobsFeed = document.getElementById("jobsFeed");
    if (!jobsFeed) return;

    if (jobs.length === 0) {
        jobsFeed.innerHTML = `
            <div class="glass-container" style="padding: 2.5rem; text-align: center; grid-column: 1 / -1;">
                <h3>No jobs found</h3>
                <p style="color: var(--text-muted); margin-top: 0.5rem;">Click "Add New Job" to post your first position.</p>
            </div>
        `;
        return;
    }

    jobsFeed.innerHTML = jobs.map(job => `
        <div class="glass-container job-card">
            <div>
                <div class="job-card-header">
                    <div>
                        <h3 class="job-title">${job.jobTitle}</h3>
                        <span class="job-dept">${job.department}</span>
                    </div>
                    <span class="job-badge">$${job.salary ? job.salary.toLocaleString() : 'N/A'} / yr</span>
                </div>
                <div class="job-details">
                    <div class="job-detail-item">📍 ${job.location || 'Remote'}</div>
                </div>
                <p class="job-desc">${job.description || 'No description provided'}</p>
            </div>
            <div class="job-actions">
                <button class="btn-secondary" onclick="openJobModal(${job.jobId})">✏️ Edit</button>
                <button class="btn-logout" style="border: 1px solid #f87171;" onclick="deleteJob(${job.jobId})">🗑️ Delete</button>
            </div>
        </div>
    `).join('');
}

function populateLocationFilter(jobs) {
    const filter = document.getElementById("locationFilter");
    if (!filter) return;
    const locations = [...new Set(jobs.map(j => j.location).filter(Boolean))];
    filter.innerHTML = `<option value="">All Locations</option>` + 
        locations.map(loc => `<option value="${loc}">${loc}</option>`).join('');
}

function filterJobs() {
    const searchVal = document.getElementById("searchInput").value.toLowerCase();
    const locVal = document.getElementById("locationFilter").value;

    const filtered = allJobs.filter(job => {
        const matchesSearch = job.jobTitle.toLowerCase().includes(searchVal) || 
                              job.department.toLowerCase().includes(searchVal);
        const matchesLocation = !locVal || job.location === locVal;
        return matchesSearch && matchesLocation;
    });

    renderJobsGrid(filtered);
}

// Modal Toggle
function openJobModal(jobId = null) {
    const modal = document.getElementById("jobModal");
    const modalTitle = document.getElementById("modalTitle");
    const form = document.getElementById("jobForm");
    form.reset();
    document.getElementById("jobId").value = "";

    if (jobId) {
        modalTitle.innerText = "Edit Job Details";
        fetch(`${JOBS_API}/${jobId}`)
            .then(res => res.json())
            .then(job => {
                document.getElementById("jobId").value = job.jobId;
                document.getElementById("jobTitle").value = job.jobTitle;
                document.getElementById("department").value = job.department;
                document.getElementById("location").value = job.location;
                document.getElementById("salary").value = job.salary;
                document.getElementById("description").value = job.description;
                modal.style.display = "flex";
            });
    } else {
        modalTitle.innerText = "Create New Job";
        modal.style.display = "flex";
    }
}

function closeJobModal() {
    document.getElementById("jobModal").style.display = "none";
}

function saveJob(event) {
    event.preventDefault();
    const jobId = document.getElementById("jobId").value;
    const jobData = {
        jobTitle: document.getElementById("jobTitle").value.trim(),
        department: document.getElementById("department").value.trim(),
        location: document.getElementById("location").value.trim(),
        salary: parseFloat(document.getElementById("salary").value),
        description: document.getElementById("description").value.trim()
    };

    const method = jobId ? "PUT" : "POST";
    const url = jobId ? `${JOBS_API}/${jobId}` : JOBS_API;

    fetch(url, {
        method: method,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(jobData)
    })
    .then(res => {
        if (!res.ok) throw new Error("Could not save job opening");
        return res.json();
    })
    .then(() => {
        closeJobModal();
        loadAdminJobsList();
    })
    .catch(err => alert(err.message));
}

function deleteJob(jobId) {
    if (!confirm("Are you sure you want to permanently delete this job post?")) return;

    fetch(`${JOBS_API}/${jobId}`, {
        method: "DELETE"
    })
    .then(res => {
        if (!res.ok) throw new Error("Could not delete job post.");
        loadAdminJobsList();
    })
    .catch(err => alert(err.message));
}

// Applications Management
function loadAdminApplicationsList() {
    fetch(APPLICATIONS_API)
        .then(res => res.json())
        .then(apps => {
            const tableBody = document.getElementById("applicationsTableBody");
            if (!tableBody) return;

            if (apps.length === 0) {
                tableBody.innerHTML = `<tr><td colspan="7" class="text-center">No applications matching criteria.</td></tr>`;
                return;
            }

            tableBody.innerHTML = apps.map(app => `
                <tr>
                    <td><strong>${app.candidate ? app.candidate.fullName : 'N/A'}</strong><br><small style="color: var(--text-muted);">${app.candidate ? app.candidate.email : ''}</small></td>
                    <td>${app.candidate ? app.candidate.qualification : 'N/A'}</td>
                    <td>${app.candidate ? app.candidate.skills : 'N/A'}</td>
                    <td><strong>${app.job ? app.job.jobTitle : 'N/A'}</strong><br><small style="color: var(--text-muted);">${app.job ? app.job.department : ''}</small></td>
                    <td>${app.appliedDate || 'N/A'}</td>
                    <td>
                        <select onchange="updateApplicationStatus(${app.applicationId}, this.value)" class="filter-select" style="min-width: 140px; padding: 0.35rem 0.75rem; font-size: 0.85rem; margin: 0;">
                            <option value="Applied" ${app.status === 'Applied' ? 'selected' : ''}>Applied</option>
                            <option value="Shortlisted" ${app.status === 'Shortlisted' ? 'selected' : ''}>Shortlisted</option>
                            <option value="Interview Scheduled" ${app.status === 'Interview Scheduled' ? 'selected' : ''}>Interview Scheduled</option>
                            <option value="Selected" ${app.status === 'Selected' ? 'selected' : ''}>Selected</option>
                            <option value="Rejected" ${app.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
                        </select>
                    </td>
                    <td>
                        <button class="btn-icon btn-icon-danger" onclick="deleteAdminApplication(${app.applicationId})" title="Delete Application">🗑️</button>
                    </td>
                </tr>
            `).join('');
        })
        .catch(err => console.error("Error loading applications:", err));
}

function updateApplicationStatus(applicationId, newStatus) {
    // Send PUT request to update status field only
    fetch(`${APPLICATIONS_API}/${applicationId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: newStatus })
    })
    .then(res => {
        if (!res.ok) throw new Error("Failed to update status.");
        return res.json();
    })
    .then(() => {
        // Status updated successfully.
        console.log(`Application ${applicationId} status updated to ${newStatus}`);
    })
    .catch(err => {
        alert(err.message);
        loadAdminApplicationsList(); // Re-fetch to reset select state
    });
}

function deleteAdminApplication(applicationId) {
    if (!confirm("Are you sure you want to delete this job application?")) return;

    fetch(`${APPLICATIONS_API}/${applicationId}`, {
        method: "DELETE"
    })
    .then(res => {
        if (!res.ok) throw new Error("Could not delete job application.");
        loadAdminApplicationsList();
    })
    .catch(err => alert(err.message));
}
