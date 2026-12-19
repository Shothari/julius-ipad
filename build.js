// Builds the iPad web app from the official Julius 1.8.0 Emscripten page.
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const root = __dirname, out = path.join(root, 'site');
fs.mkdirSync(out, { recursive: true });

// --- original icon: a white column on a purple field ---
function png(size) {
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size;
    let c = [92, 24, 58];
    const cap = (v > .18 && v < .26 && u > .22 && u < .78) || (v > .26 && v < .31 && u > .28 && u < .72);
    const base = (v > .74 && v < .82 && u > .22 && u < .78) || (v > .69 && v < .74 && u > .28 && u < .72);
    const flute = v >= .31 && v <= .69 && [.33, .45, .57].some(a => u > a && u < a + .1);
    if (cap || base || flute) c = [242, 232, 210];
    raw.set(c, y * (size * 3 + 1) + 1 + x * 3);
  }
  const crc = b => { let c = ~0; for (const n of b) { c ^= n; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return (~c) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4), body = Buffer.concat([Buffer.from(t), d]), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(body)); return Buffer.concat([l, body, e]); };
  const h = Buffer.alloc(13); h.writeUInt32BE(size, 0); h.writeUInt32BE(size, 4); h[8] = 8; h[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
for (const s of [180, 192, 512]) fs.writeFileSync(path.join(out, `icon-${s}.png`), png(s));

let h = fs.readFileSync(path.join(root, 'x', 'julius.html'), 'utf8');
function swap(a, b) { if (!h.includes(a)) throw new Error('missing: ' + a.slice(0, 80)); h = h.replace(a, () => b); }

swap('<html lang=en-us>', '<html lang=fr>');
swap('<meta content="width=device-width,initial-scale=1"name=viewport><title>Julius</title>',
  '<meta name=viewport content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>Julius iPad</title>' +
  '<meta name=apple-mobile-web-app-capable content=yes><meta name=mobile-web-app-capable content=yes>' +
  '<meta name=apple-mobile-web-app-status-bar-style content=black><meta name=apple-mobile-web-app-title content="Julius">' +
  '<link rel=apple-touch-icon href=icon-180.png><link rel=manifest href=manifest.webmanifest>');
swap('<script async src=https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.4/FileSaver.min.js></script>',
  '<script crossorigin=anonymous src=https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.4/FileSaver.min.js></script>');
swap('<script async src=https://cdnjs.cloudflare.com/ajax/libs/jszip/3.5.0/jszip.min.js></script>',
  '<script crossorigin=anonymous src=https://cdnjs.cloudflare.com/ajax/libs/jszip/3.5.0/jszip.min.js></script>');
swap('url(https://raw.githubusercontent.com/bvschaik/julius/master/res/julius_512.png)', 'url(icon-512.png)');
swap('</style>', 'html,body{overflow:hidden;overscroll-behavior:none;width:100%;height:100%;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
  'canvas{touch-action:none}input#loadzip{display:none}#importButtons{display:none;position:relative;z-index:3}' +
  '#rotate{display:none;position:fixed;inset:0;z-index:10;background:#000;color:#fff;font:bold 20pt sans-serif;align-items:center;justify-content:center;text-align:center;padding:30px}' +
  '@media (orientation:portrait){#rotate{display:flex}}</style>');
swap('<h1>Julius <small>online</small></h1>', '<h1>Julius <small>pour iPad</small></h1>');
swap('>Play Julius</div>', '>Jouer</div>');
swap('value="Download Saves"', 'value="Exporter les sauvegardes"');
swap('value="Delete all files"', 'value="Supprimer tous les fichiers"');
swap('Are you sure you want to delete all files?<br><br>You will lose all your savegames', 'Supprimer tous les fichiers ?<br><br>Toutes vos sauvegardes seront perdues');
swap('value=YES', 'value=Oui'); swap('value=No>', 'value=Non>');
swap('<div class=version>v1.8.0</div>',
  '<div id=importButtons><input type=button id=pickZip value="Importer le zip du jeu"><input type=button id=pickDir value="Importer le dossier du jeu"></div>' +
  '<div class=version>Julius 1.8.0 (AGPL-3.0) - <a href=https://github.com/bvschaik/julius/tree/v1.8.0>code source</a></div>');
swap('<div class=version>', '<div id=iconBox><input type=button id=pickIcon value="Choisir mon icône"><div id=iconNote></div></div><div class=version>');
swap('</style>', 'input#loadicon{display:none}#iconBox{display:none;position:relative;z-index:3;text-align:center;font-size:11pt}</style>');
swap('<canvas id=canvas', '<input type=file id=loadicon accept="image/*"><canvas id=canvas');
swap('<canvas id=canvas', '<input type=file id=loadzip accept=.zip,application/zip><div id=rotate>Tournez l\'iPad à l\'horizontale</div><canvas id=canvas');

for (const [a, b] of [
  ['Waiting for JavaScript to load...', 'Chargement...'], ['Waiting for filesystem to load...', 'Ouverture du stockage...'],
  ['"Starting..."', '"Démarrage..."'], ['"Loading files... ("', '"Copie des fichiers... ("'],
  ['"Syncing filesystem, please wait..."', '"Enregistrement, patientez..."'], ['"Clearing old contents..."', '"Nettoyage..."'],
  ['"Preparing file load..."', '"Préparation..."'], ['"Opening zip file..."', '"Ouverture du zip..."'],
  ['The selected files are not a valid C3 installation<br><br>Deleting files...', 'Ces fichiers ne sont pas une installation de Caesar III valide<br><br>Suppression...'],
]) h = h.split(a).join(b);

swap(':void Module.showFirstScreen();Module.handleFSError(e)', ':void(location.search.indexOf("menu")<0?Module.startGame():Module.showFirstScreen());Module.handleFSError(e)');

swap('</head>', '<style>.boot div#infoLocation{background:#000;border-color:#000;color:#fff}.boot div#infoLocation::after,.boot #infoLocation h1,.boot #infoLocation .version,.boot #iconBox,.boot #spinner{display:none!important}</style><script>if(location.search.indexOf("menu")<0)document.documentElement.classList.add("boot")</script></head>');

// French import buttons, inserted before the compiled engine starts.
const extra = `<script>
(function(){
Object.defineProperty(window.screen,"width",{configurable:true,get:function(){return window.innerWidth}});
Object.defineProperty(window.screen,"height",{configurable:true,get:function(){return window.innerHeight}});
window.addEventListener("orientationchange",function(){setTimeout(function(){window.dispatchEvent(new Event("resize"))},300)});
var box=document.getElementById("importButtons"),zip=document.getElementById("loadzip");
function stop(e){e.stopPropagation()}
window.addFileUploadEventListeners=function(){document.documentElement.classList.remove("boot");box.style.display="block"};
var first=Module.showFirstScreen;Module.showFirstScreen=function(){document.documentElement.classList.remove("boot");first()};
window.removeEventListeners=function(){box.style.display="none";infoElement.removeEventListener("click",clickShowMainWindow,false)};
Module.createUploadMessage=function(){Module.addFilesMessage="Importez les fichiers de votre Caesar III"};
document.getElementById("pickZip").addEventListener("click",function(e){stop(e);zip.click()});
document.getElementById("pickDir").addEventListener("click",function(e){stop(e);dirElement.click()});
if(!("webkitdirectory" in dirElement))document.getElementById("pickDir").style.display="none";
zip.addEventListener("change",function(){if(zip.files.length){removeEventListeners();Module.loadDirFromInput(zip.files)}});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
})();
// Home screen icon chosen by the user: kept in localStorage on the device, never uploaded.
(function(){
var box=document.getElementById("iconBox"),input=document.getElementById("loadicon"),note=document.getElementById("iconNote");
function apply(url){
var l=document.createElement("link");l.rel="apple-touch-icon";l.href=url;
document.querySelector("link[rel=apple-touch-icon]").replaceWith(l);
var m=document.querySelector("link[rel=manifest]");if(m)m.remove();
var img=new Image();img.src=url;img.width=img.height=44;img.style.verticalAlign="middle";
note.textContent=" Faites maintenant Partager puis « Sur l'écran d'accueil »";note.prepend(img);
}
box.style.display="block";
if(navigator.standalone)note.textContent="Pour changer l'icône, ouvrez le lien dans Safari";
var saved=localStorage.getItem("icon");if(saved)apply(saved);
document.getElementById("pickIcon").addEventListener("click",function(e){e.stopPropagation();input.click()});
input.addEventListener("change",function(){
var file=input.files[0];if(!file)return;
var img=new Image();
img.onload=function(){var c=document.createElement("canvas");c.width=c.height=180;var x=c.getContext("2d"),side=Math.min(img.width,img.height);
x.imageSmoothingEnabled=side>=90;x.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,180,180);
var url=c.toDataURL("image/png");localStorage.setItem("icon",url);apply(url);URL.revokeObjectURL(img.src)};
img.onerror=function(){note.textContent="Cette image ne peut pas être lue"};
img.src=URL.createObjectURL(file);
});
})();
</script>`;
const engine = h.indexOf('<script>var Module=void 0');
if (engine < 0) throw new Error('engine script not found');
h = h.slice(0, engine) + extra + h.slice(engine);
fs.writeFileSync(path.join(out, 'index.html'), h);

fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({
  name: 'Julius iPad', short_name: 'Julius', lang: 'fr', start_url: './', scope: './', display: 'fullscreen', orientation: 'landscape',
  background_color: '#000000', theme_color: '#000000',
  icons: [192, 512].map(s => ({ src: `icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })),
}, null, 1));

fs.writeFileSync(path.join(out, 'sw.js'), `const C="julius-ipad-8";
const FILES=["./","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png",
"https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.4/FileSaver.min.js",
"https://cdnjs.cloudflare.com/ajax/libs/jszip/3.5.0/jszip.min.js"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("julius-ipad-")&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
const cached=()=>caches.match(e.request,{ignoreSearch:true});
e.respondWith(e.request.mode==="navigate"?fetch(e.request,{cache:"no-cache"}).then(r=>r.ok?r:cached().then(c=>c||r)).catch(cached):cached().then(r=>r||fetch(e.request)))});
`);
fs.copyFileSync(path.join(root, 'dl', 'LICENSE.txt'), path.join(out, 'LICENSE.txt'));
fs.copyFileSync(__filename, path.join(out, 'build.js'));
fs.writeFileSync(path.join(out, 'README.md'), `# Julius pour iPad

Version web de [Julius](https://github.com/bvschaik/julius) 1.8.0 (AGPL-3.0), installable sur l'écran d'accueil.
\`index.html\` est la version Emscripten officielle, modifiée par \`build.js\`.
Aucun fichier de Caesar III n'est fourni : il faut posséder le jeu.
`);
console.log('ok', fs.readdirSync(out));
