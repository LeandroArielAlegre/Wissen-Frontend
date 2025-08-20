var mostrarGuardados = false;
$(document).ready(function () {
    let sesion = localStorage.getItem("sesionActiva");
    console.log(sesion);
    const decoded = jwt_decode(sesion);
    $('#nombreUsuario').text("Nombre: " + decoded.sub);
    $('#rolUser').text("Rol: " + decoded.roles[0]);
    
    if(decoded.roles[0] == "ADMIN"){
        $('.info').append('<button class="buttons"> <a href="/assets/page/postLibro.html"><i class="fi fi-sr-books-medical"></i></a></button>' );
    }
    

});