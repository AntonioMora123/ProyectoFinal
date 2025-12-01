// frontend/src/js/empleados.js
document.addEventListener("DOMContentLoaded", () => {
    // Fetch and display employee data
    fetchEmployees();
});

function fetchEmployees() {
    fetch('/api/empleados')
        .then(response => response.json())
        .then(data => {
            displayEmployees(data);
        })
        .catch(error => {
            console.error('Error fetching employees:', error);
        });
}

function displayEmployees(employees) {
    const employeeList = document.getElementById('employee-list');
    employeeList.innerHTML = '';

    employees.forEach(employee => {
        const listItem = document.createElement('li');
        listItem.textContent = `${employee.name} - ${employee.position}`;
        employeeList.appendChild(listItem);
    });
}