/* Runs first, in <head>: marks JS as available and applies the saved or system theme before paint. */
(function () {
  var d = document.documentElement;
  d.classList.add("js");
  var t = null;
  try { t = localStorage.getItem("tpl-theme"); } catch (e) {}
  if (t !== "light" && t !== "dark") t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  d.setAttribute("data-theme", t);
})();
