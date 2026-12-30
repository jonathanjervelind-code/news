function $(id){ return document.getElementById(id) }
function escH(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] }) }
function lget(k){ try { var x = localStorage.getItem("news:" + k); return x ? JSON.parse(x) : null } catch (e) { return null } }
function lset(k, v){ try { localStorage.setItem("news:" + k, JSON.stringify(v)) } catch (e) {} }

// En liten färgprick per ämne, samma prickar som förut
var TDOT = { "Sverige": "#4f7fb0", "Världen": "#3d6fa8", "USA": "#7a5c9e", "Politik": "#7a5c9e", "Ekonomi": "#2f8a68", "Vetenskap": "#2a8f9d", "Teknik": "#2a8f9d", "Klimat": "#4f9a4a", "Hälsa": "#2a8f9d",
  "Kultur": "#c2753b", "Böcker": "#c2753b", "Film": "#c2753b", "Musik": "#c2753b", "Design": "#c2753b", "Historia": "#a08348", "Samhälle": "#a08348", "Analys": "#a08348", "Fotboll": "#3a8f4a", "Sport": "#3a8f4a" }

// ----- Data -----
// Dagens upplaga skrivs varje morgon till data/edition.json. Saknas den visas de senaste rubrikerna i stället.
var ED = null, READ = {}, ANS = {}
function get(u){ return fetch(u + "?t=" + Date.now(), { cache: "no-store" }).then(function(r){ if (!r.ok) throw 0; return r.json() }) }
function load(){
  return get("data/edition.json").then(function(e){
    if (!e || !e.items || !e.items.length) throw 0
    return e
  }).catch(function(){
    return get("data/sources.json").then(fromSources)
  }).catch(function(){ return null })
}
// Reserv: de senaste rubrikerna från NYT och DN som enkla kort
function fromSources(s){
  var a = (s.items || []).filter(function(x){ return x.feed === "nyt" || x.feed === "dn" })
  a.sort(function(x, y){ return (y.t || 0) - (x.t || 0) })
  return { date: "live:" + (s.fetched || ""), live: true, items: a.slice(0, 12).map(function(x){
    return { theme: x.theme || "Nyheter", title: x.title, what: x.desc, img: x.img, sources: [{ name: x.source, url: x.link }] }
  }) }
}

// ----- Listan -----
function dotH(a){ return '<div class="nsrc"><i class="td" style="background:' + (TDOT[a.theme] || "var(--sub)") + '"></i>' + escH(a.theme || "Nyheter") + '</div>' }
function bg(u){ return 'background-image:url(&quot;' + escH(u) + '&quot;)' }
function itemH(a, i){
  var seen = {}, meta = (a.sources || []).filter(function(s){ if (seen[s.name]) return false; return (seen[s.name] = 1) }).map(function(s){ return escH(s.name) }).join(" · ")
  var body = i === 0
    ? (a.img ? '<div class="nimg" style="' + bg(a.img) + '"></div>' : "") + dotH(a) + '<h2 class="nh">' + escH(a.title) + '</h2>'
    : dotH(a) + '<div class="row"><h2 class="nh">' + escH(a.title) + '</h2>' + (a.img ? '<div class="th" style="' + bg(a.img) + '"></div>' : "") + '</div>'
  return '<button class="it' + (i === 0 ? " hero" : "") + (READ[i] ? " read" : "") + '" data-item="' + i + '">' + body +
    (a.what ? '<p class="tx">' + escH(a.what) + '</p>' : "") + (meta ? '<div class="meta">' + meta + '</div>' : "") + '</button>'
}
// ----- Hela nyheten -----
function newsCard(a){
  var tl = (a.timeline || []).slice().reverse().map(function(r){ return '<div class="r"><span class="d">' + escH(r.d) + '</span><span class="t">' + escH(r.t) + '</span></div>' }).join("")
  var src = (a.sources || []).map(function(s){ return '<button data-open="' + escH(s.url) + '">' + escH(s.name) + '</button>' }).join("")
  var s0 = (a.sources || [])[0], op = s0 ? ' data-open="' + escH(s0.url) + '"' : ""
  return '<div class="in"><button class="back" data-back aria-label="Tillbaka"></button>' + dotH(a) +
    '<h1 class="nh"' + op + '>' + escH(a.title) + '</h1>' +
    (a.img ? '<div class="nimg"' + op + ' style="' + bg(a.img) + '"></div>' : "") +
    (a.what ? '<p class="tx">' + escH(a.what) + '</p>' : "") +
    (a.means ? '<p class="tx m">' + escH(a.means) + '</p>' : "") +
    (tl ? '<div class="tl">' + tl + '</div>' : "") +
    debH(a.debate) +
    (src ? '<div class="srcs">' + src + '</div>' : "") +
    '</div>'
}
// Det talar för och emot, bara på frågor där det finns en verklig strid
function debH(d){
  if (!d || !d.for || !d.against) return ""
  function part(lbl, x){
    return '<div class="r"><span class="d">' + lbl + '</span><span class="t">' + escH(x.t) + '</span>' +
      (x.src && x.src.url ? '<button class="dsrc" data-open="' + escH(x.src.url) + '">' + escH(x.src.name) + '</button>' : "") + '</div>'
  }
  return '<div class="tl db">' + (d.q ? '<p class="q">' + escH(d.q) + '</p>' : "") + part("Det talar för", d.for) + part("Det talar emot", d.against) + '</div>'
}
// ----- Frågorna sist i listan -----
function quizH(q, k, n){
  var o = q.a.map(function(t, i){ return '<button class="opt" data-q="' + k + '" data-a="' + i + '"><span>' + escH(t) + '</span><i class="td"></i></button>' }).join("")
  return '<section class="qz" id="qz' + k + '"><div class="nsrc">' + (k + 1) + ' / ' + n + '</div>' +
    '<h2 class="nh">' + escH(q.q) + '</h2><div class="opts">' + o + '</div>' + (k === n - 1 ? '<div class="score"></div>' : "") + '</section>'
}
function key(e){ return e.date + (e.slot ? " " + e.slot : "") }
function draw(e){
  ED = e
  // Var man var: samma upplaga börjar där man slutade
  var p = lget("pos"), y = 0
  if (p && p.date === key(e)){ READ = p.read || {}; ANS = p.ans || {}; y = p.y || 0 } else { READ = {}; ANS = {} }
  var quiz = e.quiz || []
  $("feed").innerHTML = e.items.map(itemH).join("") + quiz.map(function(q, k){ return quizH(q, k, quiz.length) }).join("")
  Object.keys(ANS).forEach(function(k){ answer(+k, ANS[k], true) })
  $("feed").scrollTop = y
  closeDet(true)
  $("ld").style.display = "none"
}
function save(){ if (ED) lset("pos", { date: key(ED), y: $("feed").scrollTop, read: READ, ans: ANS }) }
var ST = null
$("feed").addEventListener("scroll", function(){ clearTimeout(ST); ST = setTimeout(save, 200) }, { passive: true })

