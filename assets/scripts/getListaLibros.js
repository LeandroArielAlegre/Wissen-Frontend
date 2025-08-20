// Genera Cards y las coloca en un contenedor
const contenedorLibros = $(".libros");
const contenedorLibrosValorados =$(".librosValorados");
var sesion = JSON.parse(localStorage.getItem("sesionActiva")); 
if(sesion != null){
    var token = sesion.token;
}else{
    var token = "NoHaySesion";
}
$("#spinner").show();



$(document).ready(() => {
    fetch("http://localhost:8000/book/getAllBooks", {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
    })
        .then(response => response.json())
        .then(data => {
            data.forEach(libro => {
                const card = $("<div class='card'>").html(`
                    <img src="${libro.portada}" alt="Imagen de la tarjeta">
                    <h2>${libro.nombre}</h2>
                    <p>Esta es una breve descripción del libro ${libro.nombre}.</p>
                    <button class="ver-mas">Ver más</button>
                `);
                
                // Asigna datos al botón con jQuery
                card.find(".ver-mas").click(() => guardarYRedirigir(libro));

                contenedorLibros.append(card);
                $("#spinner").hide();
            });
              for (let i = 0;  i < data.length; i++) {
                const libro = data[i];
                const card2 = $("<div class='card'>").html(`
                    <img src="${libro.portada}" alt="Imagen de la tarjeta">
                    <h2>${libro.nombre}</h2>
                    <p>Este es otro libro disponible: ${libro.nombre}.</p>
                    <button class="ver-mas">Ver más</button>
                `);
                card2.find(".ver-mas").click(() => guardarYRedirigir(libro));
                contenedorLibrosValorados.append(card2);
            }

            
           
        });

});

function guardarYRedirigir(libro) {
    localStorage.setItem("libroSeleccionado", JSON.stringify(libro));
    window.location.href = "/assets/page/novela.html";
}



