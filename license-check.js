/* Nuaim license check — client sites include this file and set
   window.NUIM_LICENSE_ID = "<site-id from the master panel>" before it.
   Reads licenses/<site-id> from the nuim-shop Firestore project.
   - enabled == false  -> site closed notice
   - today > activeUntil -> expiry notice
   - 7 days or less left -> warning banner (message reaches the client in time)
   If no license doc exists, the site works normally. */
(function () {
  var SITE_ID = window.NUIM_LICENSE_ID;
  if (!SITE_ID) return;

  function loadScript(src, cb) {
    var s = document.createElement("script");
    s.src = src;
    s.onload = cb;
    document.head.appendChild(s);
  }

  function banner(text, bg) {
    var d = document.createElement("div");
    d.textContent = text;
    d.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:9998;background:" + bg +
      ";color:#fff;text-align:center;padding:10px 12px;font-size:14px;font-family:sans-serif;";
    document.body.appendChild(d);
  }

  function closeSite(expired) {
    var d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:9999;background:#f6f4ef;display:flex;" +
      "align-items:center;justify-content:center;padding:20px;font-family:sans-serif;";
    d.innerHTML =
      '<div style="max-width:420px;background:#fff;border:1px solid #e3ddcf;border-radius:12px;' +
      'padding:28px 22px;text-align:center;color:#22301f">' +
      '<div style="font-size:20px;font-weight:700;margin-bottom:10px">' +
      (expired ? "এই ওয়েবসাইটের মেয়াদ শেষ হয়েছে" : "এই ওয়েবসাইটটি আপাতত বন্ধ আছে") +
      "</div>" +
      '<div style="font-size:15px;line-height:1.6;color:#5c6b57">' +
      (expired
        ? "সেবা আবার চালু করতে অনুগ্রহ করে সেবাদাতার সঙ্গে যোগাযোগ করুন।"
        : "সাময়িকভাবে ওয়েবসাইটটি বন্ধ রাখা হয়েছে। বিস্তারিত জানতে সেবাদাতার সঙ্গে যোগাযোগ করুন।") +
      "</div>" +
      '<div style="margin-top:18px;display:flex;flex-direction:column;gap:10px">' +
      '<a href="https://wa.me/8801609114365" target="_blank" rel="noopener" ' +
      'style="display:block;background:#1faa55;color:#fff;text-decoration:none;font-weight:700;' +
      'font-size:16px;padding:12px;border-radius:10px">WhatsApp: 01609-114365</a>' +
      '<a href="https://baijidsarker420-bit.github.io/zorvexa-bd/" target="_blank" rel="noopener" ' +
      'style="display:block;background:#fff;color:#0b3d2a;text-decoration:none;font-weight:700;' +
      'font-size:15px;padding:11px;border:1.5px solid #0b3d2a;border-radius:10px">Zorvexa BD ওয়েবসাইট</a>' +
      "</div></div>";
    document.body.appendChild(d);
    document.body.style.overflow = "hidden";
  }

  function run() {
    var db = firebase.firestore();
    db.collection("licenses").doc(SITE_ID).get().then(function (doc) {
      if (!doc.exists) return;
      var d = doc.data();
      var today = new Date();
      var t = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
      if (d.enabled === false) { closeSite(false); return; }
      if (d.activeUntil && t > d.activeUntil) { closeSite(true); return; }
      if (d.activeUntil) {
        var left = Math.round((new Date(d.activeUntil + "T00:00:00") - new Date(t + "T00:00:00")) / 86400000);
        if (left <= 7) {
          var bn = String(left).replace(/[0-9]/g, function (c) { return "০১২৩৪৫৬৭৮৯"[+c]; });
          banner("সতর্কতা: এই ওয়েবসাইটের মেয়াদ শেষ হতে আর মাত্র " + bn + " দিন বাকি — পুনরায় চালু করতে WhatsApp করুন: 01609-114365", "#b3543f");
        }
      }
    }).catch(function () {});
  }

  function boot() {
    if (window.firebase && firebase.apps && firebase.apps.length) { run(); return; }
    loadScript("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js", function () {
      loadScript("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js", function () {
        if (!firebase.apps.length) {
          firebase.initializeApp({
            apiKey: "AIzaSyCj4uxThY_AOL4DMNQgB5PW1fCp7Er-UYg",
            authDomain: "nuim-shop.firebaseapp.com",
            projectId: "nuim-shop"
          });
        }
        run();
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
