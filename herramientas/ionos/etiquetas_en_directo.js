/* ===== ETIQUETAS EN DIRECTO (19/12/2026) =====
   La etiqueta de cada tarjeta (texto y color) y el mapa se calculan al abrir la página con la disponibilidad
   de Airtable (dh-datos /disponibilidad: una sola consulta para toda la página, misma regla que las fichas).
   Si dh-datos no responde en 2,5 s, el mapa se pinta con lo escrito en PISOS (abajo, a mano).
   LIMPIA = pisos de ESTE tamaño cuya foto de tarjeta ya es la versión sin cartel: el código le pinta
   el cartel RESERVADO (rojo, en diagonal, como el de Juan) mientras esté alquilado o reservado, y lo quita cuando quede libre.
   Orden: en cada bloque de habitaciones, primero los disponibles por fecha y luego alquilados/reservados por fecha.
   Larga estancia: la decide Airtable (ESTANCIA MÍNIMA = «Larga estancia») y dh-datos devuelve «ALQUILADO LARGA ESTANCIA», sin fecha; van tras los alquilados con fecha. Las tarjetas sin referencia en Airtable no se tocan.
   Precio: el de la tarjeta y el del mapa se ponen con el ALQUILER de Airtable.
   ALIAS = referencias que en la web se escriben distinto que en Airtable.
   Prueba sin tocar Airtable: añadir ?dhprueba=libre o ?dhprueba=alquilado a la dirección. */
