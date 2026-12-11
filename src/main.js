
import './style.css';
import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b7d0);
scene.fog = new THREE.Fog(0x91b7d0, 45, 180);

const camera = new THREE.PerspectiveCamera(
  65, innerWidth / innerHeight, 0.1, 300
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xcceaff, 0x555044, 2));

const sun = new THREE.DirectionalLight(0xffe3bd, 2.5);
sun.position.set(-30, 60, 30);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const mat = (color, roughness = 0.8) =>
  new THREE.MeshStandardMaterial({
    color, roughness
  });

const grassMat = mat(0x567d49);
const roadMat = mat(0x33373c);
const sidewalkMat = mat(0x999b98);

// Земля
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  grassMat
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.08;
ground.receiveShadow = true;
scene.add(ground);

// Создание объектов
function cube(x, y, z, sx, sy, sz, color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    mat(color)
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

// Дороги
cube(0, 0, 0, 14, 0.12, 190, 0x303338);
cube(0, 0, 0, 190, 0.12, 14, 0x303338);

// Разметка
for (let i = -85; i <= 85; i += 10) {
  cube(0, 0.07, i, 0.22, 0.02, 4, 0xffffff);
  cube(i, 0.07, 0, 4, 0.02, 0.22, 0xffffff);
}

// Тротуары
for (let i = -1; i <= 1; i += 2) {
  cube(i * 9, 0.1, 0, 3, 0.2, 190, 0xb2b2a9);
  cube(0, 0.1, i * 9, 190, 0.2, 3, 0xb2b2a9);
}

// Здания
const buildingColors = [
  0xb7a995, 0x999da8, 0xc1b8a5,
  0x777e88, 0xd1c5b3, 0x8b9b9d
];

for (let x = -80; x <= 80; x += 20) {
  for (let z = -80; z <= 80; z += 20) {
    if (Math.abs(x) < 13 || Math.abs(z) < 13) continue;

    const height = 8 + Math.random() * 18;
    const color = buildingColors[
      Math.floor(Math.random() * buildingColors.length)
    ];

    cube(x, height / 2, z, 13, height, 13, color);

    // Окна
    for (let y = 3; y < height - 1; y += 3) {
      for (let side = -1; side <= 1; side++) {
        cube(
          x + side * 3.5,
          y,
          z + 6.56,
          1.7, 1.5, 0.08,
          0x8fc9dc
        );
      }
    }
  }
}

// Магазин
const shop = new THREE.Group();
shop.position.set(17, 0, 15);
scene.add(shop);

const shopBody = new THREE.Mesh(
  new THREE.BoxGeometry(9, 6, 7),
  mat(0x96765b)
);
shopBody.position.y = 3;
shop.add(shopBody);

const shopSign = new THREE.Mesh(
  new THREE.BoxGeometry(5, 1, 0.2),
  mat(0x19a66a)
);
shopSign.position.set(0, 5, 3.6);
shop.add(shopSign);

// Персонаж
const player = new THREE.Group();
scene.add(player);

const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.45, 0.9, 4, 8),
  mat(0x285baf)
);
body.position.y = 1.15;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.28, 12, 12),
  mat(0xe6b58d)
);
head.position.y = 2;
player.add(head);

player.position.set(0, 0, 0);

// Прохожие
const pedestrians = [];

for (let i = 0; i < 14; i++) {
  const npc = new THREE.Group();

  const color = Math.random() * 0xffffff;
  const npcBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.35, 0.8, 3, 7),
    mat(color)
  );
  npcBody.position.y = 1;
  npc.add(npcBody);

  const npcHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.23, 8, 8),
    mat(0xe6b58d)
  );
  npcHead.position.y = 1.8;
  npc.add(npcHead);

  npc.position.set(
    (Math.random() - 0.5) * 90,
    0,
    (Math.random() - 0.5) * 90
  );

  scene.add(npc);

  pedestrians.push({
    mesh: npc,
    direction: Math.random() * Math.PI * 2,
    speed: 0.7 + Math.random()
  });
}

// Создание машин
const cars = [];

function createCar(x, z, color, moving = false) {
  const car = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.8, 4),
    mat(color, 0.35)
  );
  base.position.y = 0.8;
  car.add(base);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.7, 2),
    mat(0x354b5a, 0.3)
  );
  roof.position.y = 1.5;
  car.add(roof);

  for (const xSide of [-0.85, 0.85]) {
    for (const zSide of [-1.25, 1.25]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 0.25, 12),
        mat(0x151515)
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(xSide, 0.45, zSide);
      car.add(wheel);
    }
  }

  car.position.set(x, 0, z);
  car.userData.moving = moving;
  car.userData.speed = 0;
  scene.add(car);
  cars.push(car);
  return car;
}

