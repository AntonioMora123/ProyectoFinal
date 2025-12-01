// frontend/src/js/productos.js
document.addEventListener("DOMContentLoaded", () => {
    // Fetch and display products
    fetchProducts();
});

function fetchProducts() {
    fetch('/api/productos')
        .then(response => response.json())
        .then(data => {
            displayProducts(data);
        })
        .catch(error => {
            console.error('Error fetching products:', error);
        });
}

function displayProducts(products) {
    const productsContainer = document.getElementById('products-container');
    productsContainer.innerHTML = '';

    products.forEach(product => {
        const productElement = document.createElement('div');
        productElement.classList.add('product');
        productElement.innerHTML = `
            <h3>${product.name}</h3>
            <p>Price: $${product.price}</p>
            <p>${product.description}</p>
        `;
        productsContainer.appendChild(productElement);
    });
}