// ----- Öppna och stäng en nyhet -----
var OPEN = -1
function openDet(i){
  var a = ED.items[i]; if (!a) return
  OPEN = i; READ[i] = 1; save()
  $("det").innerHTML = newsCard(a); $("det").scrollTop = 0
  $("det").classList.add("on"); $("feed").classList.add("away")
  tick()
  setTimeout(function(){ var it = $("feed").querySelector('[data-item="' + i + '"]'); if (it) it.classList.add("read") }, 400)
}
function closeDet(quiet){
  if (OPEN < 0 && quiet) return
  OPEN = -1
  $("det").style.transform = ""; $("feed").style.transform = ""
  $("det").classList.remove("on"); $("feed").classList.remove("away")
  if (!quiet) tick()
}

// ----- Svep och dra -----
// Listan: dra ner i toppen för att ladda om. Nyheten: svep åt höger för att gå tillbaka.
var X0 = 0, Y0 = 0, T0 = 0, AX = "", DX = 0
function start(e){ audioOn(); X0 = e.touches[0].clientX; Y0 = e.touches[0].clientY; T0 = Date.now(); AX = ""; DX = 0 }
$("feed").addEventListener("touchstart", start, { passive: true })
$("det").addEventListener("touchstart", start, { passive: true })
$("feed").addEventListener("touchmove", function(e){
  var dy = e.touches[0].clientY - Y0, dx = e.touches[0].clientX - X0
  if (!AX){
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
    AX = dy > 0 && Math.abs(dy) > Math.abs(dx) && $("feed").scrollTop <= 0 ? "p" : "n"
    if (AX === "p") Y0 = e.touches[0].clientY, dy = 0
  }
  if (AX !== "p") return
  e.preventDefault(); pullTo(Math.round(110 * (1 - Math.exp(-Math.max(0, dy) / 150))))
}, { passive: false })
$("feed").addEventListener("touchend", function(){ if (AX === "p") pullEnd(); AX = "" })
$("feed").addEventListener("touchcancel", function(){ if (AX === "p") pullTo(0, true); AX = "" })
$("det").addEventListener("touchmove", function(e){
  var dx = e.touches[0].clientX - X0, dy = e.touches[0].clientY - Y0
  if (!AX){
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
    AX = dx > 0 && Math.abs(dx) > Math.abs(dy) ? "x" : "n"
    if (AX === "x"){ X0 = e.touches[0].clientX; dx = 0; $("det").classList.add("drag"); $("feed").classList.add("drag") }
  }
  if (AX !== "x") return
  e.preventDefault()
  DX = Math.max(0, dx)
  var W = $("det").offsetWidth
  $("det").style.transform = "translate3d(" + DX + "px,0,0)"
  $("feed").style.transform = "translate3d(" + (-W * .25 * (1 - DX / W)) + "px,0,0)"
}, { passive: false })
$("det").addEventListener("touchend", function(){
  if (AX !== "x"){ AX = ""; return }
  var W = $("det").offsetWidth, v = DX / Math.max(1, Date.now() - T0)
  $("det").classList.remove("drag"); $("feed").classList.remove("drag")
  if (DX > W * .3 || v > .4) closeDet()
  else { $("det").style.transform = ""; $("feed").style.transform = "" }
  AX = ""; DX = 0
})
var ARMED = false
function pullTo(px, spring){
  var f = $("feed"), d = $("pull"), arm = px >= 64, c = f.firstElementChild
  Array.prototype.forEach.call(f.children, function(el){ el.classList.toggle("spring", !!spring); el.style.transform = px ? "translateY(" + px + "px)" : "" })
  d.classList.remove("pop"); d.style.opacity = Math.min(1, px / 64)
  if (arm !== ARMED){ ARMED = arm; d.classList.toggle("armed", arm); if (arm) tick(.5) }
}
function pullEnd(){
  var go = ARMED, d = $("pull")
  pullTo(0, true)
  if (!go) return
  plopp(); d.classList.remove("armed"); d.classList.add("pop")
  refresh()
}
document.addEventListener("keydown", function(e){ if (e.key === "Escape" || e.key === "ArrowLeft") closeDet() })

