var currentTheme = "dark";
var libros = JSON.parse(localStorage.getItem("libroSeleccionado"));
$(document).ready(function () {
    $("#loadingModal").show();
    cargarLibro();
});

function cargarLibro() {
    try {
        const epubUrl = `${libros.enlaceArchivo}`;
    
        // Verificar si el archivo existe antes de cargarlo
        fetch(epubUrl, { method: "HEAD" })
            .then(function(response) {
                if (!response.ok) {
                    throw new Error("El archivo EPUB no se encontró.");
                }
    
                var book = ePub(epubUrl);
                var rendition = book.renderTo("area", {
                    width: "100%",
                    height: "100%",
                    flow: "scrolled-doc",
                    allowScriptedContent: true
                });
    
                // Continúa con la configuración si el archivo existe
                crearModoClaro(rendition);
                crearModoOscuro(rendition);
                rendition.themes.select("dark");
                $('.sidebar ul').empty().append('<li class="toc-header"><a href="#"><i class="fas fa-book"></i>Capítulos</a></li>');
                
                // Mostrar el libro primero
                rendition.display();
                
                // Almacenar todas las secciones para búsqueda rápida
                var seccionesDelLibro = {};
                
                // Esperar a que el libro cargue
                book.ready.then(function() {
                    // Una vez que el libro esté listo, obtenemos todas las secciones
                    if (book.spine && book.spine.items) {
                        console.log("Cargando todas las secciones del libro...");
                        book.spine.items.forEach(function(item) {
                            seccionesDelLibro[item.href] = item;
                            console.log("Sección registrada:", item.href);
                        });
                    }
                    
                    // Cargar la tabla de contenidos
                    return book.loaded.navigation;
                })
                .then(function(toc) {
                    if (!toc || toc.length === 0) {
                        console.error("No se pudo obtener la tabla de contenidos.");
                        alert("No se pudo cargar la tabla de contenidos.");
                        $("#loadingModal").hide();
                        return;
                    }
                    
                    console.log("Tabla de contenidos cargada:", toc);
                    
                    // Agregar todos los capítulos
                    toc.forEach(function(chapter) {
                        $('.sidebar ul').append(
                            `<li><a href="#" class="chapter-link" data-href="${chapter.href}"><i class="fas fa-bookmark"></i> ${chapter.label}</a></li>`
                        );
                    });
                    
                    // Configurar el event listener para los capítulos
                    $('.sidebar ul').off('click', '.chapter-link');
                    $('.sidebar ul').on('click', '.chapter-link', function(e) {
                        e.preventDefault();
                        const href = $(this).data('href');
                        console.log("Intentando navegar al capítulo:", href);
                        
                        try {
                            // Extraer el nombre del archivo sin fragmentos
                            let cleanHref = href;
                            if (cleanHref.includes('#')) {
                                cleanHref = cleanHref.split('#')[0];
                            }
                            
                            // Método 1: Intentar cargar directamente el capítulo
                            rendition.display(href)
                                .then(function() {
                                    console.log("Navegación exitosa directa");
                                })
                                .catch(function(error) {
                                    console.error("Error en navegación directa:", error);
                                    
                                    // Método 2: Buscar por nombre exacto en las secciones del libro
                                    console.log("Intentando buscar sección exacta:", cleanHref);
                                    if (seccionesDelLibro[cleanHref]) {
                                        console.log("Sección encontrada, intentando navegar");
                                        rendition.display(cleanHref)
                                            .catch(function(err) {
                                                console.error("Error en navegación por sección:", err);
                                            });
                                    } else {
                                        // Método 3: Buscar por coincidencia parcial
                                        console.log("Buscando coincidencia parcial...");
                                        
                                        // Extraer solo el nombre del archivo
                                        let fileName = cleanHref;
                                        if (fileName.includes('/')) {
                                            fileName = fileName.split('/').pop();
                                        }
                                        console.log("Nombre de archivo a buscar:", fileName);
                                        
                                        // Buscar una sección que contenga este nombre de archivo
                                        let sectionFound = false;
                                        
                                        for (let sectionHref in seccionesDelLibro) {
                                            if (sectionHref.includes(fileName)) {
                                                console.log("Coincidencia encontrada:", sectionHref);
                                                rendition.display(sectionHref)
                                                    .then(function() {
                                                        console.log("Navegación exitosa por coincidencia");
                                                    })
                                                    .catch(function(err) {
                                                        console.error("Error en navegación por coincidencia:", err);
                                                    });
                                                sectionFound = true;
                                                break;
                                            }
                                        }
                                        
                                        if (!sectionFound) {
                                            console.log("No se pudo encontrar una sección correspondiente");
                                            
                                            // Método 4: Navegar por índice de spine
                                            if (book.spine && book.spine.items && book.spine.items.length > 0) {
                                                let chapterIndex = $(this).parent().index() - 1; // -1 por el encabezado
                                                if (chapterIndex >= 0 && chapterIndex < book.spine.items.length) {
                                                    let spineItem = book.spine.items[chapterIndex];
                                                    console.log("Intentando navegar por índice a:", spineItem.href);
                                                    rendition.display(spineItem.href)
                                                        .catch(function() {
                                                            alert("No se pudo navegar a este capítulo");
                                                        });
                                                } else {
                                                    alert("No se pudo encontrar este capítulo");
                                                }
                                            } else {
                                                alert("No se pudo navegar a este capítulo");
                                            }
                                        }
                                    }
                                });
                        } catch (error) {
                            console.error("Error en navegación:", error);
                            alert("Ocurrió un error al navegar al capítulo.");
                        }
                    });
                    
                    $("#loadingModal").hide();
                })
                .catch(function(error) {
                    console.error("Error al cargar el libro:", error);
                    $("#loadingModal").hide();
                    alert("Error al cargar el libro.");
                });
                
                //Eventos:
                //Modo pagina
                $('.options').click(function() {
                    alert("Modo pagina");
                });

                //Modo oscuro o claro
                $('.darkMode').click(function() {
                    toggleMode(rendition);
                });
    
                desplazamientoPaginas(rendition);
    
            })
            .catch(function(error) {
                console.error("Error al verificar el archivo:", error);
                $("#loadingModal").hide();
                const errorContainer = $('<div id="error-message" style="display:none; text-align:center; padding:20px; color:red; font-size:18px;"><i class="fas fa-exclamation-triangle"></i> No se encontró el documento</div>');
                const areaContenedor = $("#area");
                areaContenedor.append(errorContainer);
                errorContainer.fadeIn();
            });
    
    } catch (error) {
        console.error("Error general:", error);
        alert("Ocurrió un error antes de cargar el libro.");
    }
}