var LIMPIA=[], vivoListo=false;
(function(){
  var W=window, ALIAS={SAM44B1:"S44B1"}; W.DH_LIMPIA=W.DH_LIMPIA||[]; [].push.apply(W.DH_LIMPIA,LIMPIA);
  var pr=(location.search.match(/dhprueba=(libre|alquilado)/)||[])[1]||"";
  function euros(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"."); }
  function prueba(v){ return pr==="libre"?{e:"D",t:"DISPONIBILIDAD INMEDIATA"}:pr==="alquilado"?{e:"A",t:"ALQUILADO"}:v; }
  if(!W.DHD){ W.DHD=fetch("https://dh-datos.curly-math-056c.workers.dev/disponibilidad").then(function(r){return r.ok?r.json():null}).catch(function(){return null}); }
  if(!W.DH_pinta){ W.DH_pinta=function(P){
    if(W.DH_pinta.ok)return; W.DH_pinta.ok=1;
    var st=document.createElement("style");
    st.textContent=".dh-cartel{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-30deg);white-space:nowrap;font-family:Poppins,'Arial Black',Arial,sans-serif;font-weight:900;line-height:1;color:#f22b2b;-webkit-text-stroke:2px #fff;paint-order:stroke fill;text-shadow:0 0 2px #fff;pointer-events:none;z-index:2}";
    var tam=function(c,img){ c.style.fontSize=Math.max(18,Math.round(img.clientWidth*0.15))+"px"; c.style.webkitTextStroke=Math.max(1,Math.round(img.clientWidth*0.006))+"px #fff"; };
    document.head.appendChild(st);
    Array.prototype.forEach.call(document.querySelectorAll("a.button-ghost-button"),function(a){
      if(!/^(ALQUILADO|DISPONIB|RESERVADO)/.test(a.textContent.trim()))return;
      var col=a.closest(".grid-column-root");
      while(col&&!col.querySelector("img")){ col=col.parentElement?col.parentElement.closest(".grid-column-root"):null; }
      if(!col)return;
      var ref=""; Array.prototype.some.call(col.querySelectorAll("strong"),function(s){ var x=s.textContent.trim().toUpperCase(); x=ALIAS[x]||x; if(P[x]){ref=x;return true} return false; });
      if(!ref)return;
      if(P[ref].p){ Array.prototype.forEach.call(col.querySelectorAll("*"),function(el){ if(!el.children.length&&/^\s*[\d.]+\s*€\s*\/\s*mes\s*$/.test(el.textContent)) el.textContent=euros(P[ref].p)+" €/mes"; }); }
      var v=prueba(P[ref]);
      a.textContent=v.t; a.style.color=v.e==="D"?"#1b6b34":"#b3261e"; col.setAttribute("data-dh-vivo",v.t);
      if(W.DH_LIMPIA.indexOf(ref)>-1){
        var img=col.querySelector("img"), box=img.parentElement, c=box.querySelector(".dh-cartel");
        if(v.e==="A"){ if(!c){ c=document.createElement("div"); c.className="dh-cartel"; if(getComputedStyle(box).position==="static")box.style.position="relative"; box.style.overflow="hidden"; box.appendChild(c); } c.textContent="RESERVADO"; tam(c,img); (W.DH_CARTELES=W.DH_CARTELES||[]).push([c,img]); }
        else if(c){ c.parentNode.removeChild(c); }
      }
    });
      function dhOrdena(){
        var clave=function(col){
          var t=col.getAttribute("data-dh-vivo"), i=+col.getAttribute("data-dh-i");
          if(!t) return [3,0,i];
          var m=t.match(/(\d\d)-(\d\d)-(\d{4})/), f=m?+(m[3]+m[2]+m[1]):0;
          if(/^DISPONIB/.test(t)) return [0,f,i];
          return m?[1,f,i]:[2,0,i];
        };
        var grupos={};
        Array.prototype.forEach.call(document.querySelectorAll("a.button-ghost-button"),function(a){
          if(!/^(ALQUILADO|DISPONIB|RESERVADO)/.test(a.textContent.trim()))return;
          var col=a.closest(".grid-column-root");
          while(col&&!col.querySelector("img")){ col=col.parentElement?col.parentElement.closest(".grid-column-root"):null; }
          if(!col||!col.parentElement)return;
          var sec=col.closest("[id*='HABITACION']"); if(!sec)return;
          var g=grupos[sec.id]||(grupos[sec.id]={rejillas:[],cols:[]});
          if(g.cols.indexOf(col)<0){ col.setAttribute("data-dh-i",g.cols.length); g.cols.push(col); }
          if(g.rejillas.indexOf(col.parentElement)<0) g.rejillas.push(col.parentElement);
        });
        Object.keys(grupos).forEach(function(k){
          var g=grupos[k], cuantos=g.rejillas.map(function(r){return r.children.length;});
          if(cuantos.reduce(function(a,b){return a+b},0)!==g.cols.length) return;
          var orden=g.cols.slice().sort(function(x,y){ var a=clave(x),b=clave(y); return a[0]-b[0]||a[1]-b[1]||a[2]-b[2]; });
          var n=0; g.rejillas.forEach(function(r,ri){ for(var j=0;j<cuantos[ri];j++){ r.appendChild(orden[n++]); } });
        });
      }
      try{ dhOrdena(); }catch(e){}
      window.addEventListener("resize",function(){ (W.DH_CARTELES||[]).forEach(function(p){ tam(p[0],p[1]); }); });
  }; }
  var REFS={}; PISOS.forEach(function(e){ e.pisos.forEach(function(p){ REFS[String(p.ref).toUpperCase()]=p; }); });
  var hecho=false; function listo(){ if(!hecho){ hecho=true; vivoListo=true; } }
  setTimeout(listo,2500);
  W.DHD.then(function(j){
    if(j&&j.pisos){
      if(!hecho){ for(var r in REFS){ var v=j.pisos[ALIAS[r]||r]; if(v&&v.p) REFS[r].precio=euros(v.p)+" €/mes"; if(v){ v=prueba(v); REFS[r].estado=v.e; REFS[r].texto=v.t; } } }
      var go=function(){ try{ W.DH_pinta(j.pisos); }catch(e){} };
      if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",go); else go();
    }
    listo();
  });
})();
