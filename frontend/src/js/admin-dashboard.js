// frontend/src/js/admin-dashboard.js
document.addEventListener("DOMContentLoaded", () => {
    // Fetch and display admin-specific data
    fetchAdminData();
});

function fetchAdminData() {
    // Example API call to fetch admin data
    fetch('/api/admin/data')
        .then(response => response.json())
        .then(data => {
            displayAdminData(data);
        })
        .catch(error => {
            console.error('Error fetching admin data:', error);
        });
}

function displayAdminData(data) {
    const adminDataContainer = document.getElementById('admin-data');
    adminDataContainer.innerHTML = '';

    data.forEach(item => {
        const div = document.createElement('div');
        div.className = 'admin-item';
        div.innerText = item.name; // Adjust based on actual data structure
        adminDataContainer.appendChild(div);
    });
}