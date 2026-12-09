const $ = (id) => document.getElementById(id);

const estadoCarga = $('estado-carga');
const estadoError = $('estado-error');
const contenidoPortafolio = $('contenido-portafolio');
const btnMenuMovil = $('btn-menu-movil');
const menuPrincipal = $('menu-principal');

// Alternar menú en móvil
btnMenuMovil.addEventListener('click', () => {
  const abierto = menuPrincipal.classList.toggle('abierto');
  btnMenuMovil.textContent = abierto ? '✕' : '☰';
  btnMenuMovil.setAttribute('aria-expanded', String(abierto));
});

// Controlar cuál de las 3 pantallas está visible
function mostrarVista(vistaActiva) {
  [estadoCarga, estadoError, contenidoPortafolio].forEach((seccion) => {
    seccion.classList.toggle('oculto', seccion !== vistaActiva);
  });
}

async function cargarPerfil() {
  mostrarVista(estadoCarga);

  try {
    const respuesta = await fetch('./perfil.json');
    if (!respuesta.ok) {
      throw new Error('No se pudo obtener la información del perfil.');
    }

    const perfil = await respuesta.json();

    // Asignar textos y enlaces en bloque
    $('marca').textContent = perfil.marca;
    $('texto-estado').textContent = `${perfil.disponibilidad} • ${perfil.ciudad}`;
    $('titulo-saludo').textContent = `${perfil.saludo}.`;
    $('texto-descripcion').textContent = perfil.descripcion;

    $('btn-linkedin').href = perfil.linkedinUrl;
    $('link-contacto').href = perfil.whatsappUrl;
    $('btn-contactame').href = perfil.whatsappUrl;

    // Renderizar skills sin bucles largos
    const etiquetas = perfil.skills.map((skill) => {
      const span = document.createElement('span');
      span.className = 'etiqueta-skill';
      span.textContent = skill;
      return span;
    });
    $('contenedor-skills').replaceChildren(...etiquetas);

    // Esperar descarga del avatar antes de mostrar el portafolio
    const imagen = $('imagen-avatar');
    imagen.alt = perfil.imagenAlt;

    await new Promise((resolver) => {
      imagen.onload = resolver;
      imagen.onerror = resolver;
      imagen.src = perfil.imagen;
    });

    mostrarVista(contenidoPortafolio);
  } catch (error) {
    $('mensaje-error').textContent = error.message;
    mostrarVista(estadoError);
  }
}

$('btn-reintentar').addEventListener('click', cargarPerfil);
cargarPerfil();