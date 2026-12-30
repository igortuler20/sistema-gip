// Modelo 3D da G63 blindada da COT (three.js). Gira sozinho e com o mouse/dedo.
// Frente do veículo no eixo +X, altura em Y, largura em Z.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const carregarImg = src => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });

// ---------- texturas desenhadas no canvas ----------
function camuflado(w = 1024, h = 512, base = "#3f4246"){
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const mancha = (cor, n, tam) => { g.fillStyle = cor;
    for(let k = 0; k < n; k++){ const cx = rnd() * w, cy = rnd() * h, r = tam * (.5 + rnd());
      g.beginPath(); const pts = 9;
      for(let p = 0; p <= pts; p++){ const ang = p / pts * Math.PI * 2, rr = r * (.55 + rnd() * .6);
        const x = cx + Math.cos(ang) * rr * 1.6, y = cy + Math.sin(ang) * rr;
        p ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.closePath(); g.fill(); } };
  mancha("#2f3135", 26, 90); mancha("#1c1d20", 30, 60); mancha("#55585d", 16, 40); mancha("#141517", 30, 28);
  g.strokeStyle = "#00000055"; g.lineWidth = 2;
  for(let k = 0; k < 40; k++){ g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y);
    for(let q = 0; q < 5; q++){ x += (rnd() - .5) * 90; y += (rnd() - .5) * 50; g.lineTo(x, y); } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function texto(g, txt, x, y, px, opts = {}){
  g.save(); g.translate(x, y); if(opts.skew) g.transform(1, 0, opts.skew, 1, 0, 0);
  g.font = `${opts.peso || 400} ${px}px ${opts.fonte || "Anton, Impact, sans-serif"}`;
  g.textAlign = opts.alinhar || "left"; g.textBaseline = "alphabetic";
  if(opts.contorno){ g.lineWidth = opts.contorno; g.strokeStyle = "#111"; g.strokeText(txt, 0, 0); }
  g.fillStyle = opts.cor || "#eceae4"; g.fillText(txt, 0, 0); g.restore();
}
// Adesivo da lateral. frenteADireita: como o lado é visto (frente do carro à direita ou à esquerda).
function adesivoLateral(cobra, frenteADireita){
  const W = 2048, H = 400, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  // posições pensando na frente à direita; espelha as coordenadas X quando for o outro lado
  const X = x => frenteADireita ? x : W - x;
  // COT + linha + estrelas + lema (metade da frente)
  const xCot = X(frenteADireita ? 1230 : 1230);
  const alinhaCot = "center";
  texto(g, "COT", xCot, 215, 210, { skew:-.22, alinhar:alinhaCot, contorno:10 });
  g.save(); g.strokeStyle = "#e9e7e0"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath();
  const l0 = X(1040), l1 = X(1450), l2 = X(1520); g.moveTo(l0, 245); g.lineTo(l1, 245); g.lineTo(l2, 222); g.stroke(); g.restore();
  texto(g, "★★★★", X(1395), 300, 54, { alinhar:"center", fonte:"Arial, sans-serif", peso:700 });
  texto(g, "★ SERVIR E PROTEGER ★", X(1310), 370, 48, { alinhar:"center", skew:-.12 });
  // 190 emergência (traseira)
  texto(g, "190", X(170), 150, 96, { alinhar:"center" });
  texto(g, "EMERGÊNCIA", X(170), 180, 26, { alinhar:"center", fonte:"Arial, sans-serif", peso:700, cor:"#cfcdc6" });
  // cobra (traseira), virada para a frente do carro
  if(cobra){ const ch = H * 1.02, cw = ch * cobra.width / cobra.height, cx = X(600) - cw / 2, cy = H - ch + 6;
    g.save(); if(!frenteADireita){ g.translate(cx + cw / 2, 0); g.scale(-1, 1); g.translate(-(cx + cw / 2), 0); }
    g.drawImage(cobra, cx, cy, cw, ch); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function placaTexto(txt, w, h, opts = {}){
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
  g.fillStyle = opts.fundo || "#0b0c0e"; g.fillRect(0, 0, w, h);
  if(opts.grade){ g.strokeStyle = "#1b1d21"; g.lineWidth = 6; for(let x = 20; x < w; x += 34){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }
  texto(g, txt, w / 2, h / 2 + (opts.px || 80) * .36, opts.px || 80, { alinhar:"center", fonte:opts.fonte || "'Brush Script MT', 'Segoe Script', cursive", peso:700, cor:opts.cor || "#e7e4dc", skew:opts.skew || 0 });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function brilhoChao(){
  const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d");
  const r = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  r.addColorStop(0, "rgba(0,102,255,.55)"); r.addColorStop(.45, "rgba(0,102,255,.16)"); r.addColorStop(1, "rgba(0,102,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- montagem do veículo ----------
function montarG63(cobra){
  const car = new THREE.Group();
  const camo = camuflado(); camo.repeat.set(1.1, .55);
  const camoCabine = camuflado(1024, 512, "#43464a"); camoCabine.repeat.set(1, .45);
  const pintura = new THREE.MeshStandardMaterial({ map:camo, roughness:.62, metalness:.25 });
  const pinturaCab = new THREE.MeshStandardMaterial({ map:camoCabine, roughness:.62, metalness:.25 });
  const preto = new THREE.MeshStandardMaterial({ color:0x0c0d0f, roughness:.55, metalness:.4 });
  const pretoFosco = new THREE.MeshStandardMaterial({ color:0x141518, roughness:.9, metalness:.1 });
  const vidro = new THREE.MeshPhysicalMaterial({ color:0x05070a, roughness:.06, metalness:.6, clearcoat:1, clearcoatRoughness:.05 });
  const cromo = new THREE.MeshStandardMaterial({ color:0xdddddd, roughness:.18, metalness:1 });
  const borracha = new THREE.MeshStandardMaterial({ color:0x111111, roughness:.95, metalness:0 });
  const branco = new THREE.MeshStandardMaterial({ color:0xeeeeee, roughness:.6 });
  const caixa = (w, h, d, mat, x, y, z, r = .04) => { const m = new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; car.add(m); return m; };
  const tubo = (raio, comp, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, comp, 20), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; car.add(m); return m; };
  const plano = (w, h, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; car.add(m); return m; };

  // carroceria (G-Class: caixa reta), capô e cabine
  caixa(4.5, .82, 1.9, pintura, -.03, .99, 0, .07);
  caixa(3.24, .7, 1.8, pinturaCab, -.64, 1.73, 0, .07);
  caixa(3.2, .06, 1.76, pretoFosco, -.64, 2.1, 0, .02);           // teto
  caixa(1.16, .05, 1.82, pintura, 1.64, 1.42, 0, .02);            // capô
  // vincos laterais (frisos pretos)
  [-1, 1].forEach(s => { caixa(4.42, .03, .02, preto, -.03, 1.36, s * .955, 0); caixa(4.42, .025, .02, preto, -.03, .86, s * .955, 0); });

  // vidros
  [-1, 1].forEach(s => {
    [[.6, .66], [-.35, .84], [-1.55, .96]].forEach(([x, w]) => plano(w, .46, vidro, x, 1.75, s * .905, s > 0 ? 0 : Math.PI));
    caixa(.06, .5, .02, preto, .2, 1.75, s * .905, 0); caixa(.06, .5, .02, preto, -.88, 1.75, s * .905, 0);
  });
  plano(1.5, .48, vidro, .985, 1.76, 0, Math.PI / 2);              // para-brisa
  plano(1.25, .44, vidro, -2.265, 1.76, 0, -Math.PI / 2);          // vidro traseiro
  caixa(.02, .04, 1.5, new THREE.MeshStandardMaterial({ color:0xff1a1a, emissive:0xff0000, emissiveIntensity:1.6 }), -2.27, 2.04, 0, 0); // brake light

  // adesivos laterais
  const ad = (frenteADireita, z, ry) => { const tex = adesivoLateral(cobra, frenteADireita);
    const m = plano(4.3, .84, new THREE.MeshStandardMaterial({ map:tex, transparent:true, roughness:.5, metalness:.1, polygonOffset:true, polygonOffsetFactor:-2 }), -.05, .99, z, ry); m.renderOrder = 2; };
  ad(true, .952, 0); ad(false, -.952, Math.PI);

  // frente: grade, faróis, para-choque e quebra-mato
  plano(1.0, .44, new THREE.MeshStandardMaterial({ map:placaTexto("BRAVA", 512, 220, { grade:true, px:96, skew:-.1 }), roughness:.4, metalness:.5 }), 2.222, 1.05, 0, Math.PI / 2);
  [-1, 1].forEach(s => {
    const f = new THREE.Group(); f.position.set(2.228, 1.1, s * .7);
    const anel = new THREE.Mesh(new THREE.TorusGeometry(.15, .022, 12, 40), cromo); anel.rotation.y = Math.PI / 2; f.add(anel);
    const lente = new THREE.Mesh(new THREE.CircleGeometry(.14, 40), new THREE.MeshStandardMaterial({ color:0x111418, emissive:0xdfe9ff, emissiveIntensity:.35, roughness:.1, metalness:.6 })); lente.rotation.y = Math.PI / 2; lente.position.x = .01; f.add(lente);
    const drl = new THREE.Mesh(new THREE.TorusGeometry(.11, .012, 8, 40, Math.PI * 1.3), new THREE.MeshStandardMaterial({ color:0xffffff, emissive:0xffffff, emissiveIntensity:2 })); drl.rotation.y = Math.PI / 2; drl.position.x = .02; f.add(drl);
    car.add(f);
    caixa(.16, .06, .14, new THREE.MeshStandardMaterial({ color:0x222222, emissive:0xffa53a, emissiveIntensity:.5 }), 2.1, 1.46, s * .82, .02); // pisca no paralama
  });
  caixa(.24, .3, 2.0, preto, 2.34, .62, 0, .05);                   // para-choque
  // quebra-mato tubular
  [-1, 1].forEach(s => { tubo(.035, .62, preto, 2.53, .74, s * .62); tubo(.035, .62, preto, 2.53, .74, s * .95); });
  tubo(.035, 1.95, preto, 2.53, 1.05, 0, Math.PI / 2); tubo(.035, 1.95, preto, 2.53, .45, 0, Math.PI / 2);
  tubo(.035, .24, preto, 2.42, 1.05, .9, 0, 0, Math.PI / 2); tubo(.035, .24, preto, 2.42, 1.05, -.9, 0, 0, Math.PI / 2);

  // traseira: lanternas, logos, placa, para-choque
  [-1, 1].forEach(s => {
    caixa(.04, .2, .3, new THREE.MeshStandardMaterial({ color:0x2a0000, emissive:0xff2020, emissiveIntensity:1.1, roughness:.3 }), -2.29, .86, s * .78, .02);
  });
  plano(.42, .2, new THREE.MeshStandardMaterial({ map:placaTexto("BRAVA", 256, 120, { fundo:"#3a3d41", px:70 }), transparent:false }), -2.285, 1.12, -.48, -Math.PI / 2);
  plano(.3, .16, new THREE.MeshStandardMaterial({ map:placaTexto("190", 256, 136, { fundo:"#3a3d41", px:90, fonte:"Anton, Impact, sans-serif" }) }), -2.285, 1.1, .5, -Math.PI / 2);
  plano(.46, .14, new THREE.MeshStandardMaterial({ map:placaTexto("GLC8P71V", 256, 80, { fundo:"#0a0a0a", px:44, fonte:"monospace", cor:"#4a6cff" }) }), -2.495, .7, 0, -Math.PI / 2);
  caixa(.22, .32, 2.0, preto, -2.38, .64, 0, .05);
  caixa(.03, .06, .3, preto, -2.285, 1.3, .42, .01);               // maçaneta

  // estribo, retrovisores, para-lamas
  [-1, 1].forEach(s => {
    caixa(1.95, .06, .2, preto, -.05, .55, s * 1.0, .02);
    caixa(.18, .16, .2, preto, 1.0, 1.55, s * 1.02, .04);
    [1.45, -1.45].forEach(x => { caixa(1.12, .14, .22, pretoFosco, x, .95, s * .99, .05); });
  });

  // rack de teto, giroflex e faróis auxiliares
  [-1, 1].forEach(s => caixa(3.0, .05, .05, preto, -.65, 2.2, s * .82, .02));
  [-1.9, -1.0, -.1, .7].forEach(x => caixa(.05, .05, 1.66, preto, x, 2.2, 0, .01));
  caixa(.14, .14, .14, preto, -2.1, 2.2, .82, .03); caixa(.14, .14, .14, preto, -2.1, 2.2, -.82, .03);
  const giro = [];
  const barra = new THREE.Group(); barra.position.set(.82, 2.26, 0); car.add(barra);
  const corpoBarra = new THREE.Mesh(new RoundedBoxGeometry(.18, .08, 1.5, 3, .03), preto); barra.add(corpoBarra);
  for(let k = 0; k < 8; k++){
    const azul = k < 4, mat = new THREE.MeshStandardMaterial({ color: azul ? 0x001a66 : 0x330000, emissive: azul ? 0x1f5bff : 0xff1f1f, emissiveIntensity:.2, roughness:.3 });
    const seg = new THREE.Mesh(new THREE.BoxGeometry(.19, .06, .16), mat); seg.position.z = -.63 + k * .18; barra.add(seg); giro.push({ mat, azul, k });
  }
  [-1, 1].forEach(s => { const sp = tubo(.07, .08, preto, -1.0, 2.3, s * .45, 0, 0, Math.PI / 2);
    const l = new THREE.Mesh(new THREE.CircleGeometry(.06, 20), new THREE.MeshStandardMaterial({ color:0xffffff, emissive:0xffffff, emissiveIntensity:.6 })); l.position.set(-.955, 2.3, s * .45); l.rotation.y = Math.PI / 2; car.add(l); });
  tubo(.008, .6, preto, -1.8, 2.5, -.6);                           // antena

  // rodas
  const roda = (x, z) => {
    const r = new THREE.Group(); r.position.set(x, .44, z); const s = Math.sign(z);
    const pneu = new THREE.Mesh(new THREE.CylinderGeometry(.44, .44, .33, 48, 1, true), borracha); pneu.rotation.x = Math.PI / 2; pneu.castShadow = true; r.add(pneu);
    [1, -1].forEach(l => { const parede = new THREE.Mesh(new THREE.RingGeometry(.33, .44, 48), borracha); parede.position.z = l * .165; if(l < 0) parede.rotation.y = Math.PI; r.add(parede); });
    const fundo = new THREE.Mesh(new THREE.CircleGeometry(.33, 40), new THREE.MeshStandardMaterial({ color:0x050506, roughness:.9 })); fundo.position.z = 0; if(s < 0) fundo.rotation.y = Math.PI; r.add(fundo);
    const faixa = new THREE.Mesh(new THREE.TorusGeometry(.375, .008, 6, 60), branco); faixa.position.z = s * .166; r.add(faixa);
    const aro = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .32, 48, 1, true), new THREE.MeshStandardMaterial({ color:0x0d0d0f, roughness:.35, metalness:.8, side:THREE.DoubleSide })); aro.rotation.x = Math.PI / 2; r.add(aro);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(.33, .012, 8, 60), cromo); lip.position.z = s * .163; r.add(lip);
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .02, 40), new THREE.MeshStandardMaterial({ color:0x8a8a8a, roughness:.5, metalness:.8 })); disco.rotation.x = Math.PI / 2; disco.position.z = s * .08; r.add(disco);
    const pinca = caixa(.12, .16, .07, branco, 0, 0, 0, .02); car.remove(pinca); pinca.position.set(.15, .1, s * .11); r.add(pinca);
    for(let k = 0; k < 10; k++){ const raio = new THREE.Mesh(new THREE.BoxGeometry(.3, .035, .03), new THREE.MeshStandardMaterial({ color:0x0b0b0d, roughness:.3, metalness:.9 }));
      raio.geometry.translate(.15, 0, 0); raio.rotation.z = k / 10 * Math.PI * 2; raio.position.z = s * .145; r.add(raio); }
    const cubo = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .04, 20), cromo); cubo.rotation.x = Math.PI / 2; cubo.position.z = s * .155; r.add(cubo);
    car.add(r); return r;
  };
  const rodas = [roda(1.45, .86), roda(1.45, -.86), roda(-1.45, .86), roda(-1.45, -.86)];
  return { car, giro, rodas };
}