createCar(-4, 25, 0xd83c36, true);
createCar(4, -25, 0x2266aa, true);
createCar(30, 4, 0xe5c23b, true);
createCar(-30, -4, 0xeeeeee, true);
createCar(22, 25, 0x25a879);
createCar(-22, -25, 0x8855aa);

// Светофоры
const trafficLights = [];

for (const position of [
  [9, 0, 9], [-9, 0, 9],
  [9, 0, -9], [-9, 0, -9]
]) {
  const light = new THREE.Group();

  const pole = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 5, 0.2),
    mat(0x333333)
  );
  pole.position.y = 2.5;
  light.add(pole);

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 2, 0.5),
    mat(0x151515)
  );
  box.position.y = 4.5;
  light.add(box);

  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.23),
    mat(0xff3333, 0.3)
  );
  lamp.position.set(0, 5, 0.3);
  light.add(lamp);

  light.position.set(...position);
  scene.add(light);
  trafficLights.push(lamp);
}

// Управление
const keys = {};
let joyX = 0;
let joyY = 0;
let jumping = false;
let velocityY = 0;
let money = 1000;
let hasGun = false;
let driving = false;
let currentCar = null;
let health = 100;

window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener('keyup', e => {
  keys[e.key.toLowerCase()] = false;
});

function holdButton(id, key) {
  const button = document.getElementById(id);

  button.addEventListener('pointerdown', e => {
    e.preventDefault();
    keys[key] = true;
  });

  for (const event of ['pointerup', 'pointercancel', 'pointerleave']) {
    button.addEventListener(event, () => {
      keys[key] = false;
    });
  }
}

holdButton('jump', ' ');
holdButton('run', 'shift');
holdButton('fight', 'f');
holdButton('shoot', 'g');
holdButton('action', 'e');

// Джойстик
const joystick = document.getElementById('joystick');
const stick = document.getElementById('stick');

let joystickPointer = null;

joystick.addEventListener('pointerdown', e => {
  joystickPointer = e.pointerId;
  joystick.setPointerCapture(e.pointerId);
  moveJoystick(e);
});

joystick.addEventListener('pointermove', e => {
  if (e.pointerId === joystickPointer) moveJoystick(e);
});

function moveJoystick(e) {
  const rect = joystick.getBoundingClientRect();
  let x = e.clientX - rect.left - rect.width / 2;
  let y = e.clientY - rect.top - rect.height / 2;

  const length = Math.hypot(x, y);
  const max = 42;

  if (length > max) {
    x = x / length * max;
    y = y / length * max;
  }

  joyX = x / max;
  joyY = y / max;

  stick.style.transform = `translate(${x}px, ${y}px)`;
}

function resetJoystick() {
  joystickPointer = null;
  joyX = 0;
  joyY = 0;
  stick.style.transform = 'translate(0,0)';
}

joystick.addEventListener('pointerup', resetJoystick);
joystick.addEventListener('pointercancel', resetJoystick);

// Магазин
const shopPanel = document.getElementById('shop-panel');

document.getElementById('buy').onclick = () => {
  if (money >= 500 && !hasGun) {
    money -= 500;
    hasGun = true;
    updateMoney();
    showMessage('Пистолет куплен!');
  } else if (hasGun) {
    showMessage('У тебя уже есть пистолет');
  } else {
    showMessage('Недостаточно денег!');
  }
};

function updateMoney() {
  document.getElementById('money').textContent = '$ ' + money;
}

let messageTimer;

function showMessage(text) {
  const el = document.getElementById('message');
  el.textContent = text;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => {
    el.textContent = 'CITY LIFE 3D';
  }, 2500);
}

// Действия
function distance(a, b) {
  return a.position.distanceTo(b.position);
}

function action() {
  if (!driving) {
    let nearest = null;
    let best = 5;

    for (const car of cars) {
      const d = distance(player, car);
      if (d < best) {
        best = d;
        nearest = car;
      }
    }

    if (nearest) {
      currentCar = nearest;
      driving = true;
      showMessage('Ты сел в машину!');
      return;
    }
  } else {
    driving = false;
    player.position.copy(currentCar.position);
    player.position.x += 2.5;
    currentCar.userData.speed = 0;
    currentCar = null;
    showMessage('Ты вышел из машины');
  }
}

document.getElementById('action').addEventListener('click', action);

function fight() {
  let target = null;
  let best = 2.5;

  for (const npc of pedestrians) {
    const d = distance(player, npc.mesh);
    if (d < best) {
      best = d;
      target = npc;
    }
  }

  if (target) {
    target.mesh.position.x += 2;
    showMessage('Удар!');
  } else {
    showMessage('Рядом никого нет');
  }
}

