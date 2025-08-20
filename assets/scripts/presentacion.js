$(document).ready(function () {
    const libros = JSON.parse(localStorage.getItem("libroSeleccionado"));
    if(libros){  
        $("#portada").attr("src", libros.portada);  // Corrección aquí
        $("#nombreNovela").text(libros.nombre);  // Corrección aquí
        $("#descripcionNovela").text(libros.descripcion); // Corrección aquí
        $("#autoresNovela").text("Autores: "+libros.autor); // Corrección aqui
        generos =convertirListaGenerosAString(libros.generos);
        $("#generosNovela").text("Generos: "+generos); // Corrección aqui
    }

    $('.read-btn').click(() => {
        window.location.href = `/assets/page/lectura.html`;
    });
    
});

convertirListaGenerosAString = (generos) => {
    let stringGeneros = "";
    for (let i = 0; i < generos.length; i++) {
        stringGeneros += generos[i].nombre;
        if (i < generos.length - 1) {
            stringGeneros += ", ";
        }
    }
    return stringGeneros;
}
