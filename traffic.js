import * as THREE from 'three';
import { GAME_CONFIG, kmhToMs, laneToX } from './config.js';

/**
 * 建立像素風格 NPC / 警車模型
 */
function createNpcMesh(type, isOncoming = false) {
  const group = new THREE.Group();
  const isTruck = type === 'truck';
  const isFast = type === 'fast';
  const isPolice = type === 'police';

  const bodyColors = isFast
    ? ['#ff2a6d', '#00f5d4', '#ffe600']
    : isTruck
      ? ['#ffffff', '#ffd166', '#39ff14']
      : ['#ffe600', '#ff6b00', '#ffffff', '#39ff14', '#00f5d4'];

  const color = isPolice ? '#111420' : bodyColors[Math.floor(Math.random() * bodyColors.length)];
  const width = isTruck ? 2.1 : 1.85;
  const height = isTruck ? 2.1 : isFast ? 0.95 : 1.25;
  const length = isTruck ? 5.2 : 3.9;

  // 高對比車身
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height * 0.6, length),
    new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: isPolice ? 0.15 : 0.28 })
  );
  body.position.y = height * 0.35;
  group.add(body);

  if (isPolice) {
    // 警車白色車門與車頂
    const doorStripe = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.04, height * 0.42, length * 0.42),
      new THREE.MeshLambertMaterial({ color: '#f8fafc', emissive: '#ffffff', emissiveIntensity: 0.18 })
    );
    doorStripe.position.set(0, height * 0.36, 0);
    group.add(doorStripe);
  }

  // 車頂座艙
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.84, height * 0.48, length * 0.52),
    new THREE.MeshLambertMaterial({ color: isPolice ? '#f8fafc' : isTruck ? '#ff9f1c' : '#121024' })
  );
  cabin.position.set(0, height * 0.78, isTruck ? -length * 0.16 : 0.15);
  group.add(cabin);

  let policeRed = null;
  let policeBlue = null;
  if (isPolice) {
    policeRed = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.22, 0.36),
      new THREE.MeshBasicMaterial({ color: '#ff1e42' })
    );
    policeRed.position.set(-0.35, height * 1.1, 0.1);
    policeBlue = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.22, 0.36),
      new THREE.MeshBasicMaterial({ color: '#2979ff' })
    );
    policeBlue.position.set(0.35, height * 1.1, 0.1);
    group.add(policeRed, policeBlue);
  }

  // 尾燈 (順向) 或 刺眼頭燈 (逆向來車)
  const lightMat = new THREE.MeshBasicMaterial({ color: isOncoming ? '#fff8cc' : '#ff1e42' });
  for (const side of [-1, 1]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(isOncoming ? 0.48 : 0.56, 0.26, 0.1), lightMat);
    lamp.position.set(side * (width * 0.32), height * 0.42, length / 2 + 0.03);
    group.add(lamp);
  }

  // 方向燈
  const leftBlinker = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.16, 0.1),
    new THREE.MeshBasicMaterial({ color: '#ff9f1c' })
  );
  leftBlinker.position.set(-width * 0.44, height * 0.32, length / 2 + 0.03);
  leftBlinker.visible = false;

  const rightBlinker = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.16, 0.1),
    new THREE.MeshBasicMaterial({ color: '#ff9f1c' })
  );
  rightBlinker.position.set(width * 0.44, height * 0.32, length / 2 + 0.03);
  rightBlinker.visible = false;

  group.add(leftBlinker, rightBlinker);

  if (window.innerWidth <= 900 || 'ontouchstart' in window) {
    group.scale.set(1.14, 1.16, 1.14);
  }

  return { group, width, length, leftBlinker, rightBlinker, policeRed, policeBlue };
}

/**
 * 建立 700 km/h 救護車模型
 */