function shoot() {
  if (!hasGun) {
    showMessage('Сначала купи пистолет!');
    return;
  }

  // Игровой визуальный эффект выстрела
  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(0.12),
    new THREE.MeshBasicMaterial({ color: 0xffdd55 })
  );

  const direction = new THREE.Vector3(
    Math.sin(player.rotation.y),
    0,
    Math.cos(player.rotation.y)
  );

  flash.position.copy(player.position);
  flash.position.y += 1.4;
  flash.position.add(direction.clone().multiplyScalar(1.5));

  scene.add(flash);

  setTimeout(() => scene.remove(flash), 120);

  showMessage('Выстрел!');
}

let previousTime = 0;

function update(delta) {
  const forward = joyY + (keys['w'] || keys['arrowup'] ? -1 : 0)
    + (keys['s'] || keys['arrowdown'] ? 1 : 0);

  const sideways = joyX + (keys['d'] || keys['arrowright'] ? 1 : 0)
    + (keys['a'] || keys['arrowleft'] ? -1 : 0);

  const moving = Math.hypot(forward, sideways) > 0.1;
  const running = keys['shift'];
  const speed = running ? 9 : 5;

  if (keys['e']) {
    keys['e'] = false;
    action();
  }

  if (keys['f']) {
    keys['f'] = false;
    fight();
  }

  if (keys['g']) {
    keys['g'] = false;
    shoot();
  }

  if (driving && currentCar) {
    currentCar.userData.speed +=
      (-forward * 12 - currentCar.userData.speed) * delta * 2;

    currentCar.position.z +=
      Math.cos(currentCar.rotation.y) *
      currentCar.userData.speed * delta;

    currentCar.position.x +=
      Math.sin(currentCar.rotation.y) *
      currentCar.userData.speed * delta;

    currentCar.rotation.y += sideways * delta * 1.8;

    player.position.copy(currentCar.position);
  } else {
    if (moving) {
      const length = Math.hypot(forward, sideways);
      const dx = sideways / length;
      const dz = forward / length;

      player.position.x += dx * speed * delta;
      player.position.z += dz * speed * delta;

      player.rotation.y = Math.atan2(dx, -dz);
    }
  }

  // Прыжок
  if (keys[' '] && !jumping && !driving) {
    jumping = true;
    velocityY = 7;
    keys[' '] = false;
  }

  if (jumping) {
    player.position.y += velocityY * delta;
    velocityY -= 18 * delta;

    if (player.position.y <= 0) {
      player.position.y = 0;
      jumping = false;
      velocityY = 0;
    }
  }

  // Ограничение города
  player.position.x = THREE.MathUtils.clamp(
    player.position.x, -94, 94
  );
  player.position.z = THREE.MathUtils.clamp(
    player.position.z, -94, 94
  );

  // Прохожие
  for (const npc of pedestrians) {
    const p = npc.mesh.position;

    p.x += Math.sin(npc.direction) * npc.speed * delta;
    p.z += Math.cos(npc.direction) * npc.speed * delta;

    if (Math.random() < 0.003) {
      npc.direction += (Math.random() - 0.5) * 2;
    }

    if (Math.abs(p.x) > 90 || Math.abs(p.z) > 90) {
      npc.direction += Math.PI;
    }
  }

  // Движение городских автомобилей
  for (const car of cars) {
    if (car === currentCar) continue;

    if (car.userData.moving) {
      car.position.z += 3 * delta;

      if (car.position.z > 95) {
        car.position.z = -95;
      }
    }
  }

  // Магазин рядом с игроком
  shopPanel.style.display =
    distance(player, shop) < 12 ? 'block' : 'none';

  // Камера от третьего лица
  const offset = new THREE.Vector3(
    0, 6, 10
  );

  offset.applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    player.rotation.y
  );

  const targetCamera = player.position.clone().add(offset);

  camera.position.lerp(targetCamera, 5 * delta);

  camera.lookAt(
    player.position.x,
    player.position.y + 1.2,
    player.position.z
  );
}

// Загрузка ровно 10 секунд
const loading = document.getElementById('loading');
const gameUI = document.getElementById('game-ui');
const progress = document.getElementById('progress');
const percent = document.getElementById('load-percent');

const startTime = performance.now();

function loadingLoop(now) {
  const value = Math.min((now - startTime) / 10000, 1);
  progress.style.width = (value * 100) + '%';
  percent.textContent = Math.floor(value * 100) + '%';

  if (value < 1) {
    requestAnimationFrame(loadingLoop);
  } else {
    loading.style.display = 'none';
    gameUI.style.display = 'block';
    animate(performance.now());
  }
}

function animate(time) {
  requestAnimationFrame(animate);

  const delta = Math.min((time - previousTime) / 1000, 0.04);
  previousTime = time;

  update(delta);
  renderer.render(scene, camera);
}

document.getElementById('fullscreen').onclick = async () => {
  try {
    await document.documentElement.requestFullscreen();
    if (screen.orientation?.lock) {
      await screen.orientation.lock('landscape');
    }
  } catch (error) {
    showMessage('Поверни телефон горизонтально');
  }
};

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

requestAnimationFrame(loadingLoop);