// ----- Tryck -----
var EXTW = null
function closeExt(){ if (EXTW){ try { EXTW.close() } catch (e) {} EXTW = null } }
document.addEventListener("click", function(e){
  var b
  if ((b = e.target.closest("[data-back]"))){ closeDet(); return }
  if ((b = e.target.closest("[data-open]"))){ EXTW = window.open(b.dataset.open, "_blank"); return }
  if ((b = e.target.closest("[data-item]"))){ openDet(+b.dataset.item); return }
  if ((b = e.target.closest("[data-q]"))){ var k = +b.dataset.q, a = +b.dataset.a; if (ANS[k] == null){ ANS[k] = a; answer(k, a); tick(); save() } }
})
function answer(k, a, quiet){
  var q = (ED.quiz || [])[k]; if (!q) return
  var c = $("qz" + k); if (!c) return
  c.classList.add("done")
  var o = c.querySelectorAll(".opt")
  if (o[q.r]) o[q.r].classList.add("ok")
  if (a !== q.r && o[a]) o[a].classList.add("no")
  var n = (ED.quiz || []).length, s = $("qz" + (n - 1)) && $("qz" + (n - 1)).querySelector(".score")
  if (s && Object.keys(ANS).length === n){
    var r = 0; for (var i = 0; i < n; i++) if (ANS[i] === ED.quiz[i].r) r++
    s.textContent = r + " av " + n; s.classList.add("on")
  }
}

// ----- Klick och haptik som förut -----
var AC = null, CLICK = null
function audioOn(){
  try {
    if (!AC){
      AC = new (window.AudioContext || window.webkitAudioContext)()
      var n = Math.floor(AC.sampleRate * 0.004)
      CLICK = AC.createBuffer(1, n, AC.sampleRate)
      var d = CLICK.getChannelData(0)
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5)
    }
    if (AC.state === "suspended") AC.resume()
  } catch (e) {}
}
function haptic(){ try { $("hap").click() } catch (e) {} }
function tick(level){
  haptic()
  try {
    if (!AC || !CLICK) return
    var src = AC.createBufferSource(), hp = AC.createBiquadFilter(), g = AC.createGain()
    src.buffer = CLICK; hp.type = "highpass"; hp.frequency.value = 2500; g.gain.value = level || 0.35
    src.connect(hp); hp.connect(g); g.connect(AC.destination); src.start()
  } catch (e) {}
}

// Ett mjukt plopp: kort ton som faller i höjd
function plopp(){
  try {
    if (!AC) return
    var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime
    o.type = "sine"; o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(240, t + .09)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + .14)
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .16)
  } catch (e) {}
}

// ----- Start -----
// Senast hämtade visas direkt. Ny upplaga hämtas i bakgrunden och tonar in om den är en annan.
function refresh(){
  load().then(function(e){
    if (!e){ if (!ED){ $("ld").style.display = "none"; $("feed").innerHTML = '<div class="empty">Inga nyheter just nu</div>' } return }
    if (ED && JSON.stringify(ED) === JSON.stringify(e)) return
    lset("ed", e)
    if (!ED){ draw(e); return }
    $("feed").classList.add("fade")
    setTimeout(function(){ draw(e); $("feed").classList.remove("fade") }, 300)
  })
}
var cached = lget("ed"); if (cached && cached.items && cached.items.length) draw(cached)
refresh()
document.addEventListener("visibilitychange", function(){ if (!document.hidden){ setTimeout(closeExt, 300); refresh() } })
window.addEventListener("pageshow", function(){ setTimeout(closeExt, 300) })
window.addEventListener("focus", function(){ setTimeout(closeExt, 300) })
