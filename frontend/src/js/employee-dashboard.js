// frontend/src/js/employee-dashboard.js

document.addEventListener("DOMContentLoaded", () => {
    // Fetch employee data and display it on the dashboard
    fetchEmployeeData();
});

function fetchEmployeeData() {
    // Example API call to fetch employee data
    fetch('/api/empleados')
        .then(response => response.json())
        .then(data => {
            displayEmployeeData(data);
        })
        .catch(error => {
            console.error('Error fetching employee data:', error);
        });
}

function displayEmployeeData(data) {
    const employeeList = document.getElementById('employee-list');
    employeeList.innerHTML = '';

    data.forEach(employee => {
        const listItem = document.createElement('li');
        listItem.textContent = `${employee.name} - ${employee.position}`;
        employeeList.appendChild(listItem);
    });
}