const C_JOBS_API = "/api/jobs";
const C_APPLICATIONS_API = "/api/applications";

// Candidate Dashboard Overview
function loadCandidateDashboard(candidateId) {
    // 1. Fetch available jobs count
    fetch(C_JOBS_API)
        .then(res => res.json())
        .then(jobs => {
            document.getElementById("totalJobsCount").innerText = jobs.length;
        })
        .catch(err => console.error("Error fetching jobs count:", err));

    // 2. Fetch candidate applications count and list
    fetch(`${C_APPLICATIONS_API}/candidate/${candidateId}`)
        .then(res => res.json())
        .then(apps => {
            document.getElementById("myApplicationsCount").innerText = apps.length;

            const table = document.getElementById("candidateApplicationsTable");
            if (!table) return;

            if (apps.length === 0) {
                table.innerHTML = `<tr><td colspan="4" class="text-center">You haven't applied for any jobs yet.</td></tr>`;
                return;
            }

            // Render top 5 recent candidate applications
            const recentApps = apps.slice(-5).reverse();
            table.innerHTML = recentApps.map(app => `
                <tr>
                    <td><strong>${app.job ? app.job.jobTitle : 'N/A'}</strong></td>
                    <td><span class="badge badge-indigo">${app.job ? app.job.department : 'N/A'}</span></td>
                    <td>${app.appliedDate || 'N/A'}</td>
                    <td><span class="status-badge status-${(app.status || 'applied').toLowerCase().replace(' ', '-')}">${app.status || 'Applied'}</span></td>
                </tr>
            `).join('');
        })
        .catch(err => console.error("Error loading candidate dashboard details:", err));
}

// Candidate Jobs Search & Apply Feed
let candidateAllJobs = [];
let candidateAppliedJobIds = new Set();
let globalCandidateId = null;

function loadCandidateJobsList(candidateId) {
    globalCandidateId = candidateId;
    
    // Fetch applications first to identify which jobs have already been applied to
    fetch(`${C_APPLICATIONS_API}/candidate/${candidateId}`)
        .then(res => res.json())
        .then(apps => {
            candidateAppliedJobIds = new Set(apps.map(app => app.job ? app.job.jobId : null).filter(Boolean));
            return fetch(C_JOBS_API);
        })
        .then(res => res.json())
        .then(jobs => {
            candidateAllJobs = jobs;
            renderCandidateJobsGrid(jobs);
            populateCandidateLocationFilter(jobs);
        })
        .catch(err => console.error("Error loading candidate jobs list:", err));
}

function renderCandidateJobsGrid(jobs) {
    const jobsFeed = document.getElementById("jobsFeed");
    if (!jobsFeed) return;

    if (jobs.length === 0) {
        jobsFeed.innerHTML = `
            <div class="glass-container" style="padding: 2.5rem; text-align: center; grid-column: 1 / -1;">
                <h3>No jobs available</h3>
                <p style="color: var(--text-muted); margin-top: 0.5rem;">Check back later for new openings.</p>
            </div>
        `;
        return;
    }

    jobsFeed.innerHTML = jobs.map(job => {
        const hasApplied = candidateAppliedJobIds.has(job.jobId);
        const buttonHtml = hasApplied 
            ? `<button class="btn-secondary" style="width: 100%; border: 1px solid var(--primary); color: var(--primary); cursor: default;" disabled>✓ Applied</button>`
            : `<button class="btn-primary" style="width: 100%;" onclick="submitCandidateApplication(${job.jobId})">Apply Now</button>`;

        return `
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
                <div style="margin-top: 1.5rem;">
                    ${buttonHtml}
                </div>
            </div>
        `;
    }).join('');
}

function populateCandidateLocationFilter(jobs) {
    const filter = document.getElementById("locationFilter");
    if (!filter) return;
    const locations = [...new Set(jobs.map(j => j.location).filter(Boolean))];
    filter.innerHTML = `<option value="">All Locations</option>` + 
        locations.map(loc => `<option value="${loc}">${loc}</option>`).join('');
}

function filterJobs() {
    const searchVal = document.getElementById("searchInput").value.toLowerCase();
    const locVal = document.getElementById("locationFilter").value;

    const filtered = candidateAllJobs.filter(job => {
        const matchesSearch = job.jobTitle.toLowerCase().includes(searchVal) || 
                              job.department.toLowerCase().includes(searchVal);
        const matchesLocation = !locVal || job.location === locVal;
        return matchesSearch && matchesLocation;
    });

    renderCandidateJobsGrid(filtered);
}

// Submit Job Application
function submitCandidateApplication(jobId) {
    if (!globalCandidateId) {
        alert("Session error. Please log in again.");
        return;
    }

    if (!confirm("Are you sure you want to apply for this job opening?")) return;

    const applicationPayload = {
        candidate: { candidateId: globalCandidateId },
        job: { jobId: jobId }
    };

    fetch(C_APPLICATIONS_API, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(applicationPayload)
    })
    .then(res => {
        if (!res.ok) throw new Error("Could not submit application.");
        return res.json();
    })
    .then(() => {
        alert("Application submitted successfully!");
        loadCandidateJobsList(globalCandidateId);
    })
    .catch(err => alert(err.message));
}

// Candidate Personal Applications List
function loadCandidateApplicationsList(candidateId) {
    fetch(`${C_APPLICATIONS_API}/candidate/${candidateId}`)
        .then(res => res.json())
        .then(apps => {
            const tbody = document.getElementById("applicationsTableBody");
            if (!tbody) return;

            if (apps.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" class="text-center">You have not submitted any applications.</td></tr>`;
                return;
            }

            tbody.innerHTML = apps.map(app => `
                <tr>
                    <td><strong>${app.job ? app.job.jobTitle : 'N/A'}</strong></td>
                    <td><span class="badge badge-indigo">${app.job ? app.job.department : 'N/A'}</span></td>
                    <td>📍 ${app.job ? app.job.location : 'Remote'}</td>
                    <td>$${app.job && app.job.salary ? app.job.salary.toLocaleString() : 'N/A'}</td>
                    <td>${app.appliedDate || 'N/A'}</td>
                    <td><span class="status-badge status-${(app.status || 'applied').toLowerCase().replace(' ', '-')}">${app.status || 'Applied'}</span></td>
                </tr>
            `).join('');
        })
        .catch(err => console.error("Error fetching candidate applications list:", err));
}