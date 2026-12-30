// GitHub sparar sidan i upp till tio minuter. Den här raden frågar alltid efter senaste versionen
// och laddar om direkt om det finns en nyare.
(function(){
  var V = "1798626787175"
  fetch("version.txt?t=" + Date.now(), { cache: "no-store" }).then(function(r){ return r.text() }).then(function(v){
    v = v.trim()
    if (v && v !== V && location.search.indexOf("v=" + v) < 0) location.replace(location.pathname + "?v=" + v)
  }).catch(function(){})
})()
