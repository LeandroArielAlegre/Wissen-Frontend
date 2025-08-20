$(document).ready(function () {
    estadoSesion();
    
})

function estadoSesion(){
    let sesion = localStorage.getItem("sesionActiva");
    
    if(sesion){
        $('#sesion').text("Cerrar sesión");
        $('#sesion').click(() => localStorage.removeItem("sesionActiva"));
        $('#enlaces li:nth-child(2)').after('<li><a href="/assets/page/perfil.html" id="sesionOn">Perfil</a></li>');

    }else{
        $('#sesion').text("Iniciar sesión");
    }
    
}