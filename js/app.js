const media = [
  { type:'video', title:'GTA VI Launch Trailer', desc:'Official Launch Trailer. Jason and Lucia on the darkest side of the sunniest place in America.', yt:'rz1B4B2yBZY', thumb:'https://img.youtube.com/vi/rz1B4B2yBZY/maxresdefault.jpg', group:'Trailers' },
  { type:'video', title:'GTA VI Trailer 2', desc:'Second official trailer — equal parts gameplay and cutscenes from Leonida.', yt:'VQRLujxTm3c', thumb:'https://img.youtube.com/vi/VQRLujxTm3c/maxresdefault.jpg', group:'Trailers' },
  { type:'image', title:'Launch Gallery Collage', desc:'Official November 2026 Launch Gallery screenshots from Rockstar.', src:'images/launch_gallery.webp', group:'Screenshots' },
  { type:'image', title:'Fleeca Heist', desc:'Jason and Lucia mid-robbery at a Fleeca bank branch.', src:'images/fleeca.jpg', group:'Screenshots' },
  { type:'image', title:'Neon Club', desc:'Jason and Lucia under purple and blue club lights.', src:'images/club.jpg', group:'Screenshots' },
  { type:'image', title:'Waterfront', desc:'Jason and Lucia on the waterfront with the Vice City skyline behind them.', src:'images/waterfront.jpg', group:'Screenshots' },
  { type:'image', title:'Leonida Keys Boat Party', desc:'Boat party in the Leonida Keys.', src:'images/boat.jpg', group:'Locations' },
  { type:'image', title:'Vice City Murals', desc:'Street scene under the overpass with vibrant murals.', src:'images/mural.jpg', group:'Locations' }
];

let scene, camera, renderer, raycaster, mouse;
let group = new THREE.Group();
let cards = [];
let isDragging = false;
let previousMouse = {x:0, y:0};
let velocity = {x:0, y:0};

function init() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js');
  }

  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a0014, 18, 45);

  camera = new THREE.PerspectiveCamera(58, window.innerWidth/window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 13);

  renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  document.getElementById('canvas').appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0x404040, 0.35);
  scene.add(ambient);
  const pink = new THREE.PointLight(0xff00ff, 1.2, 35);
  pink.position.set(6, 4, 6);
  scene.add(pink);
  const cyan = new THREE.PointLight(0x00ffff, 1.2, 35);
  cyan.position.set(-6, -4, 6);
  scene.add(cyan);

  scene.add(group);

  const positions = [
    [-5.2, 3.2, 0], [0, 3.2, 0.4], [5.2, 3.2, 0],
    [-5.2, 0.2, 0.6], [0, 0.2, 0], [5.2, 0.2, -0.4],
    [-5.2, -2.8, 0], [0, -2.8, 0.5]
  ];

  const textureLoader = new THREE.TextureLoader();

  media.forEach((item, i) => {
    const geometry = new THREE.PlaneGeometry(3.4, 1.91);
    const tex = textureLoader.load(item.type === 'video' ? item.thumb : item.src);
    const material = new THREE.MeshBasicMaterial({map:tex, side:THREE.DoubleSide});
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...positions[i]);
    mesh.userData = {...item, originalPos: mesh.position.clone()};
    group.add(mesh);
    cards.push(mesh);

    const borderGeo = new THREE.PlaneGeometry(3.55, 2.05);
    const color = item.group === 'Trailers' ? 0xff00ff : (item.group === 'Locations' ? 0x00ffaa : 0x00ffff);
    const borderMat = new THREE.MeshBasicMaterial({color, transparent:true, opacity:0.55, side:THREE.DoubleSide});
    const border = new THREE.Mesh(borderGeo, borderMat);
    border.position.z = -0.015;
    mesh.add(border);
  });

  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointerleave', onPointerUp);
  renderer.domElement.addEventListener('click', onClick);
  window.addEventListener('resize', onResize);

  animate();
}

function onPointerDown(e) {
  isDragging = true;
  previousMouse.x = e.clientX;
  previousMouse.y = e.clientY;
  velocity = {x:0, y:0};
}

function onPointerMove(e) {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

  if (isDragging) {
    const dx = e.clientX - previousMouse.x;
    const dy = e.clientY - previousMouse.y;
    group.position.x += dx * 0.018;
    group.position.y -= dy * 0.018;
    velocity.x = dx * 0.018;
    velocity.y = -dy * 0.018;
    previousMouse.x = e.clientX;
    previousMouse.y = e.clientY;
  }

  const tiltX = (e.clientY / window.innerHeight - 0.5) * 0.35;
  const tiltY = (e.clientX / window.innerWidth - 0.5) * 0.35;
  camera.rotation.x = tiltX;
  camera.rotation.y = tiltY;
}

function onPointerUp() { isDragging = false; }

function onClick(e) {
  if (Math.abs(velocity.x) > 0.04 || Math.abs(velocity.y) > 0.04) return;
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(cards);
  if (intersects.length > 0) openModal(intersects[0].object.userData);
}

function openModal(data) {
  const modal = document.getElementById('modal');
  const mediaDiv = document.getElementById('modal-media');
  document.getElementById('modal-title').textContent = data.title;
  document.getElementById('modal-desc').textContent = data.desc;

  if (data.type === 'video') {
    mediaDiv.innerHTML = `<iframe width="100%" height="420" src="https://www.youtube.com/embed/${data.yt}?autoplay=1&rel=0" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
  } else {
    mediaDiv.innerHTML = `<img src="${data.src}" style="max-height:420px;object-fit:contain;margin:0 auto;display:block;">`;
  }
  modal.style.display = 'flex';
}

function closeModal() {
  document.getElementById('modal').style.display = 'none';
  document.getElementById('modal-media').innerHTML = '';
}

function resetView() {
  group.position.set(0,0,0);
  camera.position.set(0,0,13);
  camera.rotation.set(0,0,0);
  cards.forEach(c => c.visible = true);
}

function focusGroup(groupName) {
  cards.forEach(card => {
    card.visible = card.userData.group === groupName;
  });
  group.position.set(0,0,0);
}

function focusTrailers() { focusGroup('Trailers'); }
function focusScreenshots() { focusGroup('Screenshots'); }
function focusLocations() { focusGroup('Locations'); }

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  requestAnimationFrame(animate);

  if (!isDragging) {
    group.position.x += velocity.x;
    group.position.y += velocity.y;
    velocity.x *= 0.94;
    velocity.y *= 0.94;
  }

  cards.forEach((card, i) => {
    if (card.visible) {
      card.position.y = card.userData.originalPos.y + Math.sin(Date.now() * 0.0012 + i * 0.7) * 0.09;
      card.rotation.y = Math.sin(Date.now() * 0.0006 + i) * 0.06;
    }
  });

  renderer.render(scene, camera);
}

window.resetView = resetView;
window.focusTrailers = focusTrailers;
window.focusScreenshots = focusScreenshots;
window.focusLocations = focusLocations;
window.closeModal = closeModal;

init();