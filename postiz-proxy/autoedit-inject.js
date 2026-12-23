// Added to Postiz pages by postiz-proxy (nginx sub_filter). Adds:
//  - an "Edit" button on every video tile in the Media page, opening that clip
//    in AutoEdit's editor
//  - an "Editor" link in the sidebar under Media
// Postiz is a React app that re-renders, so a MutationObserver re-applies both.
// If a Postiz update changes its markup, only this file needs adjusting.
(function () {
  "use strict";
  var EDITOR = "https://autoedit.mytonnelz.com/editor";
  var VIDEO = /\/uploads\/.+\.(mp4|mov|m4v|webm)(#.*)?$/i;

  var style = document.createElement("style");
  style.textContent =
    ".ae-edit{position:absolute;top:8px;left:8px;z-index:150;display:inline-flex;align-items:center;gap:4px;" +
    "padding:5px 10px;border-radius:999px;background:#FFE14D;color:#111!important;font:700 12px/1 system-ui,sans-serif;" +
    "text-decoration:none!important;box-shadow:0 2px 8px rgba(0,0,0,.4);opacity:.92}" +
    ".ae-edit:hover{opacity:1;transform:scale(1.05)}" +
    ".ae-nav svg{width:20px;height:20px}";
  document.head.appendChild(style);

  var scissors =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/>' +
    '<line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>';

  function addEditButtons() {
    if (location.pathname.indexOf("/media") !== 0) return;
    var videos = document.querySelectorAll("video");
    for (var i = 0; i < videos.length; i++) {
      var v = videos[i];
      var src = v.getAttribute("src") || "";
      if (!VIDEO.test(src)) continue;
      var box = v.parentElement;
      if (!box || box.querySelector(".ae-edit")) continue;
      var url = src.split("#")[0];
      var a = document.createElement("a");
      a.className = "ae-edit";
      a.href = EDITOR + "#new=" + encodeURIComponent(url);
      a.target = "_blank";
      a.rel = "noopener";
      a.title = "Edit this video in AutoEdit";
      a.innerHTML = scissors.replace("<svg ", '<svg width="13" height="13" ') + "Edit";
      // don't let Postiz treat the click as selecting / opening the tile
      a.addEventListener("click", function (e) { e.stopPropagation(); }, true);
      a.addEventListener("mousedown", function (e) { e.stopPropagation(); }, true);
      if (getComputedStyle(box).position === "static") box.style.position = "relative";
      box.appendChild(a);
    }
  }

  function addNavLink() {
    if (document.querySelector(".ae-nav")) return;
    var media = document.querySelector('a[href="/media"]');
    if (!media) return;
    var link = media.cloneNode(true); // plain DOM copy: no React handlers come along
    link.classList.add("ae-nav");
    link.setAttribute("href", EDITOR);
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener");
    // the copy may carry Media's "active" look; use the look of an inactive item
    var other = document.querySelector('a[href="/analytics"], a[href="/launches"], a[href="/agents"]');
    if (other) link.className = other.className + " ae-nav";
    var svg = link.querySelector("svg");
    if (svg) svg.outerHTML = scissors;
    var walker = document.createTreeWalker(link, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue.trim()) { node.nodeValue = "Editor"; break; }
    }
    media.parentNode.insertBefore(link, media.nextSibling);
  }

  var queued = false;
  function apply() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      try { addEditButtons(); addNavLink(); } catch (e) { /* never break Postiz */ }
    });
  }
  new MutationObserver(apply).observe(document.documentElement, { childList: true, subtree: true });
  apply();
})();
