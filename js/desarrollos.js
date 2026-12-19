/* Galería de Desarrollos.
   Lee window.DESARROLLOS (desarrollos/datos.js), limpia cada entrada y arma las tarjetas.
   Todo se escribe como texto (textContent), nunca como HTML. */
(function () {
  "use strict";

  var ESTADOS = {
    publicado: { etiqueta: "Publicado", clase: "estado-publicado" },
    beta: { etiqueta: "En pruebas", clase: "estado-beta" },
    pausa: { etiqueta: "En pausa", clase: "estado-pausa" },
  };
  var EN_CAMINO = { etiqueta: "En camino", clase: "estado-camino" };

  function texto(valor, max) {
    if (typeof valor !== "string") return "";
    var limpio = valor.replace(/\s+/g, " ").trim();
    return limpio.length > max ? limpio.slice(0, max - 1).trim() + "…" : limpio;
  }

  function enlaceSeguro(valor) {
    if (typeof valor !== "string") return null;
    try {
      var url = new URL(valor.trim());
      return url.protocol === "https:" ? url.href : null;
    } catch (e) {
      return null;
    }
  }

  // Solo rutas relativas dentro de desarrollos/ (sin "..", sin esquema, sin "//").
  function imagenSegura(valor) {
    if (typeof valor !== "string") return null;
    var ruta = valor.trim();
    if (!/^[a-z0-9][a-z0-9/_.-]*\.(webp|png|jpe?g|avif)$/i.test(ruta)) return null;
    if (ruta.indexOf("..") !== -1 || ruta.indexOf("//") !== -1) return null;
    return ruta;
  }

  function prepararDesarrollos(lista) {
    if (!Array.isArray(lista)) return [];
    return lista
      .filter(function (d) { return d && typeof d === "object" && d.oculto !== true; })
      .map(function (d) {
        return {
          nombre: texto(d.nombre, 80),
          descripcion: texto(d.descripcion, 280),
          imagen: imagenSegura(d.imagen),
          alt: texto(d.alt, 160),
          demo: enlaceSeguro(d.demo),
          repo: enlaceSeguro(d.repo),
          video: enlaceSeguro(d.video),
          estado: ESTADOS[d.estado] || EN_CAMINO,
          fecha: /^\d{4}-\d{2}-\d{2}$/.test(d.fecha) ? d.fecha : "",
        };
      })
      .filter(function (d) { return d.nombre !== ""; })
      .sort(function (a, b) { return a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0; });
  }

  function crear(etiqueta, clase, contenido) {
    var el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (contenido) el.textContent = contenido;
    return el;
  }

  function enlace(href, rotulo, nombre, principal) {
    var a = crear("a", principal ? "boton boton-neon" : "boton boton-borde", rotulo);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.setAttribute("aria-label", rotulo + ": " + nombre + " (se abre en otra pestaña)");
    return a;
  }

  function tarjeta(d, i) {
    var art = crear("article", "dev revelar");
    art.setAttribute("aria-labelledby", "dev-" + i);

    var marco = crear("div", "dev-marco");
    if (d.imagen) {
      var img = crear("img");
      img.src = d.imagen;
      img.alt = d.alt || "Captura de " + d.nombre;
      img.loading = "lazy";
      img.decoding = "async";
      img.width = 1280;
      img.height = 800;
      marco.appendChild(img);
    } else {
      var vacio = crear("span", "dev-sin-imagen", d.nombre);
      vacio.setAttribute("aria-hidden", "true");
      marco.appendChild(vacio);
    }
    art.appendChild(marco);

    var cuerpo = crear("div", "dev-cuerpo");
    cuerpo.appendChild(crear("span", "estado " + d.estado.clase, d.estado.etiqueta));
    var h = crear("h2", "dev-nombre", d.nombre);
    h.id = "dev-" + i;
    cuerpo.appendChild(h);
    if (d.descripcion) cuerpo.appendChild(crear("p", "dev-texto", d.descripcion));

    var acciones = crear("div", "dev-acciones");
    if (d.demo) acciones.appendChild(enlace(d.demo, "Ver demo", d.nombre, true));
    if (d.repo) acciones.appendChild(enlace(d.repo, "Código en GitHub", d.nombre, !d.demo));
    if (d.video) acciones.appendChild(enlace(d.video, "Ver video", d.nombre, false));
    if (acciones.childNodes.length) cuerpo.appendChild(acciones);

    art.appendChild(cuerpo);
    return art;
  }

  function pintar() {
    var galeria = document.getElementById("galeria");
    var vacio = document.getElementById("vacio");
    if (!galeria || !vacio) return;
    var lista = prepararDesarrollos(window.DESARROLLOS);
    if (!lista.length) {
      vacio.hidden = false;
      galeria.hidden = true;
      return;
    }
    lista.forEach(function (d, i) { galeria.appendChild(tarjeta(d, i)); });
    galeria.hidden = false;
    vacio.hidden = true;
    if (window.DiayMae && window.DiayMae.observar) window.DiayMae.observar(galeria);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { prepararDesarrollos: prepararDesarrollos };
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", pintar);
  } else {
    pintar();
  }
})();
