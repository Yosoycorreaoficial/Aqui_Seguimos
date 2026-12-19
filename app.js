const archivoUrl = new URL("archivo.json", document.currentScript.src);

document.addEventListener("DOMContentLoaded", async () => {
  const contenedor = document.getElementById("lista-publicaciones");
  if (!contenedor) return;

  try {
    const respuesta = await fetch(archivoUrl);
    if (!respuesta.ok) {
      throw new Error(`HTTP ${respuesta.status} al solicitar ${respuesta.url}`);
    }
    const entradas = await respuesta.json();
    if (!Array.isArray(entradas)) {
      throw new Error("archivo.json debe contener una lista de registros.");
    }

    const dimensiones = [
      { id: "pensamiento", nombre: "01. Pensamiento" },
      { id: "ciencia", nombre: "02. Ciencia" },
      { id: "sociedad", nombre: "03. Sociedad y cultura" },
      { id: "ia", nombre: "04. Inteligencia artificial" },
      { id: "proyectos", nombre: "05. Proyectos e iniciativas" },
      { id: "documentos", nombre: "06. Documentos" }
    ];
    const grupos = new Map(dimensiones.map(dimension => [dimension.id, {
      nombre: dimension.nombre,
      entradas: []
    }]));

    for (const entrada of entradas) {
      const dimensionId = entrada.categoria ?? entrada.categoria_id ?? "sin-categoria";
      if (!grupos.has(dimensionId)) {
        grupos.set(dimensionId, {
          nombre: entrada.categoria_nombre ?? dimensionId,
          entradas: []
        });
      }
      grupos.get(dimensionId).entradas.push(entrada);
    }

    const fragmento = document.createDocumentFragment();
    for (const [dimensionId, grupo] of grupos) {
      if (grupo.entradas.length === 0) continue;

      const seccion = document.createElement("section");
      seccion.className = "indice-dimension";
      const tituloDimension = document.createElement("h2");
      tituloDimension.id = `dimension-${dimensionId}`;
      tituloDimension.textContent = grupo.nombre;
      const lista = document.createElement("ul");
      lista.className = "indice-registros";

      for (const entrada of grupo.entradas) {
        const elemento = document.createElement("li");
        elemento.textContent = entrada.titulo ?? `Registro ${entrada.id}`;
        lista.append(elemento);
      }

      seccion.append(tituloDimension, lista);
      fragmento.append(seccion);
    }

    if (fragmento.childNodes.length === 0) {
      contenedor.textContent = "Todavía no hay registros en el archivo.";
      return;
    }

    contenedor.replaceChildren(fragmento);
  } catch (error) {
    console.error("No se pudo cargar archivo.json:", error);
    contenedor.textContent = window.location.protocol === "file:"
      ? "El navegador bloquea la lectura de archivo.json al abrir la página como archivo local. Abre el sitio mediante un servidor web."
      : `No se pudo cargar archivo.json. ${error instanceof Error ? error.message : String(error)}`;
  }
});
