// frontend/src/js/usuarios.js
document.addEventListener("DOMContentLoaded", () => {
    // Fetch user data and display it on the usuarios page
    fetchUserData();
});

function fetchUserData() {
    // Example API call to fetch user data
    fetch('/api/usuarios')
        .then(response => response.json())
        .then(data => {
            displayUserData(data);
        })
        .catch(error => {
            console.error('Error fetching user data:', error);
        });
}

function displayUserData(users) {
    const userTable = document.getElementById('user-table');
    userTable.innerHTML = ''; // Clear existing data

    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.role}</td>
        `;
        userTable.appendChild(row);
    });
}