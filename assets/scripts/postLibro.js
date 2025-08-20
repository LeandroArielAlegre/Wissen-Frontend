$(document).ready(function () {
    validarRolAdministrador();
    enviarFormularioLibro();



});


function enviarFormularioLibro() {
    $('#postLibroForm').submit(function (e) {
        e.preventDefault();
        validarFormulario();
        enviarFormularioABackend();
        
    });
}

function enviarFormularioABackend(){
    const libroJSON = localStorage.getItem("subirLibro");
    const libro = JSON.parse(libroJSON);
    const sesion = JSON.parse(localStorage.getItem("sesionActiva")); 
    const token = sesion.token;
    if (!token || !libro) {
        alert("Faltan datos para enviar el formulario");
        return;
    }

    console.log(token);
    fetch("http://localhost:8000/book/postBook", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body:JSON.stringify(libro)
    })
    .then(response => response.json())
    .then(data => {
        console.log("Respuesta del servidor:", data);    
    })  
    .catch(error => {
        console.error("Hubo un error en la petición:", error);
        const errorContainer = $('<div id="error-message" style="display:none; text-align:center; padding:20px; color:red; font-size:18px;"><i class="fas fa-exclamation-triangle"></i>Ocurrio un error: Probablemente el token expiro</div>');
        const areaContenedor = $("#area");
        areaContenedor.append(errorContainer);
        errorContainer.fadeIn();
        

    })  
        
    
}

function validarFormulario() {
  const descripcion = $('#descriptionBook').val();
  const portada = $('#portadaBook').val();
  const nombre = $('#nameBook').val();
  const autor = $('#autorBook').val();
  const enlaceArchivo = $('#enlaceArchivo').val();
  const generosSeleccionados = [];
  $('input[name="generos"]:checked').each(function () {
    generosSeleccionados.push($(this).val());
    });

 if(!estanCamposVacio(descripcion, portada, nombre, autor, enlaceArchivo)){
    const libroJSON = {
        nombre: nombre,
        descripcion: descripcion,
        portada: portada,
        autor: autor,
        enlaceArchivo: enlaceArchivo,
        generos: generosSeleccionados
    };
    localStorage.setItem("subirLibro", JSON.stringify(libroJSON));
   
 }else{
    alert("Todos los campos son obligatorios");
 }

}

function estanCamposVacio(descripcion, portada, nombre, autor, enlaceArchivo) {
    return descripcion === '' || portada === '' || nombre === '' || autor === '' || enlaceArchivo === '';
}

function validarRolAdministrador (){
    let sesion = localStorage.getItem("sesionActiva");
    const decoded = jwt_decode(sesion);
    if(decoded.roles[0] != "ADMIN"){
        document.body.innerHTML = `
            <div style="text-align:center; padding: 100px;">
                <h1 style="color: red;">Acceso Denegado</h1>
                <p>No tenés permiso para acceder a esta página.</p>
                <p>Redirigiendo al catálogo...</p>
                <img src="/assets/resources/error.gif" alt="Acceso denegado" style="width: 200px; margin-top: 20px;">
            </div>
        `;

        // Redirigir después de 3 segundos
        setTimeout(() => {
            window.location.href = "/assets/page/catalogo.html";
        }, 3000);
        
    }
}