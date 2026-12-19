/* Diay Mae CR · comportamiento común de todas las páginas.
   Se carga en <head> para marcar <html class="js"> antes de pintar (sin parpadeo).
   Sin dependencias ni datos de terceros. */
(function () {
  "use strict";
  var raiz = document.documentElement;
  raiz.classList.add("js");

  var sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Aparición al bajar. Si la persona pide menos movimiento, se muestra todo de una vez.
  var vigia = null;
  function observar(contenedor) {
    var piezas = (contenedor || document).querySelectorAll(".revelar:not(.visto)");
    if (sinMovimiento.matches || !("IntersectionObserver" in window)) {
      piezas.forEach(function (p) { p.classList.add("visto"); });
      return;
    }
    if (!vigia) {
      vigia = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("visto");
            vigia.unobserve(e.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    }
    piezas.forEach(function (p) { vigia.observe(p); });
  }

  function menu() {
    var boton = document.querySelector(".menu-boton");
    var lista = document.getElementById("menu");
    if (!boton || !lista) return;
    function cerrar(devolverFoco) {
      lista.classList.remove("abierto");
      boton.setAttribute("aria-expanded", "false");
      if (devolverFoco) boton.focus();
    }
    boton.addEventListener("click", function () {
      var abrir = boton.getAttribute("aria-expanded") !== "true";
      boton.setAttribute("aria-expanded", String(abrir));
      lista.classList.toggle("abierto", abrir);
      if (abrir) {
        var primero = lista.querySelector("a");
        if (primero) primero.focus();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lista.classList.contains("abierto")) cerrar(true);
    });
    document.addEventListener("click", function (e) {
      if (!lista.classList.contains("abierto")) return;
      if (!lista.contains(e.target) && !boton.contains(e.target)) cerrar(false);
    });
    lista.addEventListener("focusout", function (e) {
      if (window.matchMedia("(max-width: 1000px)").matches && e.relatedTarget &&
          !lista.contains(e.relatedTarget) && e.relatedTarget !== boton) cerrar(false);
    });
  }

  // La barra gana borde al bajar.
  function barra() {
    var b = document.querySelector(".barra");
    if (!b) return;
    var marcar = function () { b.classList.toggle("con-sombra", window.scrollY > 8); };
    marcar();
    window.addEventListener("scroll", marcar, { passive: true });
  }

  // Luz que sigue al puntero en las cabeceras (solo con mouse y con movimiento permitido).
  function foco() {
    if (sinMovimiento.matches || !window.matchMedia("(pointer: fine)").matches) return;
    document.querySelectorAll(".escenario, .cabecera, body > .portada").forEach(function (escena) {
      var pendiente = false, x = 0, y = 0;
      escena.addEventListener("pointermove", function (e) {
        var r = escena.getBoundingClientRect();
        x = e.clientX - r.left;
        y = e.clientY - r.top;
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(function () {
          escena.style.setProperty("--mx", x + "px");
          escena.style.setProperty("--my", y + "px");
          pendiente = false;
        });
      });
    });
  }

  // Páginas de ia/: sus piezas aparecen al bajar sin tener que marcarlas una por una en el HTML.
  // Si la sesión de IA agrega piezas con estas mismas clases, aparecen solas.
  var AUTOMATICAS = [
    ".claro .bloque > h2", ".claro .bloque > .intro", ".claro .bloque > p", ".claro .bloque > .comando",
    ".piezas > li", ".puertas > li", ".temas > li", ".fichas > *", ".videos > *", ".lista-nov > li",
    ".destacada", ".claro .redes > li", ".antes dl > div", ".pasos > li", "body > .comunidad"
  ].join(",");
  function marcarAutomaticas() {
    document.querySelectorAll(AUTOMATICAS).forEach(function (el) {
      if (el.classList.contains("revelar")) return;
      var hermanos = Array.prototype.indexOf.call(el.parentNode.children, el) % 3;
      el.classList.add("revelar");
      if (hermanos) el.classList.add("retraso-" + hermanos);
    });
  }

  window.DiayMae = { observar: observar };

  document.addEventListener("DOMContentLoaded", function () {
    menu();
    barra();
    foco();
    marcarAutomaticas();
    observar(document);
  });
})();
