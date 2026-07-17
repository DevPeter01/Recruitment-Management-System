const USER_API = "/api/users";
const CANDIDATE_API = "/api/candidates";

function guardPage(allowedRoles) {
    const userJson = sessionStorage.getItem("currentUser");
    if (!userJson) {
        window.location.href = "login.html";
        return null;
    }
    const user = JSON.parse(userJson);
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        if (user.role === "ADMIN") {
            window.location.href = "admin-dashboard.html";
        } else {
            window.location.href = "candidate-dashboard.html";
        }
        return null;
    }
    return user;
}

function redirectIfLoggedIn() {
    const userJson = sessionStorage.getItem("currentUser");
    if (userJson) {
        const user = JSON.parse(userJson);
        if (user.role === "ADMIN") {
            window.location.href = "admin-dashboard.html";
        } else {
            window.location.href = "candidate-dashboard.html";
        }
    }
}

function renderNavbarUser() {
    const userJson = sessionStorage.getItem("currentUser");
    if (userJson) {
        const user = JSON.parse(userJson);
        const userInfoDiv = document.getElementById("userInfo");
        if (userInfoDiv) {
            userInfoDiv.innerHTML = `
                <div class="user-info">
                    Logged in: <span>${user.username}</span> (${user.role})
                    <button class="btn-logout" onclick="logout()">Logout</button>
                </div>
            `;
        }
    }
}

function logout() {
    sessionStorage.removeItem("currentUser");
    window.location.href = "login.html";
}
