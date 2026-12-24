/* ===== DH FILTRO DISPONIBLES (24/12/2026): botones «Todos / Solo disponibles» encima del mapa. Igual en los 5 mapas. ===== */
function dhFiltro(el,map,encuadra){
 if(el.parentNode.querySelector('.dh-filtro'))return;
 var mks=[];map.eachLayer(function(l){if(l instanceof L.Marker)mks.push(l)});
 function alq(m){var h=(m.options.icon&&m.options.icon.options.html)||'';return /dh-pin[^"]* alq/.test(h)}
 var nT=0,nD=0;PISOS.forEach(function(e){nT+=e.pisos.length;nD+=e.pisos.filter(function(p){return p.estado==='D'}).length});
 var num=parseInt(el.id.replace(/\D/g,''),10),hab=num>=5?'5 o más habitaciones':(num===1?'1 habitación':num+' habitaciones');
 var w=document.createElement('div');w.className='dh-filtro';
 w.innerHTML='<div class="dh-fb"><button type="button" data-m="t" aria-pressed="true">Todos ('+nT+')</button><button type="button" data-m="d" aria-pressed="false"><span class="dh-fp"></span>Solo disponibles ('+nD+')</button></div><p class="dh-fa" aria-live="polite"></p>';
 if(!document.getElementById('dh-filtro-css')){var st=document.createElement('style');st.id='dh-filtro-css';st.textContent='.dh-filtro{position:relative;z-index:1100;text-align:center;margin:0 0 10px}.dh-fb{display:inline-flex;gap:8px;flex-wrap:wrap;justify-content:center}.dh-fb button{font-family:inherit;font-weight:600;font-size:14px;line-height:1.2;padding:9px 16px;border-radius:999px;border:2px solid #13294B;background:#fff;color:#13294B;cursor:pointer}.dh-fb button[aria-pressed=true]{background:#13294B;color:#fff}.dh-fp{display:inline-block;width:10px;height:10px;border-radius:50%;background:#1E7B4F;margin-right:7px;vertical-align:0}.dh-fb button[aria-pressed=true] .dh-fp{box-shadow:0 0 0 2px #fff}.dh-fa{margin:8px auto 0;max-width:620px;font-size:14px;font-weight:600;color:#9E3C0F}.dh-fa:empty{display:none}';document.head.appendChild(st);}
 el.parentNode.insertBefore(w,el);
 var bs=w.querySelectorAll('button'),av=w.querySelector('.dh-fa');
 function pon(m){
  bs[0].setAttribute('aria-pressed',m==='t');bs[1].setAttribute('aria-pressed',m==='d');map.closePopup();av.textContent='';
  mks.forEach(function(k){if(!map.hasLayer(k))k.addTo(map)});
  if(m==='t'){encuadra();return}
  if(!nD){av.textContent='Ahora no hay pisos de '+hab+' disponibles. Puedes reservar uno de los alquilados para la fecha en que quede libre.';encuadra();return}
  var bb=[];mks.forEach(function(k){if(alq(k))map.removeLayer(k);else bb.push(k.getLatLng())});
  map.invalidateSize();if(bb.length>1)map.fitBounds(bb,{padding:[30,30],maxZoom:15});else if(bb.length)map.setView(bb[0],15);
 }
 bs[0].onclick=function(){pon('t')};bs[1].onclick=function(){pon('d')};
}
/* ===== FIN DH FILTRO DISPONIBLES ===== */