export async function iniciarG63(el){
  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true, powerPreference:"high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 100); cam.position.set(7.2, 2.6, 6.2);

  try{ await document.fonts.load("400 100px Anton"); }catch(e){}
  let cobra = null; try{ cobra = await carregarImg("/img/cobra.png"); }catch(e){}
  const { car, giro, rodas } = montarG63(cobra); scene.add(car);

  // luz
  scene.add(new THREE.HemisphereLight(0xe8eefc, 0x0a0c10, .5));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(4, 8, 5); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left:-4, right:4, top:4, bottom:-4, near:1, far:20 }); sol.shadow.bias = -.0005; scene.add(sol);
  const contra = new THREE.DirectionalLight(0x5c8dff, 1.6); contra.position.set(-6, 3, -4); scene.add(contra);
  const luzAzul = new THREE.PointLight(0x1f5bff, 0, 6, 2), luzVerm = new THREE.PointLight(0xff2a2a, 0, 6, 2);
  luzAzul.position.set(.9, 2.6, -.5); luzVerm.position.set(.9, 2.6, .5); scene.add(luzAzul, luzVerm);

  // chão: sombra + brilho azul
  const chao = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.ShadowMaterial({ opacity:.55 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map:brilhoChao(), transparent:true, depthWrite:false })); halo.rotation.x = -Math.PI / 2; halo.position.y = .002; scene.add(halo);
  const anel = new THREE.Mesh(new THREE.RingGeometry(3.05, 3.08, 96), new THREE.MeshBasicMaterial({ color:0x2f6bff, transparent:true, opacity:.5 })); anel.rotation.x = -Math.PI / 2; anel.position.y = .003; scene.add(anel);

  const ctrl = new OrbitControls(cam, renderer.domElement);
  Object.assign(ctrl, { enableDamping:true, dampingFactor:.08, enablePan:false, enableZoom:true, minDistance:5.5, maxDistance:11,
    minPolarAngle:.35, maxPolarAngle:1.45, autoRotate:true, autoRotateSpeed:1.6 });
  ctrl.target.set(0, .95, 0);
  renderer.domElement.style.touchAction = "pan-y";
  let retoma = 0;
  ctrl.addEventListener("start", () => { ctrl.autoRotate = false; clearTimeout(retoma); });
  ctrl.addEventListener("end", () => { retoma = setTimeout(() => ctrl.autoRotate = true, 5000); });
  // a roda do mouse só dá zoom com Ctrl/⌘ (para não prender a rolagem da página)
  renderer.domElement.addEventListener("wheel", e => { ctrl.enableZoom = e.ctrlKey || e.metaKey; }, { capture:true, passive:true });

  const ajusta = () => { const w = el.clientWidth, h = el.clientHeight; if(!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h;
    const longe = w < 520 ? 1.25 : 1; cam.position.setLength(8.1 * longe); cam.updateProjectionMatrix(); };
  new ResizeObserver(ajusta).observe(el); ajusta();

  let visivel = true; new IntersectionObserver(es => visivel = es[0].isIntersecting, { threshold:0 }).observe(el);
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches; if(calmo) ctrl.autoRotate = false;
  const relogio = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if(!visivel) return;
    const t = relogio.getElapsedTime();
    // giroflex: azul e vermelho alternando em rajadas
    const fase = Math.floor(t * 7) % 8, ladoAzul = Math.floor(t * 1.75) % 2 === 0, pisca = fase % 2 === 0;
    giro.forEach(({ mat, azul }) => { const on = calmo ? .8 : (azul === ladoAzul && pisca) ? 4 : .15; mat.emissiveIntensity = on; });
    luzAzul.intensity = !calmo && ladoAzul && pisca ? 6 : 0; luzVerm.intensity = !calmo && !ladoAzul && pisca ? 6 : 0;
    ctrl.update(); renderer.render(scene, cam);
  });
  return { renderer };
}