function desplazamientoPaginas(rendition) {
    $('.prev').click(function() { 
        rendition.prev(); 
    });
    
    $('.next').click(function() { 
        rendition.next(); 
    });

    $(document).keyup(function(e) {
        if (e.key === "ArrowLeft") rendition.prev();
        if (e.key === "ArrowRight") rendition.next();
    });
}

function toggleMode(rendition) {
    if (currentTheme === "dark") {
        rendition.themes.select("light");  // Cambiar al tema claro
        currentTheme = "light";  // Actualizar el estado del tema
        document.querySelectorAll('.contenedor').forEach(function(elemento) {
            elemento.style.backgroundColor = '#f0f4fb';  
        });
    } else {
        if (currentTheme === "light") {
            rendition.themes.select("dark");  // Cambiar al tema oscuro
            currentTheme = "dark";  // Actualizar el estado del tema
            document.querySelectorAll('.contenedor').forEach(function(elemento) {
                elemento.style.backgroundColor = '#606060';  
            });
        }
    }
}

function crearModoOscuro(rendition) {
    rendition.themes.register("dark", {
        "body": {
            "background-color": "#333333",  
            "color": "#e0e0e0",             
            "font-family": "Arial, sans-serif", 
            "font-size": "2.5em",            
            "line-height": "1.6",            
        },
        "a": {
            "color": "#1E90FF", 
        }
    });
}

function crearModoClaro(rendition) {
    rendition.themes.register("dark", {
        "body": {
            "background-color": "#333333",  
            "color": "#e0e0e0",             
            "font-family": "Arial, sans-serif", 
            "font-size": "2.5em",            
            "line-height": "1.6",            
        },
        "a": {
            "color": "#1E90FF", 
        }
    });

    rendition.themes.register("light", {
        "body": {
            "background-color": "#ffffff",  
            "color": "#141414",             
            "font-family": "Arial, sans-serif", 
            "font-size": "2.5em",            
            "line-height": "1.6",           
        },
        "a": {
            "color": "#1E90FF", 
        }
    });
}