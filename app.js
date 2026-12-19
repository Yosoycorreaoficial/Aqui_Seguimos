document.addEventListener("DOMContentLoaded", async () => {
  const contenedor = document.getElementById("lista-publicaciones");
  const filtroBarra = document.getElementById("barra-filtros");
  if (!contenedor) return;

  try {
    const respuesta = await fetch("archivo.json");
    const entradas = await respuesta.json();

    // Leer si hay una categoría seleccionada en la URL (ej. ?cat=sociedad)
    const params = new URLSearchParams(window.location.search);
    const categoriaActiva = params.get("cat") || "todas";

    // Renderizar barra de filtros rápidos
    const categorias = [
      { id: "todas", nombre: "Todas" },
      { id: "pensamiento", nombre: "01. Pensamiento" },
      { id: "ciencia", nombre: "02. Ciencia" },
      { id: "sociedad", nombre: "03. Sociedad" },
      { id: "ia", nombre: "04. IA" },
      { id: "proyectos", nombre: "05. Proyectos" },
      { id: "documentos", nombre: "06. Documentos" }
    ];

    if (filtroBarra) {
      filtroBarra.innerHTML = categorias
        .map(cat => {
          const activa = cat.id === categoriaActiva ? "style='font-weight:bold; text-decoration:underline;'" : "";
          const url = cat.id === "todas" ? "publicaciones.html" : `publicaciones.html?cat=${cat.id}`;
          return `<a href="${url}" ${activa}>${cat.nombre}</a>`;
        })
        .join(" · ");
    }

    // Filtrar entradas
    const filtradas = categoriaActiva === "todas"
      ? entradas
      : entradas.filter(item => item.categoria_id === categoriaActiva);

    // Dibujar en pantalla
    if (filtradas.length === 0) {
      contenedor.innerHTML = `<p>No hay registros archivados en esta categoría todavía.</p>`;
      return;
    }

    contenedor.innerHTML = filtradas
      .map(item => `
        <article style="margin-bottom: 3rem;">
          <span class="meta">${item.fecha} · ${item.categoria_nombre} · ID ${item.id}</span>
          <h2>${item.titulo}</h2>
          <p class="lead" style="font-size: 1.1rem; color: var(--texto-secundario);">${item.resumen}</p>
          <p>${item.contenido}</p>
          <hr>
        </article>
      `)
      .join("");

  } catch (error) {
    contenedor.innerHTML = `<p>Error al cargar el archivo digital. Verifica que archivo.json esté en la raíz.</p>`;
  }
});
