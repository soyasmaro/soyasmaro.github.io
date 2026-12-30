// Ocho escenas de fotografía viva: cada foto lleva su mapa de profundidad y la cámara se mueve dentro. Un gesto, una escena.
(function () {
  var $ = function (q) { return document.querySelector(q); }, B = document.body, C = $('#cine'), CALMA = matchMedia('(prefers-reduced-motion:reduce)').matches, cl = function (v) { return Math.max(0, Math.min(1, v)); };
  var alto = innerWidth <= innerHeight, G = C.getContext('webgl', { alpha: false, antialias: false }), ORDEN = ['a', 'b', 'w', 'k', 'j', 't', 'y', 'h', 's'], F = {}, listas = 0;
  // c: dónde está lo importante [arriba, abajo] · y: centro en horizontal · fx: 1 asfalto mojado, 2 sol, 3 lámpara
  var FOTO = { a: { c: [.13, .46], y: .32, fx: 3 }, b: { c: [.13, .51], y: .30, fx: 0 }, w: { c: [.10, .53], y: .34, fx: 0 }, k: { c: [.20, .52], y: .32, fx: 3 }, j: { c: [.34, .575], y: .40, fx: 4 }, t: { c: [.06, .575], y: .38, fx: 1 }, s: { c: [.10, .56], y: .34, fx: 2 }, y: { c: [.045, .475], y: .30, fx: 0 }, h: { c: [.12, .60], y: .36, fx: 3 } }, CL = $('#tc') ? 1 : 0, ACTO = (CL ? ['a'] : []).concat(['b', 'w', 'k', 'j', 't', 'y', 'h', 's']), UL = 7 + CL; // CL: con la clase delante, todo corre un puesto
  var U = {}, pr = null;
  if (G) {
    var sh = function (t, s) { var x = G.createShader(t); G.shaderSource(x, s); G.compileShader(x); if (!G.getShaderParameter(x, G.COMPILE_STATUS)) console.error(G.getShaderInfoLog(x)); return x; };
    pr = G.createProgram(); G.attachShader(pr, sh(G.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    G.attachShader(pr, sh(G.FRAGMENT_SHADER, 'precision highp float;uniform sampler2D T0,D0,T1,D1;uniform vec4 R0,R1,K0,K1;uniform vec2 V;uniform float m,t,s0,s1,an;const vec3 N=vec3(.0196,.0275,.051);' +
      'vec3 foto(sampler2D T,sampler2D D,vec4 R,vec4 K,float s,vec2 q){vec2 p=(q-R.xy)/R.zw;vec2 f=vec2(.5,.34),o=p;for(int i=0;i<3;i++){float d=texture2D(D,clamp(p,0.,1.)).r;p=f+(o-f)*(1.-K.z*(.35+d*.9))+K.xy*(d-.42);}' +
      'if(K.w==1.){float h=smoothstep(.57,.72,p.y);p.x+=h*(sin(p.y*210.-t*1.7)*.0017+sin(p.y*83.+t*1.1)*.0022);p.y+=h*sin(p.x*60.+t*1.3)*.0012;}' +
      'vec3 c=texture2D(T,clamp(p,.001,.999)).rgb;float l=dot(c,vec3(.3,.6,.1));if(K.w==1.)c*=1.+smoothstep(.57,.7,p.y)*.22*sin(p.y*140.+p.x*30.-t*2.);if(K.w==2.)c+=vec3(1.,.62,.26)*(.05+.035*sin(t*.7))*exp(-6.*distance(p*vec2(1.,1.78),vec2(.38,.24)));if(K.w==4.)c=pow(c,vec3(.80))*1.12;if(K.w==3.)c*=1.+.022*sin(t*2.3)*sin(t*7.1)+.014*sin(t*.9);' +
      'c=mix(c,N,smoothstep(.84,.99,o.y));if(an>.5)c=mix(N,c,smoothstep(.0,.36,o.x));else{float g=q.y-s;c=mix(c,N,g<0.?0.:g<42.?g/42.*.55:g<105.?.55+(g-42.)/63.*.31:min(1.,.86+(g-105.)/85.*.14));}return o.y>1.||o.x<0.?N:c;}' +
      'void main(){vec2 q=vec2(gl_FragCoord.x,V.y-gl_FragCoord.y)/V*vec2(R1.z,0.)+vec2(0.);q=vec2(gl_FragCoord.x,V.y-gl_FragCoord.y);vec3 c=foto(T1,D1,R1,K1,s1,q);if(m<1.)c=mix(foto(T0,D0,R0,K0,s0,q),c,m);gl_FragColor=vec4(c,1.);}'));
    G.linkProgram(pr); G.useProgram(pr); var bf = G.createBuffer(); G.bindBuffer(G.ARRAY_BUFFER, bf); G.bufferData(G.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), G.STATIC_DRAW); G.enableVertexAttribArray(0); G.bindAttribLocation(pr, 0, 'p'); G.linkProgram(pr); G.useProgram(pr); G.vertexAttribPointer(0, 2, G.FLOAT, false, 0, 0);
    ['T0', 'D0', 'T1', 'D1', 'R0', 'R1', 'K0', 'K1', 'V', 'm', 't', 's0', 's1', 'an'].forEach(function (n) { U[n] = G.getUniformLocation(pr, n); }); G.uniform1i(U.T0, 0); G.uniform1i(U.D0, 1); G.uniform1i(U.T1, 2); G.uniform1i(U.D1, 3);
  }
  function tex(im) { var x = G.createTexture(); G.activeTexture(G.TEXTURE4); G.bindTexture(G.TEXTURE_2D, x); G.texImage2D(G.TEXTURE_2D, 0, G.RGB, G.RGB, G.UNSIGNED_BYTE, im); [[G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE], [G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE], [G.TEXTURE_MIN_FILTER, G.LINEAR], [G.TEXTURE_MAG_FILTER, G.LINEAR]].forEach(function (q) { G.texParameteri(G.TEXTURE_2D, q[0], q[1]); }); return x; }
  function img(u) { return new Promise(function (r, x) { var i = new Image(); i.onload = function () { (i.decode ? i.decode() : Promise.resolve()).then(function () { r(i); }, function () { r(i); }); }; i.onerror = x; i.src = u; }); }
  function plano() { var c = document.createElement('canvas'); c.width = c.height = 2; var x = c.getContext('2d'); x.fillStyle = '#6b6b6b'; x.fillRect(0, 0, 2, 2); return Promise.resolve(c); } // tu vídeo es plano: sin profundidad
  function pide(k) { if (F[k]) return F[k].p; F[k] = {}; return F[k].p = Promise.all(k === 'y' ? [img('f/y.jpg'), plano()] : [img('f/' + k + '.webp'), img('f/' + k + '_p.jpg')]).then(function (r) { if (G) { F[k].T = tex(r[0]); F[k].D = tex(r[1]); } F[k].ok = true; listas++; }, function () { F[k] = null; }); }

  // ── encuadre: en vertical, lo importante queda entre la cabecera y el texto, mida lo que mida la pantalla
  var W = 0, H = 0, dpr = 1, foto = 'a', cam = null, vieja = null, mezcla = 1, dura = .8, vida = 0, vvida = 0, golpe = 0, textos = [].slice.call(document.querySelectorAll('.t'));
  function marco(k) {
    var f = FOTO[k], w, h, y; if (!alto) { w = Math.max(W * .66, H * .72); h = w * 16 / 9; return { x: W - w, y: Math.max(H - h, Math.min(0, H * .5 - f.y * h)), w: w, h: h, s: 0 }; }
    var t = textos[act], p = [].filter.call(t.children, function (e) { return e.offsetHeight > 0; })[0], arriba = p ? p.offsetTop : H * .55; w = W * 1.02; h = w * 16 / 9; var z = Math.max(1, Math.min(1.25, (arriba + 6) / (f.c[1] * h))); w *= z; h *= z; y = Math.min(0, arriba + 6 - f.c[1] * h); y = Math.max(y, Math.min(0, 58 - f.c[0] * h));
    return { x: (W - w) / 2, y: y, w: w, h: h, s: Math.min(y + (f.c[1] - .03) * h, arriba - 34) };
  }
  function pon(k, d) { if (k === foto && cam) return; vieja = foto; vcam = cam; vvida = vida; foto = k; cam = marco(k); vida = 0; mezcla = vcam && F[vieja] && F[vieja].ok ? 0 : 1; dura = d; pide(k); }
  var vcam = null; function mide(ya) { if (ya) cam = marco(foto); }
  function talla() { var r = $('#escena').getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, alto ? 2 : 1.5); W = r.width; H = r.height; C.width = Math.round(W * dpr); C.height = Math.round(H * dpr); mide(true); }
  var an = innerWidth; addEventListener('resize', function () { var a = innerWidth <= innerHeight; if (innerWidth === an && a && Math.abs($('#escena').offsetHeight - H) < 3) return; an = innerWidth; alto = a; mezcla = 1; talla(); });

  // ── cuentas
  var CIF = [500, 1000, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 30000, 50000, 75000, 100000], PI = 1 - 1 / 1.035, M = 10000, barra = $('#barra'), elP = $('#pierde');
  var eu = function (n, d) { var s = n.toFixed(d || 0).split('.'); return s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (s[1] ? ',' + s[1] : '') + '\u00a0€'; };
  function cuentas() { M = CIF[+barra.value]; barra.setAttribute('aria-valuetext', eu(M)); barra.style.setProperty('--b', barra.value / 12); $('#tiene').textContent = eu(M); $('#anual').textContent = eu(M * PI); $('#diez').textContent = eu(M * (1 - Math.pow(1.035, -10))); } barra.addEventListener('input', cuentas);
  var pone = function (e, t) { if (e.textContent !== t) e.textContent = t; };

  // ── guion
  var act = 0, val = 0, tPort = 0, ult = 0, mx = 0, my = 0, tx = 0, ty = 0, fijo = false, reloj = 0;
  function ve(i) { if (i === act) return; textos[act].classList.remove('on'); textos[i].classList.add('on'); act = i; if (i === 3 + CL) val = 0; if (i) { B.classList.add('c2', 'c3'); tPort = 9; } for (var k = 0; k <= UL; k++) B.classList.toggle('p' + (k - CL), k === i); B.classList.toggle('ult', i === UL); pon(ACTO[i], .7); ale(i === 5 + CL); }
  var pide_ = 0, hasta = 0, R = document.documentElement;
  function ir(i, ya) { i = Math.max(0, Math.min(UL, i)); if (i === pide_ || (!ya && performance.now() < hasta)) return; pide_ = i; hasta = performance.now() + 520; R.classList.toggle('cuento', i < UL); if (i < UL && scrollY) scrollTo({ top: 0, behavior: 'instant' }); }
  function donde() { var q = scrollY / innerHeight; B.classList.toggle('fin', q > .3); textos[UL].style.opacity = q > .05 ? cl(1 - (q - .05) * 3.2) : ''; B.style.setProperty('--p', (pide_ / UL).toFixed(3)); return pide_; }
  var ty0 = 0, tx0 = 0, hecho = true, cine_ = function (d) { return pide_ < UL || (d < 0 && scrollY <= 1); }; // d>0: hacia delante
  addEventListener('touchstart', function (e) { ty0 = e.touches[0].clientY; tx0 = e.touches[0].clientX; hecho = e.touches.length > 1; }, { passive: true });
  addEventListener('touchmove', function (e) { if (e.touches.length > 1) return; if (dl.open) return; var d = ty0 - e.touches[0].clientY, l = Math.abs(e.touches[0].clientX - tx0); if (l > Math.abs(d) || Math.abs(d) < 4) return; if (hecho) { if (R.classList.contains('cuento') || hecho === 2) e.cancelable && e.preventDefault(); return; } if (!cine_(d)) { if (Math.abs(d) > 12) hecho = 1; return; } e.cancelable && e.preventDefault(); if (Math.abs(d) > 34) { hecho = 2; ir(pide_ + (d > 0 ? 1 : -1)); } }, { passive: false });
  var rueda = 0, trueda = 0; addEventListener('wheel', function (e) { if (e.ctrlKey || dl.open || !cine_(e.deltaY)) return; e.preventDefault(); var n = performance.now(); if (n - trueda > 160) rueda = 0; if (n < hasta + 160 && n - trueda < 160) { trueda = n; return; } trueda = n; rueda += e.deltaY; if (Math.abs(rueda) > 24) { ir(pide_ + (rueda > 0 ? 1 : -1)); rueda = 0; } }, { passive: false });
  addEventListener('keydown', function (e) { if (dl.open || /INPUT|BUTTON|A|SUMMARY/.test(e.target.tagName) && (e.key === ' ' || e.target.type === 'range')) return; var d = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1, Home: -99, End: 99 }[e.key]; if (d && cine_(d)) { e.preventDefault(); ir(pide_ + d); } });
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href="#guia"],a[href="#inicio"]'); if (a) { e.preventDefault(); scrollTo({ top: 0, behavior: 'instant' }); ir(a.hash === '#guia' ? UL : 0, true); } }); $('#baja').addEventListener('click', function () { ir(pide_ + 1, true); });
  // ── Ale: su vídeo entra como si fuera otra foto; se mueve solo cuando se ve
  var va = $('#aleo'), vr = false, oy = $('#oye');
  function ale(si) { if (si) { if (!CALMA || B.classList.contains('oyendo')) { va.preload = 'auto'; var p = va.play(); if (p) p.catch(function () { }); } } else { va.pause(); if (B.classList.contains('oyendo')) { va.muted = true; B.classList.remove('oyendo'); } } }
  va.addEventListener('playing', function () { vr = true; });
  oy.addEventListener('click', function () { var o = B.classList.toggle('oyendo'); va.muted = !o; if (o) { va.volume = 1; va.currentTime = 0; } var p = va.play(); if (p) p.catch(function () { va.muted = true; B.classList.remove('oyendo'); }); });
  var dl = $('#cine2'), dv = dl.querySelector('video'), cierra = function () { dl.close(); };
  var IG = {}; // enlaces de los reels publicados en Instagram: { 23: 'https://www.instagram.com/reel/...' }
  document.querySelectorAll('.caps button').forEach(function (b) { b.addEventListener('click', function () { if (IG[b.dataset.v]) { window.open(IG[b.dataset.v], '_blank', 'noopener'); return; } dv.src = 'video/v' + b.dataset.v + '.mp4'; dv.poster = 'f/v' + b.dataset.v + '.jpg'; dl.showModal(); var p = dv.play(); if (p) p.catch(function () { }); }); });
  dl.querySelector('button').addEventListener('click', cierra); dl.addEventListener('click', function (e) { if (e.target === dl) cierra(); }); dl.addEventListener('close', function () { dv.pause(); dv.removeAttribute('src'); dv.load(); });
  function pinta(dt) {
    if (foto === 'y' && vr && !va.paused && va.readyState > 1 && F.y && F.y.ok && G) { G.activeTexture(G.TEXTURE4); G.bindTexture(G.TEXTURE_2D, F.y.T); try { G.texImage2D(G.TEXTURE_2D, 0, G.RGB, G.RGB, G.UNSIGNED_BYTE, va); } catch (_) { } }
    ve(donde()); reloj += dt; vida += dt; vvida += dt; if (golpe > 0) golpe = Math.max(0, golpe - dt * 2.6);
    if (!CL && act === 0 && F.a && (F.a.ok || ult - nace > 3500)) { tPort += dt; if (tPort > 2.1 && foto === 'a' && ((F.b && F.b.ok) || tPort > 5)) { pon('b', .1); golpe = 1; B.classList.add('c2'); if (oye) nota(95, 38, .5, .5); } if (tPort > 3.3 && foto === 'b') B.classList.add('c3'); }
    if (act === 3 + CL) { val = CALMA ? 1 : Math.min(1, val + dt / 2.8); pone(elP, '−' + eu(M * PI / 365 * (1 - Math.pow(1 - val, 3)), 2)); }
    mezcla = Math.min(1, mezcla + dt / (CALMA ? .01 : dura)); var s = 1 - Math.exp(-dt * 6), a = marco(foto); for (var k in a) cam[k] += (a[k] - cam[k]) * s; mx += (tx - mx) * s * .5; my += (ty - my) * s * .5;
    if (!F[foto] || !F[foto].ok) { if (vcam && F[vieja] && F[vieja].ok) mezcla = 0; else return; }
    if (!G) { $('#escena').style.backgroundImage = 'url(f/' + foto + '.webp)'; C.style.display = 'none'; return; }
    if (scrollY > innerHeight * 1.1) return; var q = CALMA ? 0 : 1, K = function (v, f, g) { return [q * (.0065 * Math.sin(reloj * .42) + mx * .012), q * (.0045 * Math.sin(reloj * .55 + 1) + my * .008), .012 + q * .085 * (1 - Math.exp(-v / 7)) + g * .05, FOTO[f].fx === 4 ? 4 : FOTO[f].fx * q]; }, r = function (o) { return [o.x * dpr, o.y * dpr, o.w * dpr, o.h * dpr]; }, e = mezcla * mezcla * (3 - 2 * mezcla);
    G.viewport(0, 0, C.width, C.height); var u = function (i, x) { G.activeTexture(G.TEXTURE0 + i); G.bindTexture(G.TEXTURE_2D, x); }, ok = F[foto] && F[foto].ok, n = ok ? foto : vieja; u(2, F[n].T); u(3, F[n].D); G.uniform4fv(U.R1, r(ok ? cam : vcam)); G.uniform4fv(U.K1, K(ok ? vida : vvida, n, golpe)); G.uniform1f(U.s1, (ok ? cam : vcam).s * dpr);
    if (ok && e < 1) { u(0, F[vieja].T); u(1, F[vieja].D); G.uniform4fv(U.R0, r(vcam)); G.uniform4fv(U.K0, K(vvida, vieja, 0)); G.uniform1f(U.s0, vcam.s * dpr); } else { u(0, F[n].T); u(1, F[n].D); }
    G.uniform2f(U.V, C.width, C.height); G.uniform1f(U.m, ok ? e : 1); G.uniform1f(U.t, reloj); G.uniform1f(U.an, alto ? 0 : 1); G.drawArrays(G.TRIANGLES, 0, 3); suena(dt);
  }
  var nace = 0; function cuadro(ms) { requestAnimationFrame(cuadro); if (!nace) nace = ms; var dt = Math.min(.1, (ms - ult) / 1000 || .016); ult = ms; if (!fijo && !document.hidden) pinta(dt); }
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } });

  // ── sonido hecho por código (golpe en la portada y el tictac de la noche); solo si se pide
  var ac = null, son = $('#sonido'), oye = false, tic = 0, gota = .6, alar = false, antes = 0;
  function nota(f0, f1, d, v, tipo, cu) { var t = ac.currentTime + (cu || 0), o = ac.createOscillator(), h = ac.createGain(); o.type = tipo || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); h.gain.setValueAtTime(.0001, t); h.gain.exponentialRampToValueAtTime(v, t + .004); h.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(h).connect(ac.destination); o.start(t); o.stop(t + d + .02); }
  function suena(dt) { if (!oye || !ac || act !== 3) return; tic -= dt; if (tic < 0) { tic = 1; nota(2600, 1500, .022, .08, 'square'); } }
  son.addEventListener('click', function () { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); oye = !oye; son.setAttribute('aria-pressed', String(oye)); son.querySelector('span').textContent = oye ? 'Sonido: sí' : 'Sonido: no'; } catch (_) { } });
  $('#porcorreo').addEventListener('click', function () { B.classList.add('correo'); $('#email').focus({ preventScroll: true }); });

  window.__cine = { ve: function (i, v) { fijo = true; ir(i, true); ve(donde()); if (!i) { foto = v === 0 || CL ? 'a' : 'b'; cam = null; tPort = v === 0 ? 0 : 9; B.classList.toggle('c2', v !== 0); B.classList.toggle('c3', v !== 0); } mide(true); mezcla = 1; vida = 3; val = 1; golpe = 0; pinta(.001); }, todo: function () { ORDEN.forEach(pide); }, info: function () { return { m: listas > 8 ? 288 : listas, act: act, foto: foto, val: +val.toFixed(2), gl: !!G }; } };
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; R.classList.add('cuento'); B.classList.add('p0'); cuentas(); talla(); if (location.hash === '#guia') ir(UL, true);
  (function sig(i) { if (i < ORDEN.length) pide(ORDEN[i]).then(function () { sig(i + 1); }); })(0); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { mide(true); }); requestAnimationFrame(cuadro);
})();
