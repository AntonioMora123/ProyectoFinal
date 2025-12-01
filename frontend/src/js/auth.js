// frontend/src/js/auth.js

function login(username, password) {
    // Simulate an API call to authenticate the user
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (username === "admin" && password === "admin123") {
                resolve({ roleId: 1 }); // Administrator
            } else if (username === "employee" && password === "employee123") {
                resolve({ roleId: 2 }); // Employee
            } else {
                reject("Invalid credentials");
            }
        }, 1000);
    });
}

function redirectUser(roleId) {
    if (roleId === 1) {
        window.location.href = "admin-dashboard.html"; // Redirect to admin dashboard
    } else if (roleId === 2) {
        window.location.href = "employee-dashboard.html"; // Redirect to employee dashboard
    }
}

export { login, redirectUser };