// frontend/src/js/recetas.js
document.addEventListener("DOMContentLoaded", () => {
    // Fetch recetas data from the API
    fetchRecetas();
});

async function fetchRecetas() {
    try {
        const response = await fetch('/api/recetas');
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const recetas = await response.json();
        displayRecetas(recetas);
    } catch (error) {
        console.error('There was a problem with the fetch operation:', error);
    }
}

function displayRecetas(recetas) {
    const recetasContainer = document.getElementById('recetas-container');
    recetasContainer.innerHTML = '';

    recetas.forEach(receta => {
        const recetaElement = document.createElement('div');
        recetaElement.classList.add('receta');
        recetaElement.innerHTML = `
            <h3>${receta.title}</h3>
            <p>${receta.description}</p>
        `;
        recetasContainer.appendChild(recetaElement);
    });
}