export function createAmbulanceMesh() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 2.0, 5.4),
    new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#e2e8f0', emissiveIntensity: 0.35 })
  );
  body.position.y = 1.1;
  const redCrossH = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.32, 0.12),
    new THREE.MeshBasicMaterial({ color: '#ff1e42' })
  );
  redCrossH.position.set(0, 1.35, 2.72);
  const redCrossV = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 1.1, 0.12),
    new THREE.MeshBasicMaterial({ color: '#ff1e42' })
  );
  redCrossV.position.set(0, 1.35, 2.72);
  const sirenL = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.28, 0.4),
    new THREE.MeshBasicMaterial({ color: '#ff1e42' })
  );
  sirenL.position.set(-0.5, 2.25, 0.4);
  const sirenR = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.28, 0.4),
    new THREE.MeshBasicMaterial({ color: '#2979ff' })
  );
  sirenR.position.set(0.5, 2.25, 0.4);
  group.add(body, redCrossH, redCrossV, sirenL, sirenR);
  return { group, sirenL, sirenR };
}

/**
 * 建立發光 3D 像素愛心道具
 */
function createPixelHeartMesh() {
  const group = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({
    color: '#ff2e63',
    emissive: '#ff2e63',
    emissiveIntensity: 0.85,
  });

  const s = 0.22;
  const blocks = [
    [-2, 2], [-1, 2], [1, 2], [2, 2],
    [-2.5, 1], [-1.5, 1], [-0.5, 1], [0.5, 1], [1.5, 1], [2.5, 1],
    [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0],
    [-1, -1], [0, -1], [1, -1],
    [0, -2],
  ];
  const geo = new THREE.BoxGeometry(s, s, s * 1.4);
  for (const [bx, by] of blocks) {
    const cube = new THREE.Mesh(geo, mat);
    cube.position.set(bx * s, by * s, 0);
    group.add(cube);
  }

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 0.9, 12),
    new THREE.MeshBasicMaterial({ color: '#ff85a9', side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.85;
  group.add(ring);

  group.position.y = 1.15;
  return group;
}

/**
 * 建立發光 3D 像素星星道具
 */
function createPixelStarMesh() {
  const group = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({
    color: '#ffe066',
    emissive: '#ffb703',
    emissiveIntensity: 0.95,
  });

  const s = 0.24;
  const blocks = [
    [0, 2],
    [-1, 1], [0, 1], [1, 1],
    [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0],
    [-1, -1], [0, -1], [1, -1],
    [-1.5, -2], [1.5, -2],
  ];
  const geo = new THREE.BoxGeometry(s, s, s * 1.4);
  for (const [bx, by] of blocks) {
    const cube = new THREE.Mesh(geo, mat);
    cube.position.set(bx * s, by * s, 0);
    group.add(cube);
  }

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 0.9, 12),
    new THREE.MeshBasicMaterial({ color: '#fff3b0', side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.85;
  group.add(ring);

  group.position.y = 1.2;
  return group;
}

/**
 * 建立發光 3D 像素無敵鑽石
 */
function createPixelDiamondMesh() {
  const group = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({
    color: '#38bdf8',
    emissive: '#00f5d4',
    emissiveIntensity: 0.95,
  });
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.9, 4), mat);
  top.position.y = 0.45;
  const bottom = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.1, 4), mat);
  bottom.rotation.x = Math.PI;
  bottom.position.y = -0.55;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 1.05, 12),
    new THREE.MeshBasicMaterial({ color: '#7dd3fc', side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -1.0;
  group.add(top, bottom, ring);
  group.position.y = 1.25;
  return group;
}

export class TrafficManager {
  constructor(scene) {
    this.scene = scene;
    this.vehicles = [];
    this.pickups = [];
    this.stars = [];
    this.diamonds = [];
    this.spawnTimer = 0;
    this.heartSpawnTimer = 0;
    this.starSpawnTimer = 4;
    this.diamondSpawnTimer = 30;
    this.options = {
      twoWay: false,
      trafficDensity: 1.0,
      noHeal: false,
      maxHearts: GAME_CONFIG.MAX_HEARTS,
      endlessMode: false,
      policeMode: 'none',
      allowDiamond: false,
      seed: null,
    };
    this._rngState = 123456;
  }

  configure(opts = {}) {
    this.options = { ...this.options, ...opts };
    if (this.options.seed) {
      this._rngState = this.options.seed >>> 0;
    }
  }

  _rand() {
    if (!this.options.seed) return Math.random();
    let t = (this._rngState += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  reset() {
    for (const v of this.vehicles) this.scene.remove(v.mesh);
    for (const p of this.pickups) this.scene.remove(p.mesh);
    for (const st of this.stars) this.scene.remove(st.mesh);
    for (const dm of this.diamonds) this.scene.remove(dm.mesh);
    this.vehicles = [];
    this.pickups = [];
    this.stars = [];
    this.diamonds = [];
    this.spawnTimer = 0.6;
    this.heartSpawnTimer = this._nextHeartDelay();
    this.starSpawnTimer = this._nextStarDelay();
    this.diamondSpawnTimer = this._nextDiamondDelay();
  }

  _nextDiamondDelay() {
    const { DIAMOND_SPAWN_MIN_S, DIAMOND_SPAWN_MAX_S } = GAME_CONFIG;
    return DIAMOND_SPAWN_MIN_S + this._rand() * (DIAMOND_SPAWN_MAX_S - DIAMOND_SPAWN_MIN_S);
  }

  _spawnDiamond() {
    const busyLanes = new Set(
      this.vehicles.filter((v) => v.mesh.position.z < -130).map((v) => v.lane)
    );
    const preferred = this.options.twoWay ? [2, 3, 0, 1] : [0, 1, 2, 3];
    const freeLanes = preferred.filter((l) => !busyLanes.has(l));
    const lane = freeLanes.length > 0
      ? freeLanes[Math.floor(this._rand() * freeLanes.length)]
      : (this.options.twoWay ? 2 : Math.floor(this._rand() * GAME_CONFIG.NUM_LANES));

    const mesh = createPixelDiamondMesh();
    mesh.position.set(laneToX(lane), 1.25, -185);
    this.scene.add(mesh);
    this.diamonds.push({ mesh, lane });
  }

  _nextStarDelay() {
    const { STAR_SPAWN_MIN_S, STAR_SPAWN_MAX_S } = GAME_CONFIG;
    return STAR_SPAWN_MIN_S + this._rand() * (STAR_SPAWN_MAX_S - STAR_SPAWN_MIN_S);
  }

  _spawnStar() {
    const busyLanes = new Set(
      this.vehicles.filter((v) => v.mesh.position.z < -130).map((v) => v.lane)
    );
    const preferred = this.options.twoWay ? [2, 3, 0, 1] : [0, 1, 2, 3];
    const freeLanes = preferred.filter((l) => !busyLanes.has(l));
    const lane = freeLanes.length > 0
      ? freeLanes[Math.floor(this._rand() * freeLanes.length)]
      : (this.options.twoWay ? 2 : Math.floor(this._rand() * GAME_CONFIG.NUM_LANES));

    const mesh = createPixelStarMesh();
    mesh.position.set(laneToX(lane), 1.2, -185);
    this.scene.add(mesh);
    this.stars.push({ mesh, lane });
  }

  _nextHeartDelay() {
    const { HEART_SPAWN_MIN_S, HEART_SPAWN_MAX_S } = GAME_CONFIG;
    return HEART_SPAWN_MIN_S + Math.random() * (HEART_SPAWN_MAX_S - HEART_SPAWN_MIN_S);
  }

  _spawnHeart() {
    const busyLanes = new Set(
      this.vehicles.filter((v) => v.mesh.position.z < -130).map((v) => v.lane)
    );
    const preferred = this.options.twoWay ? [2, 3, 0, 1] : [0, 1, 2, 3];
    const freeLanes = preferred.filter((l) => !busyLanes.has(l));
    const lane = freeLanes.length > 0
      ? freeLanes[Math.floor(Math.random() * freeLanes.length)]
      : (this.options.twoWay ? 2 : Math.floor(Math.random() * GAME_CONFIG.NUM_LANES));

    const mesh = createPixelHeartMesh();
    mesh.position.set(laneToX(lane), 1.15, -185);
    this.scene.add(mesh);
    this.pickups.push({ mesh, lane });
  }

  _spawnWave(endlessKm = 0) {
    // 確保至少留 1~2 個安全車道
    const maxCount = this.options.trafficDensity > 1.25 && this._rand() < 0.35 ? 3 : 2;
    const count = this._rand() > 0.4 ? maxCount : 1;
    const lanes = [0, 1, 2, 3].sort(() => this._rand() - 0.5).slice(0, count);

    // 警車出現機率：無限模式隨距離提升（已減半為 4% -> 12%），警察關卡固定約 14%
    const policeChance = this.options.endlessMode
      ? Math.min(0.12, 0.04 + endlessKm * 0.003)
      : (this.options.policeMode === 'stealth' || this.options.policeMode === 'chase')
        ? 0.14
        : 0;

    for (const lane of lanes) {
      const isOncoming = this.options.twoWay && lane < 2;
      let type;
      if (!isOncoming && this._rand() < policeChance) {
        type = 'police';
      } else {
        const roll = this._rand();
        type = roll < 0.32 ? 'fast' : roll < 0.58 ? 'truck' : 'slow';
      }

      const speedKmh = type === 'police'
        ? 145
        : isOncoming
          ? 120 + this._rand() * 60
          : type === 'fast'
            ? 220 + this._rand() * 40
            : type === 'truck'
              ? 120 + this._rand() * 25
              : 140 + this._rand() * 35;

      const built = createNpcMesh(type, isOncoming);
      const zPos = -175 - this._rand() * 35;
      built.group.position.set(laneToX(lane), 0, zPos);
      this.scene.add(built.group);

      this.vehicles.push({
        mesh: built.group,
        leftBlinker: built.leftBlinker,
        rightBlinker: built.rightBlinker,
        policeRed: built.policeRed,
        policeBlue: built.policeBlue,
        width: built.width,
        length: built.length,
        type,
        isOncoming,
        policeChecked: false,
        lane,
        targetLane: lane,
        laneChangeState: 'idle',
        signalTimer: 0,
        speedMs: kmhToMs(speedKmh),
      });
    }
  }

  launchNpcsInLane(lane, prevZ, currZ) {
    const minZ = Math.min(prevZ, currZ) - 5.5;
    const maxZ = Math.max(prevZ, currZ) + 5.5;
    const laneX = laneToX(lane);
    for (const v of this.vehicles) {
      if (v.flying) continue;
      if (Math.abs(v.mesh.position.x - laneX) < 2.15 && v.mesh.position.z >= minZ && v.mesh.position.z <= maxZ) {
        v.flying = true;
        v.vy = 19 + Math.random() * 10;
        v.vx = (v.mesh.position.x >= laneX ? 1 : -1) * (9 + Math.random() * 9);
        v.rotSpeed = (Math.random() > 0.5 ? 1 : -1) * (7 + Math.random() * 6);
      }
    }
  }

  update(dt, playerSpeedMs, playerSpeedKmh, playerX, isInvincible, hearts, onCrash, onHeal, onPoliceTrigger, endlessKm = 0, onStar = null, diamondActive = false, onDiamond = null) {
    const baseDensity = this.options.twoWay
      ? this.options.trafficDensity * 0.72
      : this.options.trafficDensity;
    const dynamicDensity = this.options.endlessMode
      ? baseDensity + Math.min(0.65, endlessKm * 0.022)
      : baseDensity;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this._spawnWave(endlessKm);
      const baseInterval = Math.max(0.7, 1.45 - (playerSpeedMs - 90) * 0.008);
      this.spawnTimer = Math.max(0.55, baseInterval / dynamicDensity);
    }

    // 回血愛心
    if (!this.options.noHeal && hearts < this.options.maxHearts) {
      this.heartSpawnTimer -= dt;
      if (this.heartSpawnTimer <= 0) {
        this._spawnHeart();
        this.heartSpawnTimer = this._nextHeartDelay();
      }
    } else {
      this.heartSpawnTimer = this._nextHeartDelay();
    }

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.mesh.position.z += playerSpeedMs * dt;
      p.mesh.rotation.y += dt * 3.2;
      p.mesh.position.y = 1.15 + Math.sin(performance.now() * 0.006) * 0.15;

      const hitZ = Math.abs(p.mesh.position.z) < 2.2;
      const hitX = Math.abs(p.mesh.position.x - playerX) < 1.45;
      if (hitZ && hitX) {
        this.scene.remove(p.mesh);
        this.pickups.splice(i, 1);
        onHeal();
        continue;
      }

      if (p.mesh.position.z > 14) {
        this.scene.remove(p.mesh);
        this.pickups.splice(i, 1);
      }
    }

    // 隨機生成發光星星
    this.starSpawnTimer -= dt;
    if (this.starSpawnTimer <= 0) {
      this._spawnStar();
      this.starSpawnTimer = this._nextStarDelay();
    }

    for (let i = this.stars.length - 1; i >= 0; i--) {
      const st = this.stars[i];
      st.mesh.position.z += playerSpeedMs * dt;
      st.mesh.rotation.y += dt * 4.0;
      st.mesh.position.y = 1.2 + Math.sin(performance.now() * 0.008) * 0.16;

      const hitZ = Math.abs(st.mesh.position.z) < 2.3;
      const hitX = Math.abs(st.mesh.position.x - playerX) < 1.55;
      if (hitZ && hitX) {
        this.scene.remove(st.mesh);
        this.stars.splice(i, 1);
        if (onStar) onStar();
        continue;
      }

      if (st.mesh.position.z > 14) {
        this.scene.remove(st.mesh);
        this.stars.splice(i, 1);
      }
    }

    // 低機率生成無敵鑽石（無限模式 & 1v1 模式）
    if (this.options.allowDiamond) {
      this.diamondSpawnTimer -= dt;
      if (this.diamondSpawnTimer <= 0) {
        this._spawnDiamond();
        this.diamondSpawnTimer = this._nextDiamondDelay();
      }
    }

    for (let i = this.diamonds.length - 1; i >= 0; i--) {
      const dm = this.diamonds[i];
      dm.mesh.position.z += playerSpeedMs * dt;
      dm.mesh.rotation.y += dt * 4.5;
      dm.mesh.position.y = 1.25 + Math.sin(performance.now() * 0.008) * 0.18;

      const hitZ = Math.abs(dm.mesh.position.z) < 2.4;
      const hitX = Math.abs(dm.mesh.position.x - playerX) < 1.65;
      if (hitZ && hitX) {
        this.scene.remove(dm.mesh);
        this.diamonds.splice(i, 1);
        if (onDiamond) onDiamond();
        continue;
      }

      if (dm.mesh.position.z > 14) {
        this.scene.remove(dm.mesh);
        this.diamonds.splice(i, 1);
      }
    }

    const nowMs = performance.now();
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];

      // 被救護車或無敵鑽石撞飛到空中旋轉
      if (v.flying) {
        v.vy -= 26 * dt;
        v.mesh.position.y += v.vy * dt;
        v.mesh.position.x += v.vx * dt;
        v.mesh.position.z += (v.vz !== undefined ? v.vz : playerSpeedMs * 0.4) * dt;
        v.mesh.rotation.x += v.rotSpeed * dt;
        v.mesh.rotation.z += v.rotSpeed * 0.7 * dt;
        if (v.mesh.position.y < -6 || v.mesh.position.z > 20 || v.mesh.position.z < -260) {
          this.scene.remove(v.mesh);
          this.vehicles.splice(i, 1);
        }
        continue;
      }

      // 順向: 相對速度 = playerSpeed - npcSpeed；逆向: 相對速度 = playerSpeed + npcSpeed
      const relSpeed = v.isOncoming
        ? playerSpeedMs + v.speedMs
        : playerSpeedMs - v.speedMs;
      v.mesh.position.z += relSpeed * dt;

      // 警車車頂紅藍燈閃爍與超速觸發判定
      if (v.type === 'police') {
        const blink = Math.floor(nowMs / 150) % 2 === 0;
        if (v.policeRed) v.policeRed.visible = blink;
        if (v.policeBlue) v.policeBlue.visible = !blink;

        if (!v.policeChecked && v.mesh.position.z >= -1.5) {
          v.policeChecked = true;
          if (playerSpeedKmh > GAME_CONFIG.POLICE_TRIGGER_SPEED_KMH && onPoliceTrigger) {
            onPoliceTrigger();
          }
        }
      }

      // 順向快速車偶爾變換車道 (雙向模式限制在右側 2 線道內)
      if (!v.isOncoming && v.type === 'fast' && v.laneChangeState === 'idle' && v.mesh.position.z > -120 && v.mesh.position.z < -45) {
        if (Math.random() < 0.015) {
          const minLane = this.options.twoWay ? 2 : 0;
          const maxLane = GAME_CONFIG.NUM_LANES - 1;
          const dir = Math.random() > 0.5 ? 1 : -1;
          const nextLane = v.lane + dir;
          if (nextLane >= minLane && nextLane <= maxLane) {
            v.targetLane = nextLane;
            v.laneChangeState = 'signaling';
            v.signalTimer = 1.5;
          }
        }
      }

      if (v.laneChangeState === 'signaling') {
        v.signalTimer -= dt;
        const blink = Math.floor(nowMs / 180) % 2 === 0;
        v.leftBlinker.visible = v.targetLane < v.lane && blink;
        v.rightBlinker.visible = v.targetLane > v.lane && blink;
        if (v.signalTimer <= 0) {
          v.laneChangeState = 'changing';
        }
      } else if (v.laneChangeState === 'changing') {
        const targetX = laneToX(v.targetLane);
        v.mesh.position.x += (targetX - v.mesh.position.x) * Math.min(1, dt * 4.5);
        if (Math.abs(targetX - v.mesh.position.x) < 0.08) {
          v.mesh.position.x = targetX;
          v.lane = v.targetLane;
          v.laneChangeState = 'idle';
          v.leftBlinker.visible = false;
          v.rightBlinker.visible = false;
        }
      }

      // 碰撞判定（鑽石無敵狀態：撞飛 NPC 且不扣血）
      const hitZ = Math.abs(v.mesh.position.z) < v.length / 2 + 1.1;
      const hitX = Math.abs(v.mesh.position.x - playerX) < v.width / 2 + 0.72;
      if (hitZ && hitX) {
        if (diamondActive) {
          v.flying = true;
          v.vy = 20 + Math.random() * 10;
          v.vx = (v.mesh.position.x >= playerX ? 1 : -1) * (12 + Math.random() * 10);
          v.vz = -(38 + Math.random() * 22); // 往斜前方（左前或右前）飛出
          v.rotSpeed = (Math.random() > 0.5 ? 1 : -1) * (7 + Math.random() * 6);
          continue;
        } else if (!isInvincible) {
          this.scene.remove(v.mesh);
          this.vehicles.splice(i, 1);
          onCrash();
          continue;
        }
      }

      if (v.mesh.position.z > 16 || v.mesh.position.z < -260) {
        this.scene.remove(v.mesh);
        this.vehicles.splice(i, 1);
      }
    }
  }
}
