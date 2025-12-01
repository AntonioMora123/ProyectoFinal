// frontend/src/js/ventas.js
document.addEventListener("DOMContentLoaded", () => {
    // Fetch ventas data from the API
    fetchVentasData();

    // Function to fetch ventas data
    function fetchVentasData() {
        fetch('/api/ventas')
            .then(response => response.json())
            .then(data => {
                displayVentasData(data);
            })
            .catch(error => {
                console.error('Error fetching ventas data:', error);
            });
    }

    // Function to display ventas data
    function displayVentasData(data) {
        const ventasContainer = document.getElementById('ventas-container');
        ventasContainer.innerHTML = '';

        data.forEach(venta => {
            const ventaElement = document.createElement('div');
            ventaElement.classList.add('venta-item');
            ventaElement.innerHTML = `
                <h3>Venta ID: ${venta.id}</h3>
                <p>Producto: ${venta.producto}</p>
                <p>Cantidad: ${venta.cantidad}</p>
                <p>Precio: ${venta.precio}</p>
                <p>Fecha: ${new Date(venta.fecha).toLocaleDateString()}</p>
            `;
            ventasContainer.appendChild(ventaElement);
        });
    }
});