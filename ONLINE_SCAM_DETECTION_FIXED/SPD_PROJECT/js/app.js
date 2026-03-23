/**
 * app.js
 * Handles:
 *   1. Backend health check  → shows status in navbar
 *   2. Form submit           → POST /api/predict → redirect to output page
 */

(function () {
  "use strict";

  var API = "http://localhost:5000";

  /* ── 1. Backend health check ─────────────────────────────────────────── */
  function checkBackend() {
    var el = document.getElementById("backend-status");
    if (!el) return;

    fetch(API + "/api/health")
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data.status === "ok" && data.model_loaded) {
          el.textContent = "● Backend: Online";
          el.style.color = "#6bffa8";
        } else if (data.status === "ok") {
          el.textContent = "● Backend: Online (model missing)";
          el.style.color = "#f0c36a";
        } else {
          el.textContent = "● Backend: Offline";
          el.style.color = "#ff6b6b";
        }
      })
      .catch(function () {
        el.textContent = "● Backend: Offline — run app.py first";
        el.style.color = "#ff6b6b";
      });
  }

  /* ── 2. Form submit ──────────────────────────────────────────────────── */
  function initForm() {
    var form    = document.getElementById("spamForm");
    var btn     = document.getElementById("checkBtn");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var textEl = document.getElementById("rawdata");
      var algoEl = document.querySelector("input[name='algo']:checked");

      var text = textEl ? textEl.value.trim() : "";
      var algo = algoEl ? algoEl.value        : "Algo-1";

      /* Validation */
      if (!text) {
        alert("Please enter some text to check.");
        return;
      }

      /* Loading state */
      btn.textContent = "Checking...";
      btn.disabled    = true;

      /* POST to Flask */
      fetch(API + "/api/predict", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ text: text, algorithm: algo })
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          btn.textContent = "Check";
          btn.disabled    = false;

          if (data.status === "error") {
            alert("Server error: " + data.error);
            return;
          }

          /* Build output URL with result params */
          var params = new URLSearchParams({
            text:       text,
            algorithm:  algo,
            prediction: data.prediction  || "unknown",
            confidence: data.confidence  != null ? data.confidence : "N/A"
          });

          window.location.href = "./output/output.html?" + params.toString();
        })
        .catch(function (err) {
          btn.textContent = "Check";
          btn.disabled    = false;
          alert(
            "Cannot reach backend.\n\n" +
            "Make sure Flask is running:\n" +
            "  cd backend\n" +
            "  python app.py"
          );
        });
    });
  }

  /* ── Init ────────────────────────────────────────────────────────────── */
  document.addEventListener("DOMContentLoaded", function () {
    checkBackend();
    initForm();
  });

})();
