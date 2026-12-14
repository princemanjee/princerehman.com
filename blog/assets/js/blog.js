/*
 * Hyperreal blog theme behaviour.
 * 1. Mobile menu toggle.
 * 2. The Prism control panel. The engine (engine.js) already restored the saved
 *    look in <head>. The panel itself needs React, so React and the component
 *    bundle load only when the reader first opens the trigger.
 */
(function () {
  "use strict";

  var nav = document.querySelector(".site-nav");
  var toggle = nav && nav.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  var trigger = document.getElementById("prism-trigger");
  var root = document.getElementById("prism-root");
  if (!trigger || !root) return;

  function load(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error("Could not load " + src)); };
      document.head.appendChild(s);
    });
  }

  var loading = false;
  trigger.addEventListener("click", function () {
    if (loading) return;
    loading = true;
    trigger.setAttribute("aria-busy", "true");
    var d = root.dataset;
    var chain = window.React ? Promise.resolve() : load(d.react);
    chain
      .then(function () { return window.ReactDOM ? null : load(d.reactDom); })
      .then(function () { return load(d.bundle); })
      .then(function () {
        var H = window.Hyperreal3D;
        H.engine.restore();
        // The panel draws its own trigger in the same place; hand over to it.
        trigger.remove();
        var el = window.React.createElement(H.PrismPanel, { defaultOpen: true });
        window.ReactDOM.createRoot(root).render(el);
      })
      .catch(function (err) {
        loading = false;
        trigger.removeAttribute("aria-busy");
        console.error("[blog] Prism panel failed to load", err);
      });
  });
})();
