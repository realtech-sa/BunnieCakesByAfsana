(function () {
  "use strict";
  var S = window.SHOP, M = window.MENU;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var num = function (n) { return S.currency + Number(n).toLocaleString("en-US"); };
  var money = function (p) { return Array.isArray(p) ? (p[0] === p[1] ? num(p[0]) : num(p[0]) + "–" + Number(p[1]).toLocaleString("en-US")) : num(p); };
  /* on-page version: keeps a hair of space between the taka sign and the digits */
  var moneyHtml = function (p) { return tk(money(p)); };
  var tk = function (t) { return esc(t).split(S.currency).join('<span class="tk">' + esc(S.currency) + "</span>"); };
  var itemById = {};
  M.items.forEach(function (i) { itemById[i.id] = i; });
  var brk = function (s) { return esc(s).replace(/\//g, "/<wbr>"); };
  var ONE = "1 pound";

  /* ---------- WhatsApp ---------- */
  var waUrl = function (text) { return "https://wa.me/" + S.whatsapp.replace(/\D/g, "") + (text ? "?text=" + encodeURIComponent(text) : ""); };
  $$("[data-wa]").forEach(function (a) { a.href = waUrl("Hello " + S.name + "! I would like to order a cake. 🍓"); a.target = "_blank"; a.rel = "noopener"; });

  /* ---------- Dates ---------- */
  var iso = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  var minDate = function () { var d = new Date(); d.setDate(d.getDate() + (Number(S.noticeDays) || 0)); return iso(d); };
  var niceDate = function (v) { var p = v.split("-"); return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" }); };
  var setMinDates = function () { $$("[data-date]").forEach(function (i) { i.min = minDate(); }); };
  setMinDates();

  /* ---------- Menu ---------- */
  var weightOptions = function () {
    var out = '<option value="' + ONE + '">1 pound</option>';
    for (var w = 2; w <= S.maxWeight; w++) out += '<option value="' + w + ' pounds">' + w + " pounds</option>";
    return out;
  };
  var fruit = function (n) { return "assets/fruit/" + n + ".webp"; };
  var priceFor = function (i, weight) { return i.weights && weight !== ONE ? null : i.price; };

  var priceHtml = function (p) { return p === null ? "To be confirmed" : moneyHtml(p); };
  var row = function (i) {
    var id = "c-" + i.id, controls = "";
    if (i.weights) controls += '<label class="mini">Weight<select data-weight>' + weightOptions() + "</select></label>";
    if (i.options) controls += '<label class="mini">' + esc(i.options.label) + "<select data-option>" + i.options.values.map(function (v) { return "<option>" + esc(v) + "</option>"; }).join("") + "</select></label>";
    return '<article class="row" data-id="' + i.id + '"><h4><button type="button" class="row-head" aria-expanded="false" aria-controls="' + id + '">' +
      '<span class="ing"><img src="' + fruit(i.icon) + '" alt="" loading="lazy"></span>' +
      '<span class="row-name">' + brk(i.name) + (i.desc ? "<small>(" + esc(i.desc) + ")</small>" : "") + '</span><span class="dots" aria-hidden="true"></span>' +
      '<span class="price" data-price>' + priceHtml(i.price) + '</span><span class="plus" aria-hidden="true"></span></button></h4>' +
      '<div class="row-more" id="' + id + '" hidden><div class="opts">' + controls + '</div><div class="buy"><div class="qty" role="group" aria-label="Quantity"><button type="button" data-step="-1" aria-label="One fewer">−</button><output data-qty>1</output><button type="button" data-step="1" aria-label="One more">+</button></div>' +
      '<button class="btn btn-primary btn-add" type="button" data-add>Add to Order</button></div></div></article>';
  };
  var rows = function (list) { return '<div class="rows">' + list.map(row).join("") + "</div>"; };
  var cherry = '<img class="tiny" src="' + fruit("strawberry") + '" alt="" loading="lazy">';
  $("#sheet").innerHTML = M.sections.map(function (s) {
    var list = M.items.filter(function (i) { return i.section === s.id; }), half = Math.ceil(list.length / 2);
    return '<section class="part"><div class="part-head">' + (s.lead ? '<p class="lead">' + esc(s.lead) + "</p>" : "") + "<h3>" + cherry + esc(s.title) + cherry + "</h3><p>" + esc(s.note) + "</p></div>" +
      (list.length > 3 ? '<div class="two">' + rows(list.slice(0, half)) + rows(list.slice(half)) + "</div>" : rows(list)) + "</section>";
  }).join("") + '<div class="sheet-notes">' + M.notes.map(function (n, k) { return k ? "<p>" + esc(n) + "</p>" : "<h3>" + esc(n) + "</h3>"; }).join("") + "</div>";

  var sheet = $("#sheet");
  sheet.addEventListener("change", function (e) {
    if (!e.target.matches("[data-weight]")) return;
    var c = e.target.closest(".row"), p = priceFor(itemById[c.dataset.id], e.target.value), out = $("[data-price]", c);
    out.innerHTML = priceHtml(p); out.classList.toggle("tbc", p === null);
  });
  sheet.addEventListener("click", function (e) {
    var c = e.target.closest(".row"); if (!c) return;
    var head = e.target.closest(".row-head"), q = $("[data-qty]", c), step = e.target.closest("[data-step]");
    if (head) {
      var open = head.getAttribute("aria-expanded") !== "true";
      $$(".row-head", sheet).forEach(function (b) { var on = b === head && open; b.setAttribute("aria-expanded", on); $("#" + b.getAttribute("aria-controls")).hidden = !on; });
      var top = head.getBoundingClientRect().top, min = $(".site-header").offsetHeight + 10;
      if (open && top < min) window.scrollBy({ top: top - min });
      return;
    }
    if (step) { q.textContent = Math.min(50, Math.max(1, +q.textContent + +step.dataset.step)); return; }
    if (e.target.closest("[data-add]")) {
      var i = itemById[c.dataset.id];
      fly(c);
      addToCart(i, i.weights ? $("[data-weight]", c).value : "", i.options ? $("[data-option]", c).value : "", +q.textContent);
      q.textContent = 1;
    }
  });

  /* the ingredient drifts into the cart */
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function fly(c) {
    var img = $(".ing img", c), to = $$("[data-open-cart]").filter(function (b) { return b.getClientRects().length; })[0];
    if (calm || !img || !to || !img.animate) return;
    var a = img.getBoundingClientRect(), z = to.getBoundingClientRect(), n = img.cloneNode();
    n.className = "flyer"; n.style.cssText = "left:" + a.left + "px;top:" + a.top + "px;width:" + a.width + "px";
    document.body.appendChild(n);
    var dx = z.left + z.width / 2 - a.left - a.width / 2, dy = z.top + z.height / 2 - a.top - a.height / 2;
    n.animate([{ transform: "none", opacity: 1 }, { transform: "translate(" + dx * 0.5 + "px," + (dy * 0.5 - 70) + "px) rotate(40deg)", opacity: 1, offset: 0.55 }, { transform: "translate(" + dx + "px," + dy + "px) scale(.3) rotate(100deg)", opacity: 0.3 }], { duration: 800, easing: "cubic-bezier(.4,.1,.3,1)" }).onfinish = function () { n.remove(); };
  }

  /* ---------- Occasions and signature ---------- */
  $("#signature").innerHTML = M.signature.map(function (g, n) {
    var b = "assets/img/card-" + g[0];
    return '<figure class="sig sig-' + (n + 1) + '"><div class="sig-pic"><img src="' + b + '-800.webp" srcset="' + b + '-400.webp 400w, ' + b + '-800.webp 800w" sizes="(min-width:1000px) 34vw, 78vw" width="800" height="1000" alt="' + esc(g[2]) + '" loading="lazy"></div><figcaption>' + esc(g[1]) + "</figcaption></figure>";
  }).join("");
  $("#occasions").innerHTML = M.occasions.map(function (o) {
    var b = "assets/img/" + o[2];
    return '<button type="button" class="occ-card" data-occ="' + esc(o[1]) + '"><span class="occ-pic"><img src="' + b + '-400.webp" srcset="' + b + '-400.webp 400w, ' + b + '-800.webp 800w" sizes="(min-width:900px) 23vw, 44vw" width="600" height="800" style="object-position:' + o[3] + '" alt="' + esc(o[4]) + '" loading="lazy"></span><strong>' + esc(o[0]) + "</strong><span class=\"occ-go\">Plan this cake</span></button>";
  }).join("");
  $("#occasions").addEventListener("click", function (e) {
    var b = e.target.closest("[data-occ]"); if (!b) return;
    var f = $("#custom-form"); f.elements.occasion.value = b.dataset.occ;
    f.scrollIntoView({ block: "start" }); f.elements.name.focus({ preventScroll: true });
  });

  /* ---------- Cart ---------- */
  var KEY = "bunnie-cakes-order-v1", cart = [], details = {};
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    cart = (Array.isArray(saved.cart) ? saved.cart : []).filter(function (l) { return l && itemById[l.id] && l.qty > 0; });
    details = saved.details || {};
  } catch (e) { cart = []; details = {}; }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify({ cart: cart, details: details })); } catch (e) { /* private mode: the cart still works until the page closes */ } };

  var linePrice = function (l) { var p = priceFor(itemById[l.id], l.weight); return p === null ? null : Array.isArray(p) ? [p[0] * l.qty, p[1] * l.qty] : p * l.qty; };
  var totals = function () {
    var lo = 0, hi = 0, tbc = 0, qty = 0;
    cart.forEach(function (l) {
      qty += l.qty; var p = linePrice(l);
      if (p === null) tbc++; else if (Array.isArray(p)) { lo += p[0]; hi += p[1]; } else { lo += p; hi += p; }
    });
    var known = cart.length > tbc;
    var text = known ? money([lo, hi]) + (tbc ? " + items to be confirmed" : "") : "To be confirmed";
    return { qty: qty, tbc: tbc, text: text, short: known ? money([lo, hi]) + (tbc ? "+" : "") : "To confirm" };
  };

  function addToCart(i, weight, option, qty) {
    var same = cart.filter(function (l) { return l.id === i.id && l.weight === weight && l.option === option && !l.message; })[0];
    if (same) same.qty = Math.min(50, same.qty + qty);
    else cart.push({ id: i.id, weight: weight, option: option, qty: qty, message: "" });
    save(); renderCart();
    toast(i.name + " added to your order");
  }

  var sizeText = function (l) { var i = itemById[l.id]; return i.weights ? l.weight : i.sizeLabel || ""; };
  var bits = function (l) { var i = itemById[l.id]; return [sizeText(l), i.variant, l.option && i.options ? (i.options.label === "Flavour" ? l.option : l.option + " " + i.options.label.toLowerCase()) : ""].filter(Boolean); };

  function renderCart() {
    var t = totals();
    $$("[data-cart-count]").forEach(function (n) { n.textContent = t.qty; n.hidden = !t.qty; });
    $$(".icon-btn[data-open-cart]").forEach(function (b) { b.setAttribute("aria-label", "Open your order, " + t.qty + (t.qty === 1 ? " cake" : " cakes")); });
    $("[data-cart-bar]").innerHTML = t.qty ? tk(t.short) : "Cart";
    $("#cart-lines").innerHTML = cart.length ? cart.map(function (l, n) {
      var i = itemById[l.id], p = linePrice(l);
      var thumb = '<div class="thumb"><img src="' + fruit(i.icon) + '" alt=""></div>';
      return '<div class="line" data-n="' + n + '">' + thumb + '<div class="line-main"><div class="line-top"><h3>' + brk(i.name) + '</h3><strong>' + (p === null ? "To be confirmed" : moneyHtml(p)) + "</strong></div>" +
        '<p class="desc">' + esc(bits(l).join(", ")) + "</p>" +
        '<label class="mini">Message on cake<input data-msg maxlength="80" value="' + esc(l.message) + '" placeholder="Optional"></label>' +
        '<div class="line-ctl"><div class="qty" role="group" aria-label="Quantity of ' + esc(i.name) + '"><button type="button" data-line="-1" aria-label="One fewer">−</button><output>' + l.qty + '</output><button type="button" data-line="1" aria-label="One more">+</button></div><button type="button" class="link-btn" data-remove aria-label="Remove ' + esc(i.name) + '">Remove</button></div></div></div>';
    }).join("") + '<button type="button" class="link-btn clear" id="clear">Clear order</button>'
      : '<div class="empty"><img src="assets/fruit/blueberries.webp" width="460" height="270" alt=""><h3>Nothing here yet</h3><p>Pick a cake from the menu and it will wait for you here.</p><a class="btn btn-primary" href="#menu" data-close>Explore the Menu</a></div>';
    renderFoot();
  }

  var view = "cart";
  function setView(v) {
    view = v;
    $$("[data-view]").forEach(function (n) { n.hidden = n.dataset.view !== v; });
    $("#cart-back").hidden = v === "cart";
    $("#cart-title").textContent = v === "cart" ? "Your order" : v === "details" ? "Your details" : "Almost done";
    renderFoot();
    $$(".drawer-body").forEach(function (n) { n.scrollTop = 0; });
  }
  function renderFoot() {
    var f = $("#cart-foot"), t = totals(), d = S.deliveryFee;
    f.hidden = !cart.length || view === "done";
    if (f.hidden) return;
    var rows = '<div class="sum"><span>Subtotal</span><strong>' + tk(t.text) + '</strong></div>';
    var method = $("#checkout").elements.method.value;
    if (view === "cart" || method === "Delivery") rows += '<div class="sum small"><span>Delivery fee</span><span>To be confirmed (' + moneyHtml([d.min, d.max]) + " " + esc(d.note) + ")</span></div>";
    f.innerHTML = rows + (view === "cart"
      ? '<button class="btn btn-primary btn-full" type="button" id="to-details">Continue to details</button>'
      : '<button class="btn btn-wa btn-full" type="submit" form="checkout"><svg class="wa" aria-hidden="true"><use href="#i-wa"/></svg>Send Order on WhatsApp</button><p class="note">WhatsApp will open with your order. You’ll need to press Send there.</p>');
  }

  var drawer = $("#cart");
  function openCart() { setMinDates(); setView("cart"); if (!drawer.open) { drawer.showModal(); document.documentElement.classList.add("locked"); } }
  $$("[data-open-cart]").forEach(function (b) { b.addEventListener("click", openCart); });
  $("#cart-back").addEventListener("click", function () { setView(view === "done" ? "details" : "cart"); });
  drawer.addEventListener("click", function (e) {
    var t = e.target;
    if (t === drawer || t.closest("[data-close]")) { drawer.close(); return; }
    if (t.closest("#to-details")) { setView("details"); $("#cart-title").focus(); return; }
    if (t.closest("#clear") || t.closest("#done-clear")) { cart = []; save(); setView("cart"); renderCart(); $("#cart-title").focus(); return; }
    var row = t.closest(".line"); if (!row) return;
    var n = +row.dataset.n, step = t.closest("[data-line]"), rm = t.closest("[data-remove]");
    if (!step && !rm) return;
    if (rm) cart.splice(n, 1);
    else { cart[n].qty = Math.min(50, cart[n].qty + +step.dataset.line); if (cart[n].qty < 1) cart.splice(n, 1); }
    save(); renderCart();
    var back = step && $('.line[data-n="' + n + '"] [data-line="' + step.dataset.line + '"]');
    (back || $("#cart-title")).focus();
  });
  $("#cart-lines").addEventListener("input", function (e) {
    if (!e.target.matches("[data-msg]")) return;
    cart[+e.target.closest(".line").dataset.n].message = e.target.value; save();
  });
  $$("dialog").forEach(function (d) { d.addEventListener("close", function () { if (!$("dialog[open]")) document.documentElement.classList.remove("locked"); }); });

  /* ---------- Forms ---------- */
  var ck = $("#checkout");
  $("#time").innerHTML = '<option value="">No preference</option>' + S.timeSlots.map(function (t) { return "<option>" + esc(t) + "</option>"; }).join("");
  ["name", "phone", "address", "time", "notes", "method", "date"].forEach(function (k) {
    if (!details[k]) return;
    if (k === "date" && details[k] < minDate()) return;
    ck.elements[k].value = details[k];
  });
  function syncMethod() {
    var del = ck.elements.method.value === "Delivery";
    $("#addr").hidden = !del; ck.elements.address.required = del;
    renderFoot();
  }
  function readDetails() { var d = {}; ["name", "phone", "method", "address", "date", "time", "notes"].forEach(function (k) { d[k] = (ck.elements[k].value || "").trim(); }); return d; }
  ck.addEventListener("input", function (e) { if (e.target.name === "method") syncMethod(); details = readDetails(); save(); });

  function setErr(el, msg) {
    var box = el.closest(".f"), p = $(".err", box);
    if (!msg) { if (p) p.remove(); el.removeAttribute("aria-invalid"); el.removeAttribute("aria-describedby"); box.classList.remove("bad"); return; }
    if (!p) { p = document.createElement("span"); p.className = "err"; p.id = "err-" + Math.random().toString(36).slice(2); box.appendChild(p); }
    p.textContent = msg; el.setAttribute("aria-invalid", "true"); el.setAttribute("aria-describedby", p.id); box.classList.add("bad");
  }
  function validate(form) {
    var first = null;
    $$("[data-err]", form).forEach(function (el) {
      var v = (el.type === "radio" ? form.elements[el.name].value : el.value).trim(), msg = "";
      if (el.required && !v) msg = el.dataset.err;
      else if (el.type === "tel" && v && (v.match(/\p{Nd}/gu) || []).length < 8) msg = "Please check your phone number.";
      else if (el.hasAttribute("data-date") && v && v < minDate()) msg = Number(S.noticeDays) ? "Please choose " + niceDate(minDate()) + " or later." : "That date has passed. Please choose another.";
      setErr(el, msg); if (msg && !first) first = el;
    });
    if (first) first.focus();
    return !first;
  }
  $$("form").forEach(function (f) {
    f.addEventListener("input", function (e) { var el = e.target.type === "radio" ? $('[name="' + e.target.name + '"][data-err]', f) : e.target; if (el && $(".err", el.closest(".f"))) setErr(el, ""); });
  });

  function orderMessage(d) {
    var t = totals(), L = ["🍓 *New Cake Order – " + S.name + "*", "", "*Customer:* " + d.name, "*Phone:* " + d.phone, "", "*Order:*"];
    cart.forEach(function (l, n) {
      var p = linePrice(l), b = bits(l);
      L.push((n + 1) + ". " + itemById[l.id].name + (b.length ? " (" + b.join(", ") + ")" : "") + " × " + l.qty + " = " + (p === null ? "To be confirmed" : money(p)));
      if (l.message.trim()) L.push('   Cake message: "' + l.message.trim() + '"');
    });
    L.push("", "*Subtotal:* " + t.text);
    if (d.method === "Delivery") L.push("*Delivery fee:* To be confirmed");
    L.push("", "*Method:* " + d.method);
    if (d.method === "Delivery") L.push("*Address:* " + d.address);
    L.push("*Date needed:* " + niceDate(d.date) + (d.time ? ", " + d.time : ""));
    if (d.notes) L.push("*Notes:* " + d.notes);
    L.push("", "Please confirm availability and total. 🫐");
    return L.join("\n");
  }
  ck.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!cart.length) { setView("cart"); return; }
    if (!validate(ck)) return;
    var d = details = readDetails(); save();
    var url = waUrl(orderMessage(d));
    $("#again").href = url;
    window.open(url, "_blank", "noopener");
    setView("done"); $("#cart-title").focus();
  });

  var cf = $("#custom-form");
  $("#custom-size").innerHTML = '<option value="">Not sure yet</option><option>½ pound</option>' + Array.apply(null, { length: S.maxWeight }).map(function (_, n) { return "<option>" + (n + 1) + (n ? " pounds" : " pound") + "</option>"; }).join("");
  $("#custom-flavour").innerHTML = '<option value="">Not sure yet</option>' + M.items.filter(function (i) { return i.id !== "mini"; }).reduce(function (a, i) {
    return a.concat(i.options && i.options.label === "Flavour" ? i.options.values : [i.name + (i.variant ? " (" + i.variant + ")" : "")]);
  }, []).map(function (v) { return "<option>" + esc(v) + "</option>"; }).join("");
  cf.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate(cf)) return;
    var g = function (k) { return cf.elements[k].value.trim(); };
    var L = ["🍓 *Custom Cake Request – " + S.name + "*", "", "*Customer:* " + g("name"), "*Occasion:* " + g("occasion")];
    if (g("size")) L.push("*Size:* " + g("size"));
    if (g("flavour")) L.push("*Flavour:* " + g("flavour"));
    if (g("message")) L.push('*Cake message:* "' + g("message") + '"');
    L.push("*Date needed:* " + niceDate(g("date")));
    if (g("notes")) L.push("*Notes:* " + g("notes"));
    L.push("", "I understand the price will be confirmed. 🫐");
    var url = waUrl(L.join("\n"));
    window.open(url, "_blank", "noopener");
    $(".form-status", cf).innerHTML = 'WhatsApp is opening. Press Send there, and attach any reference photos in the chat. <a href="' + esc(url) + '" target="_blank" rel="noopener">Open WhatsApp again</a>';
  });

  /* ---------- Gallery and lightbox ---------- */
  var gal = $("#masonry"), showAll = false, cols = 0;
  function layoutGallery() {
    var want = window.innerWidth < 600 ? 2 : 3;
    if (want === cols) return;
    cols = want;
    var h = [], html = [], k;
    for (k = 0; k < cols; k++) { h.push(0); html.push(""); }
    M.gallery.forEach(function (g, n) {
      if (!showAll && n >= (cols === 2 ? 8 : 9)) return;
      var c = h.indexOf(Math.min.apply(null, h)), b = "assets/img/" + g[0];
      h[c] += g[2] / g[1] + 0.04;
      html[c] += '<button type="button" class="g-item" data-g="' + n + '"><img src="' + b + '-400.webp" srcset="' + b + '-400.webp 400w, ' + b + '-800.webp 800w" sizes="(min-width:600px) 31vw, 46vw" width="' + g[1] + '" height="' + g[2] + '" alt="' + esc(g[3]) + '" loading="lazy"></button>';
    });
    gal.innerHTML = html.map(function (x) { return '<div class="g-col">' + x + "</div>"; }).join("");
  }
  layoutGallery();
  window.addEventListener("resize", layoutGallery);
  $("#more-gallery").addEventListener("click", function () {
    showAll = true; cols = 0; layoutGallery(); this.parentNode.hidden = true;
    $('[data-g="9"]').focus({ preventScroll: true });
  });
  var lb = $("#lightbox"), cur = 0;
  function show(n) {
    cur = (n + M.gallery.length) % M.gallery.length;
    var g = M.gallery[cur], img = $("#lb-img");
    img.src = "assets/img/" + g[0] + (g[1] >= 1200 ? "-1200" : "-800") + ".webp"; img.width = g[1]; img.height = g[2]; img.alt = g[3];
    $("#lb-cap").textContent = g[3] + " (" + (cur + 1) + " of " + M.gallery.length + ")";
  }
  $("#masonry").addEventListener("click", function (e) {
    var b = e.target.closest("[data-g]"); if (!b) return;
    show(+b.dataset.g); lb.showModal(); document.documentElement.classList.add("locked");
  });
  $(".lb-p").addEventListener("click", function () { show(cur - 1); });
  $(".lb-n").addEventListener("click", function () { show(cur + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.tagName === "FIGURE" || e.target.closest("[data-close]")) lb.close(); });
  lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });
  var x0 = null;
  lb.addEventListener("touchstart", function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  lb.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 45) show(cur + (dx < 0 ? 1 : -1)); });

  /* ---------- Text from config ---------- */
  $$("[data-shop-name]").forEach(function (n) { n.textContent = S.name; });
  $("#year").textContent = new Date().getFullYear();
  $("[data-area]").textContent = S.deliveryArea;
  $("[data-fee]").innerHTML = "delivery " + moneyHtml([S.deliveryFee.min, S.deliveryFee.max]) + " by area";
  $("[data-review-value]").textContent = S.reviewSummary.value;
  $("[data-review-text]").textContent = S.reviewSummary.text + " (" + S.reviewSummary.detail + ")";
  $("#reviews").innerHTML = S.reviews.map(function (r) { return "<figure><blockquote>“" + esc(r.text) + "”</blockquote><figcaption>" + esc(r.name) + "<span>Facebook review, " + esc(r.date) + "</span></figcaption></figure>"; }).join("");
  $("#faq-list").innerHTML = S.faq.map(function (f) { return "<details><summary>" + esc(f.q) + "<i aria-hidden=\"true\"></i></summary><p>" + esc(f.a) + "</p></details>"; }).join("");
  var li = function (h) { return "<li>" + h + "</li>"; };
  $("#f-contact").innerHTML = li('<a href="' + waUrl() + '" target="_blank" rel="noopener">WhatsApp ' + esc(S.phoneDisplay) + "</a>") + li('<a href="tel:+' + S.whatsapp + '">Call us</a>') + (S.email ? li('<a class="mail" href="mailto:' + esc(S.email) + '">' + esc(S.email).replace("@", "<wbr>@") + "</a>") : "");
  $("#f-area").innerHTML = li(esc(S.address.street)) + li(esc(S.address.city + " " + S.address.postcode + ", " + S.address.country)) + li("Delivery " + esc(S.deliveryArea.toLowerCase()).replace("dhaka", "Dhaka")) + (S.hours ? li(esc(S.hours)) : "") + (S.payment ? li(esc(S.payment)) : "");
  $("#f-social").innerHTML = (S.facebook ? li('<a href="' + esc(S.facebook) + '" target="_blank" rel="noopener">Facebook</a>') : "") + (S.instagram ? li('<a href="' + esc(S.instagram) + '" target="_blank" rel="noopener">Instagram</a>') : "");

  /* ---------- Search engine data (confirmed facts only) ---------- */
  var ld = { "@context": "https://schema.org", "@type": "Bakery", name: S.name, slogan: S.tagline, telephone: "+" + S.whatsapp, email: S.email, areaServed: "Dhaka", currenciesAccepted: "BDT",
    address: { "@type": "PostalAddress", streetAddress: S.address.street, addressLocality: S.address.city, postalCode: S.address.postcode, addressCountry: S.address.countryCode }, sameAs: [S.facebook, S.instagram].filter(Boolean) };
  if (S.siteUrl) { ld.url = S.siteUrl; ld.image = S.siteUrl.replace(/\/?$/, "/") + "assets/og-image.jpg"; }
  var sc = document.createElement("script"); sc.type = "application/ld+json"; sc.textContent = JSON.stringify(ld); document.head.appendChild(sc);

  /* ---------- Toast, nav, reveal ---------- */
  var tt;
  function toast(msg) {
    var t = $("#toast"); t.innerHTML = '<img src="assets/fruit/strawberry.webp" width="22" height="30" alt=""><span>' + esc(msg) + '</span><button type="button">View order</button>';
    t.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("on"); }, 3600);
  }
  $("#toast").addEventListener("click", function (e) { if (e.target.closest("button")) { this.classList.remove("on"); openCart(); } });

  var burger = $(".burger"), nav = $("#nav");
  var setNav = function (o) { nav.classList.toggle("open", o); burger.setAttribute("aria-expanded", o); burger.setAttribute("aria-label", o ? "Close navigation" : "Open navigation"); };
  burger.addEventListener("click", function () { setNav(burger.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setNav(false); });
  document.addEventListener("click", function (e) { if (nav.classList.contains("open") && !e.target.closest(".site-header")) setNav(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setNav(false); burger.focus(); } });
  var head = $(".site-header"), onScroll = function () { head.classList.toggle("stuck", window.scrollY > 12); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  if ("IntersectionObserver" in window && !calm) {
    var els = $$(".sec-head, .sheet, .sig, .occ-card, .custom-side, .panel, .about-photo, .about-copy, .reviews figure, .steps li, .faq-list");
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { el.classList.add("fade"); io.observe(el); });
  }

  syncMethod();
  renderCart();
})();
