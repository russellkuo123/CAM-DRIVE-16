import * as THREE from 'three';
import { GAME_CONFIG } from './config.js';

/**
 * 產生像素風格大樓窗戶貼圖
 */
function createBuildingTexture(accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0d0b22';
  ctx.fillRect(0, 0, 16, 32);

  for (let y = 2; y < 30; y += 3) {
    for (let x = 2; x < 14; x += 3) {
      if (Math.random() > 0.42) {
        ctx.fillStyle = Math.random() > 0.85 ? accentHex : '#2a2b6e';
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * 產生像素風格柏油路面與車道線貼圖
 */
function createRoadTexture(twoWay = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#151326';
  ctx.fillRect(0, 0, 64, 64);

  // 細微像素柏油顆粒
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? '#1b1833' : '#100e1e';
    ctx.fillRect(Math.floor(Math.random() * 64), Math.floor(Math.random() * 64), 1, 1);
  }

  // 兩側實線
  ctx.fillStyle = twoWay ? '#ff9f1c' : '#35e8ff';
  ctx.fillRect(1, 0, 2, 64);
  ctx.fillRect(61, 0, 2, 64);

  // 4 車道分隔虛線 (位於 16, 32, 48)
  ctx.fillStyle = '#d9e8ff';
  for (const lx of [16, 48]) {
    ctx.fillRect(lx - 1, 6, 2, 24);
  }

  if (twoWay) {
    // 雙向道路中央雙黃實線
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(30, 0, 2, 64);
    ctx.fillRect(33, 0, 2, 64);
  } else {
    ctx.fillStyle = '#d9e8ff';
    ctx.fillRect(31, 6, 2, 24);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 16);
  return tex;
}

export class GameScene {
  constructor(canvas) {
    this.canvas = canvas;
    const isMobile = window.innerWidth <= 900 || 'ontouchstart' in window;
    this.isMobile = isMobile;
    const renderW = isMobile ? 256 : GAME_CONFIG.PIXEL_WIDTH;
    const renderH = isMobile ? 144 : GAME_CONFIG.PIXEL_HEIGHT;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.setSize(renderW, renderH, false);
    this.renderer.setPixelRatio(1);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#09051a');
    this.scene.fog = new THREE.Fog('#160830', 55, 220);

    this.camera = new THREE.PerspectiveCamera(
      isMobile ? 64 : 72,
      GAME_CONFIG.PIXEL_WIDTH / GAME_CONFIG.PIXEL_HEIGHT,
      0.1,
      260
    );

    // 玩家車輛群組（包含第一人稱駕駛艙與攝影機）
    this.playerRig = new THREE.Group();
    this.playerRig.position.set(0, 0, 0);
    this.scene.add(this.playerRig);

    this.camera.position.set(0, 1.35, 0.25);
    this.playerRig.add(this.camera);

    this.roadTextureOneWay = createRoadTexture(false);
    this.roadTextureTwoWay = createRoadTexture(true);
    this.roadTexture = this.roadTextureOneWay;
    this.roadMesh = null;
    this.groundMesh = null;
    this.leftRail = null;
    this.rightRail = null;
    this.currentMapId = 'city';
    this.sceneryChunks = [];
    this.ambientStrips = [];
    this.streetBulbs = [];
    this.hemiLight = null;
    this.dirLight = null;
    this.sunMesh = null;
    this.moonMesh = null;
    this.cockpitGroup = null;
    this.hoodMat = null;
    this.dashMat = null;
    this.pillarMat = null;
    this.steeringWheel = null;
    this.currentTheme = null;
    this.finishArch = null;
    this.opponentCar = null;
    this.tunnelGroup = null;
    this.pyramidTunnelGroup = null;
    this.snowTunnelGroup = null;
    this.rainbowGroup = null;
    this.desertMummyGroup = null;
    this.desertSphinxGroup = null;
    this.auroraMeshes = [];
    this.skyExtras = [];
    this.ambulanceWarningStrip = null;
    this.shakeTimer = 0;
    this.flipTimer = 0;
    this.flipDuration = 1.25;

    this._skyColors = {
      sunrise: new THREE.Color('#ff7b54'),
      day: new THREE.Color('#3b8eea'),
      sunset: new THREE.Color('#c83e6c'),
      night: new THREE.Color('#09051a'),
    };
    this._fogColors = {
      sunrise: new THREE.Color('#ffb26b'),
      day: new THREE.Color('#7ec8ff'),
      sunset: new THREE.Color('#ff6f59'),
      night: new THREE.Color('#160830'),
    };

    this._buildLights();
    this._buildSkyAndRoad();
    this._buildAuroraAndClouds();
    this._buildAmbulanceWarning();
    this._buildCityTunnel();
    this._buildDesertAndSnowTunnels();
    this._buildDesertLandmarks();
    this._buildCityScenery();
    this._buildFinishArch();
    this._buildOpponentCar();
    this._buildCockpit();
  }

  _buildLights() {
    this.hemiLight = new THREE.HemisphereLight('#ffd1a9', '#241838', 1.2);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight('#ff9a62', 1.0);
    this.dirLight.position.set(10, 30, -20);
    this.scene.add(this.dirLight);
  }

  _buildSkyAndRoad() {
    // 遠方太陽與月亮（依賽程進度交替升降）
    this.sunMesh = new THREE.Mesh(
      new THREE.CircleGeometry(22, 16),
      new THREE.MeshBasicMaterial({ color: '#ffd166', fog: false })
    );
    this.sunMesh.position.set(0, 14, -215);
    this.scene.add(this.sunMesh);

    this.moonMesh = new THREE.Mesh(
      new THREE.CircleGeometry(15, 16),
      new THREE.MeshBasicMaterial({ color: '#e6f7ff', fog: false, transparent: true, opacity: 0 })
    );
    this.moonMesh.position.set(22, 42, -210);
    this.scene.add(this.moonMesh);

    // 地面道路
    const roadGeo = new THREE.PlaneGeometry(GAME_CONFIG.ROAD_HALF_WIDTH * 2, 260);
    const roadMat = new THREE.MeshBasicMaterial({ map: this.roadTexture });
    this.roadMesh = new THREE.Mesh(roadGeo, roadMat);
    this.roadMesh.rotation.x = -Math.PI / 2;
    this.roadMesh.position.set(0, 0, -110);
    this.scene.add(this.roadMesh);

    // 道路兩側延伸地面（沙漠/雪地/海灘/都市）
    const groundGeo = new THREE.PlaneGeometry(240, 260);
    const groundMat = new THREE.MeshBasicMaterial({ color: '#090717' });
    this.groundMesh = new THREE.Mesh(groundGeo, groundMat);
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.position.set(0, -0.05, -110);
    this.scene.add(this.groundMesh);

    // 左右護欄
    const railGeo = new THREE.BoxGeometry(0.4, 0.75, 260);
    const railMat = new THREE.MeshBasicMaterial({ color: '#2b2459' });
    this.leftRail = new THREE.Mesh(railGeo, railMat);
    this.leftRail.position.set(-GAME_CONFIG.ROAD_HALF_WIDTH - 0.2, 0.37, -110);
    this.rightRail = new THREE.Mesh(railGeo, railMat);
    this.rightRail.position.set(GAME_CONFIG.ROAD_HALF_WIDTH + 0.2, 0.37, -110);
    this.scene.add(this.leftRail, this.rightRail);
  }

  _buildAuroraAndClouds() {
    // 雪地極光條帶（覆蓋整面天空）
    const auroraColors = ['#2dd4bf', '#34d399', '#a855f7', '#38bdf8', '#22d3ee', '#c084fc'];
    for (let i = 0; i < 8; i++) {
      const geo = new THREE.BoxGeometry(220, 14 + (i % 2) * 8, 2);
      const mat = new THREE.MeshBasicMaterial({
        color: auroraColors[i % auroraColors.length],
        transparent: true,
        opacity: 0.36,
        fog: false,
      });
      const band = new THREE.Mesh(geo, mat);
      band.position.set((i - 3.5) * 42, 34 + (i % 4) * 14, -185 - (i % 3) * 10);
      band.rotation.z = (i % 2 === 0 ? 1 : -1) * (0.08 + (i % 3) * 0.04);
      band.visible = false;
      this.scene.add(band);
      this.auroraMeshes.push(band);
    }

    // 沙灘白雲（前方稀疏不擋太陽，左右兩側椰子樹後方遠處天空加多）
    for (let i = 0; i < 6; i++) {
      const cloud = new THREE.Mesh(
        new THREE.BoxGeometry(20 + (i % 3) * 8, 5.0, 4),
        new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })
      );
      const side = i % 2 === 0 ? -1 : 1;
      const xSpread = side * (36 + (i % 3) * 18);
      const ySpread = 34 + (i % 3) * 10;
      cloud.position.set(xSpread, ySpread, -175 - (i % 3) * 12);
      cloud.visible = false;
      this.scene.add(cloud);
      this.skyExtras.push({ mesh: cloud, kind: 'cloud', baseX: cloud.position.x, speed: 0.9 + (i % 2) * 0.4 });
    }
    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const sideCloud = new THREE.Mesh(
        new THREE.BoxGeometry(26 + (i % 3) * 14, 6.2, 4),
        new THREE.MeshBasicMaterial({ color: '#f8fafc', fog: false })
      );
      sideCloud.position.set(
        side * (92 + (i % 4) * 24),
        20 + (i % 4) * 9,
        -115 - (i % 5) * 16
      );
      sideCloud.visible = false;
      this.scene.add(sideCloud);
      this.skyExtras.push({ mesh: sideCloud, kind: 'cloud', baseX: sideCloud.position.x, speed: 0.7 + (i % 3) * 0.35 });
    }

    // 沙灘熱氣球（僅放置在道路左右兩側天空）
    const balloonColors = ['#ff2e63', '#ffe066', '#35e8ff', '#a855f7', '#ff6b00', '#22c55e'];
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const bGroup = new THREE.Group();
      const dome = new THREE.Mesh(
        new THREE.BoxGeometry(9, 10, 9),
        new THREE.MeshBasicMaterial({ color: balloonColors[i], fog: false })
      );
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(9.4, 2.4, 9.4),
        new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })
      );
      const basket = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 2.4, 3.0),
        new THREE.MeshBasicMaterial({ color: '#78350f', fog: false })
      );
      basket.position.y = -7.8;
      bGroup.add(dome, stripe, basket);
      bGroup.position.set(side * (48 + (i % 3) * 28), 32 + (i % 3) * 11, -155 - (i % 3) * 20);
      bGroup.visible = false;
      this.scene.add(bGroup);
      this.skyExtras.push({ mesh: bGroup, kind: 'balloon', baseY: bGroup.position.y, phase: i * 1.4 });
    }

    // 沙灘偶爾出現的壯觀七彩像素彩虹（淡入淡出）
    this.rainbowGroup = new THREE.Group();
    const rbColors = ['#ff2e63', '#ff6b00', '#ffe066', '#22c55e', '#38bdf8', '#6366f1', '#a855f7'];
    for (let r = 0; r < rbColors.length; r++) {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(115 - r * 3.8, 2.2, 6, 28, Math.PI),
        new THREE.MeshBasicMaterial({ color: rbColors[r], fog: false, transparent: true, opacity: 0 })
      );
      this.rainbowGroup.add(arc);
    }
    this.rainbowGroup.position.set(0, -2, -190);
    this.rainbowGroup.visible = false;
    this.scene.add(this.rainbowGroup);
  }

  _buildAmbulanceWarning() {
    const geo = new THREE.PlaneGeometry(GAME_CONFIG.LANE_WIDTH, 220);
    const mat = new THREE.MeshBasicMaterial({
      color: '#ff1e42',
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    this.ambulanceWarningStrip = new THREE.Mesh(geo, mat);
    this.ambulanceWarningStrip.rotation.x = -Math.PI / 2;
    this.ambulanceWarningStrip.position.set(0, 0.04, -100);
    this.ambulanceWarningStrip.visible = false;
    this.scene.add(this.ambulanceWarningStrip);
  }

  setAmbulanceWarning(visible, laneX = 0) {
    if (!this.ambulanceWarningStrip) return;
    this.ambulanceWarningStrip.visible = visible;
    if (visible) {
      this.ambulanceWarningStrip.position.x = laneX;
      const flash = Math.floor(performance.now() / 130) % 2 === 0;
      this.ambulanceWarningStrip.material.opacity = flash ? 0.58 : 0.12;
    }
  }

  triggerFlip() {
    this.flipTimer = this.flipDuration;
  }

  _buildCityTunnel() {
    this.tunnelGroup = new THREE.Group();
    const len = 1000;
    const radius = GAME_CONFIG.ROAD_HALF_WIDTH + 1.4;
    const archGeo = new THREE.CylinderGeometry(radius, radius, len, 18, 1, true, 0, Math.PI);
    const archMat = new THREE.MeshBasicMaterial({
      color: '#181336',
      side: THREE.DoubleSide,
    });
    const arch = new THREE.Mesh(archGeo, archMat);
    arch.rotation.z = Math.PI / 2;
    arch.rotation.y = Math.PI / 2;
    arch.position.set(0, 0, 0);
    this.tunnelGroup.add(arch);

    // 外層厚實外殼 + 水泥厚度前後拱門
    const outerGeo = new THREE.CylinderGeometry(radius + 2.2, radius + 2.2, len, 18, 1, true, 0, Math.PI);
    const outer = new THREE.Mesh(outerGeo, new THREE.MeshBasicMaterial({ color: '#0c091e', side: THREE.FrontSide }));
    outer.rotation.z = Math.PI / 2;
    outer.rotation.y = Math.PI / 2;
    this.tunnelGroup.add(outer);

    const portalShape = new THREE.Shape();
    portalShape.moveTo(-(radius + 3.2), 0);
    portalShape.lineTo(-(radius + 3.2), radius + 2.8);
    portalShape.lineTo(radius + 3.2, radius + 2.8);
    portalShape.lineTo(radius + 3.2, 0);
    portalShape.closePath();
    const portalHole = new THREE.Path();
    portalHole.absarc(0, 0, radius - 0.1, Math.PI, 0, true);
    portalHole.closePath();
    portalShape.holes.push(portalHole);
    const portalGeo = new THREE.ExtrudeGeometry(portalShape, { depth: 10, bevelEnabled: false });
    const portalMat = new THREE.MeshLambertMaterial({ color: '#2b2845', emissive: '#110e24' });
    for (const zEnd of [len / 2 - 10, -len / 2]) {
      const portal = new THREE.Mesh(portalGeo, portalMat);
      portal.position.set(0, 0, zEnd);
      this.tunnelGroup.add(portal);
    }

    // 隧道內壁霓虹燈環
    const ringMat = new THREE.MeshBasicMaterial({ color: '#35e8ff', side: THREE.DoubleSide });
    for (let z = -len / 2 + 20; z <= len / 2 - 20; z += 45) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.15, 0.28, 6, 18, Math.PI), ringMat);
      ring.position.set(0, 0, z);
      this.tunnelGroup.add(ring);
    }

    // 每 300 格 (5400m) 出現一次，初始放在遠方
    this.tunnelGroup.position.set(0, 0, -5400);
    this.tunnelGroup.visible = false;
    this.scene.add(this.tunnelGroup);
  }

  _buildDesertAndSnowTunnels() {
    // 沙漠巨大金字塔內部隧道 (1000m，16段圓拱與洞口完全密合)
    this.pyramidTunnelGroup = new THREE.Group();
    const len = 1000;
    const radius = GAME_CONFIG.ROAD_HALF_WIDTH + 2.2;
    const pyrGeo = new THREE.CylinderGeometry(radius, radius, len, 16, 1, true, 0, Math.PI);
    const pyrMesh = new THREE.Mesh(pyrGeo, new THREE.MeshBasicMaterial({ color: '#8a5a19', side: THREE.DoubleSide }));
    pyrMesh.rotation.z = Math.PI / 2;
    pyrMesh.rotation.y = Math.PI / 2;
    this.pyramidTunnelGroup.add(pyrMesh);

    const torchMat = new THREE.MeshBasicMaterial({ color: '#ff9f1c' });
    for (let z = -len / 2 + 25; z <= len / 2 - 25; z += 55) {
      for (const side of [-1, 1]) {
        const torch = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.4, 0.6), torchMat);
        torch.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 0.8), 3.6, z);
        this.pyramidTunnelGroup.add(torch);
      }
    }
    // 單一完整壯麗金字塔山體（洞口與隧道管無縫密合，絕不穿模）
    const pyrShape = new THREE.Shape();
    pyrShape.moveTo(-58, 0);
    pyrShape.lineTo(0, 50);
    pyrShape.lineTo(58, 0);
    pyrShape.closePath();

    const pyrHole = new THREE.Path();
    pyrHole.absarc(0, 0, radius - 0.15, Math.PI, 0, true);
    pyrHole.closePath();
    pyrShape.holes.push(pyrHole);

    const pyrFacadeGeo = new THREE.ExtrudeGeometry(pyrShape, { depth: 12, bevelEnabled: false });
    const pyrFacadeMat = new THREE.MeshLambertMaterial({ color: '#d99b38', emissive: '#4a2e08' });
    for (const zEnd of [len / 2 - 12, -len / 2]) {
      const facade = new THREE.Mesh(pyrFacadeGeo, pyrFacadeMat);
      facade.position.set(0, 0, zEnd);
      this.pyramidTunnelGroup.add(facade);
    }
    this.pyramidTunnelGroup.position.set(0, 0, -5400);
    this.pyramidTunnelGroup.visible = false;
    this.scene.add(this.pyramidTunnelGroup);

    // 雪地巨大雪山內部隧道 (1000m)
    this.snowTunnelGroup = new THREE.Group();
    const snowGeo = new THREE.CylinderGeometry(radius, radius, len, 12, 1, true, 0, Math.PI);
    const snowMesh = new THREE.Mesh(snowGeo, new THREE.MeshBasicMaterial({ color: '#1e3a5f', side: THREE.DoubleSide }));
    snowMesh.rotation.z = Math.PI / 2;
    snowMesh.rotation.y = Math.PI / 2;
    this.snowTunnelGroup.add(snowMesh);

    const iceRingMat = new THREE.MeshBasicMaterial({ color: '#bae6fd', side: THREE.DoubleSide });
    for (let z = -len / 2 + 25; z <= len / 2 - 25; z += 55) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.2, 0.35, 6, 12, Math.PI), iceRingMat);
      ring.position.set(0, 0, z);
      this.snowTunnelGroup.add(ring);
    }
    // 單一完整富士山風格雪山（深藍岩體 + 山頂厚實白雪，洞口與隧道無縫密合）
    const mtnShape = new THREE.Shape();
    mtnShape.moveTo(-68, 0);
    mtnShape.lineTo(-34, 24);
    mtnShape.lineTo(-16, 36);
    mtnShape.lineTo(0, 52);
    mtnShape.lineTo(18, 35);
    mtnShape.lineTo(38, 22);
    mtnShape.lineTo(68, 0);
    mtnShape.closePath();

    const mtnHole = new THREE.Path();
    mtnHole.absarc(0, 0, radius - 0.15, Math.PI, 0, true);
    mtnHole.closePath();
    mtnShape.holes.push(mtnHole);

    const mtnGeo = new THREE.ExtrudeGeometry(mtnShape, { depth: 14, bevelEnabled: false });
    const mtnMat = new THREE.MeshLambertMaterial({ color: '#2b4570', emissive: '#0f1e36', emissiveIntensity: 0.45 });

    // 山頂積雪（富士山造型）
    const snowCapShape = new THREE.Shape();
    snowCapShape.moveTo(-22, 31.5);
    snowCapShape.lineTo(-16, 36);
    snowCapShape.lineTo(0, 52);
    snowCapShape.lineTo(18, 35);
    snowCapShape.lineTo(23, 31.5);
    snowCapShape.lineTo(12, 28);
    snowCapShape.lineTo(4, 33);
    snowCapShape.lineTo(-5, 27);
    snowCapShape.lineTo(-14, 32);
    snowCapShape.closePath();
    const snowCapGeo = new THREE.ExtrudeGeometry(snowCapShape, { depth: 14.4, bevelEnabled: false });
    const snowCapMat = new THREE.MeshLambertMaterial({ color: '#f8fafc', emissive: '#7dd3fc', emissiveIntensity: 0.25 });

    for (const zEnd of [len / 2 - 14, -len / 2]) {
      const mtnFacade = new THREE.Mesh(mtnGeo, mtnMat);
      mtnFacade.position.set(0, 0, zEnd);
      const capFacade = new THREE.Mesh(snowCapGeo, snowCapMat);
      capFacade.position.set(0, 0, zEnd - 0.2);
      this.snowTunnelGroup.add(mtnFacade, capFacade);
    }
    this.snowTunnelGroup.position.set(0, 0, -5400);
    this.snowTunnelGroup.visible = false;
    this.scene.add(this.snowTunnelGroup);
  }

  _buildDesertLandmarks() {
    // 巨大木乃伊（與金字塔一樣大，每 100 格 = 1800m 出現）
    this.desertMummyGroup = new THREE.Group();
    const wrapMat = new THREE.MeshLambertMaterial({ color: '#e2e8f0', emissive: '#475569' });
    const darkMat = new THREE.MeshBasicMaterial({ color: '#1e293b' });
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#39ff14' });
    const body = new THREE.Mesh(new THREE.BoxGeometry(8, 16, 6), wrapMat);
    body.position.y = 8;
    const head = new THREE.Mesh(new THREE.BoxGeometry(6.5, 6.5, 6), wrapMat);
    head.position.y = 19.2;
    const band1 = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.2, 6.4), darkMat);
    band1.position.y = 11;
    const band2 = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.2, 6.4), darkMat);
    band2.position.y = 6;
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.4), eyeMat);
    eyeL.position.set(-1.5, 19.5, 3.1);
    const eyeR = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.4), eyeMat);
    eyeR.position.set(1.5, 19.5, 3.1);
    this.desertMummyGroup.add(body, head, band1, band2, eyeL, eyeR);
    this.desertMummyGroup.position.set(GAME_CONFIG.ROAD_HALF_WIDTH + 18, 0, -1800);
    this.desertMummyGroup.visible = false;
    this.scene.add(this.desertMummyGroup);

    // 人面獅身像（每 150 格 = 2700m 出現）
    this.desertSphinxGroup = new THREE.Group();
    const spBase = new THREE.Mesh(
      new THREE.BoxGeometry(12, 5.5, 18),
      new THREE.MeshLambertMaterial({ color: '#c98a4b', emissive: '#3d240b' })
    );
    spBase.position.y = 2.75;
    const spHead = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 7, 6.5),
      new THREE.MeshLambertMaterial({ color: '#d9a066', emissive: '#4a2e08' })
    );
    spHead.position.set(0, 7.2, 4.5);
    const spCrown = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 2.6, 7.2),
      new THREE.MeshBasicMaterial({ color: '#eab308' })
    );
    spCrown.position.set(0, 9.6, 4.0);
    this.desertSphinxGroup.add(spBase, spHead, spCrown);
    this.desertSphinxGroup.position.set(-(GAME_CONFIG.ROAD_HALF_WIDTH + 16), 0, -2700);
    this.desertSphinxGroup.visible = false;
    this.scene.add(this.desertSphinxGroup);
  }

  _buildCityScenery(mapId = 'city') {
    for (const item of this.sceneryChunks) {
      this.scene.remove(item.group);
    }
    this.sceneryChunks = [];
    this.streetBulbs = [];

    const accents = ['#35e8ff', '#ff3cac', '#ffe066', '#9d4edd'];
    const textures = accents.map((c) => createBuildingTexture(c));

    const chunkCount = 14;
    const chunkSpacing = 18;

    for (let i = 0; i < chunkCount; i++) {
      const chunk = new THREE.Group();
      const zPos = -i * chunkSpacing;
      chunk.position.z = zPos;

      for (const side of [-1, 1]) {
        if (mapId === 'city') {
          const w = 7 + Math.floor(Math.random() * 6);
          const h = 18 + Math.floor(Math.random() * 34);
          const d = 10 + Math.floor(Math.random() * 6);
          const tex = textures[(i + (side > 0 ? 1 : 0)) % textures.length];
          const bMat = new THREE.MeshLambertMaterial({ map: tex, emissive: '#100c28' });
          const building = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
          building.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 6.5 + w / 2), h / 2, 0);
          chunk.add(building);

          if (Math.random() > 0.35) {
            const neonColor = accents[Math.floor(Math.random() * accents.length)];
            const sign = new THREE.Mesh(
              new THREE.BoxGeometry(0.5, 1.4, d * 0.65),
              new THREE.MeshBasicMaterial({ color: neonColor })
            );
            sign.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 6.1), 7 + Math.random() * 8, 0);
            chunk.add(sign);
          }
        } else if (mapId === 'desert') {
          // 黃金沙漠：大小不一的金字塔、分叉仙人掌（木乃伊與人面獅身像獨立於 100/150 格生成）
          if (i % 2 === 0) {
            // 金字塔（有大有小）
            const pScale = 0.6 + Math.random() * 1.1;
            const pyr = new THREE.Mesh(
              new THREE.ConeGeometry(14 * pScale, 20 * pScale, 4),
              new THREE.MeshLambertMaterial({ color: '#d99b38', emissive: '#4a2e08' })
            );
            pyr.rotation.y = Math.PI / 4;
            pyr.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 16 + 10 * pScale), 10 * pScale, 0);
            chunk.add(pyr);
          } else {
            const cMat = new THREE.MeshLambertMaterial({ color: '#2d8a4e', emissive: '#0c2916' });
            const cStem = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.2, 1.1), cMat);
            cStem.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 4.5), 2.6, 0);
            const cArmL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 0.7), cMat);
            cArmL.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 4.5) - 0.9, 3.0, 0);
            const cTipL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.7, 0.7), cMat);
            cTipL.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 4.5) - 1.4, 3.7, 0);
            chunk.add(cStem, cArmL, cTipL);
          }
        } else if (mapId === 'snow') {
          // 極地雪原：大小不一的雪人、雪屋、聖誕樹 + 外側大片高低不一森林
          if (i % 3 === 0) {
            const smGroup = new THREE.Group();
            const smScale = 0.65 + Math.random() * 0.8;
            const body = new THREE.Mesh(
              new THREE.SphereGeometry(2.6, 8, 8),
              new THREE.MeshLambertMaterial({ color: '#f8fafc', emissive: '#94a3b8', emissiveIntensity: 0.25 })
            );
            body.position.set(0, 2.4, 0);
            const head = new THREE.Mesh(
              new THREE.SphereGeometry(1.8, 8, 8),
              new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#bae6fd', emissiveIntensity: 0.25 })
            );
            head.position.set(0, 5.6, 0);
            const nose = new THREE.Mesh(
              new THREE.BoxGeometry(0.45, 0.45, 1.4),
              new THREE.MeshBasicMaterial({ color: '#ff6b00' })
            );
            nose.position.set(0, 5.6, 1.8);
            const hat = new THREE.Mesh(
              new THREE.BoxGeometry(2.6, 1.6, 2.6),
              new THREE.MeshBasicMaterial({ color: '#ff2e63' })
            );
            hat.position.set(0, 7.6, 0);
            smGroup.add(body, head, nose, hat);
            smGroup.scale.set(smScale, smScale, smScale);
            smGroup.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 6.5), 0, 0);
            chunk.add(smGroup);
          } else if (i % 3 === 1) {
            const dome = new THREE.Mesh(
              new THREE.SphereGeometry(5.5, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2),
              new THREE.MeshLambertMaterial({ color: '#e0f2fe', emissive: '#38bdf8', emissiveIntensity: 0.2 })
            );
            dome.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 9.5), 0, 0);
            const door = new THREE.Mesh(
              new THREE.BoxGeometry(2.6, 2.6, 3.2),
              new THREE.MeshBasicMaterial({ color: '#1e293b' })
            );
            door.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 9.5), 1.3, 4.6);
            chunk.add(dome, door);
          } else {
            const trunk = new THREE.Mesh(
              new THREE.BoxGeometry(1.1, 2.8, 1.1),
              new THREE.MeshBasicMaterial({ color: '#5c3a21' })
            );
            trunk.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 6.5), 1.4, 0);
            const t1 = new THREE.Mesh(new THREE.ConeGeometry(4.2, 5.2, 6), new THREE.MeshLambertMaterial({ color: '#15803d', emissive: '#052e16' }));
            t1.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 6.5), 4.6, 0);
            const t2 = new THREE.Mesh(new THREE.ConeGeometry(3.1, 4.6, 6), new THREE.MeshLambertMaterial({ color: '#16a34a', emissive: '#052e16' }));
            t2.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 6.5), 7.6, 0);
            const star = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), new THREE.MeshBasicMaterial({ color: '#ffe066' }));
            star.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 6.5), 10.4, 0);
            chunk.add(trunk, t1, t2, star);
          }

          // 外側大顆密集松樹林（高低不一）
          for (let f = 0; f < 3; f++) {
            const fh = 10 + Math.random() * 14;
            const fw = 4.2 + Math.random() * 2.4;
            const fTree = new THREE.Mesh(
              new THREE.ConeGeometry(fw, fh, 5),
              new THREE.MeshLambertMaterial({ color: f % 2 === 0 ? '#0f5132' : '#14532d', emissive: '#031c10' })
            );
            fTree.position.set(
              side * (GAME_CONFIG.ROAD_HALF_WIDTH + 19 + f * 7.5 + Math.random() * 3),
              fh / 2,
              (f - 1) * 6 + (Math.random() - 0.5) * 4
            );
            chunk.add(fTree);
          }
        } else if (mapId === 'beach') {
          // 海濱椰林：沙灘地帶 + 加粗加大椰子樹
          const sand = new THREE.Mesh(
            new THREE.BoxGeometry(8.5, 0.12, 18),
            new THREE.MeshBasicMaterial({ color: '#fde68a' })
          );
          sand.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 4.2), 0.01, 0);
          chunk.add(sand);

          if (i % 2 === 0) {
            const trunk = new THREE.Mesh(
              new THREE.BoxGeometry(1.4, 8.2, 1.4),
              new THREE.MeshBasicMaterial({ color: '#8c5a2b' })
            );
            trunk.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 5.2), 4.1, 0);
            const leafMat = new THREE.MeshLambertMaterial({ color: '#22c55e', emissive: '#0a3619' });
            const leafA = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.1, 2.2), leafMat);
            leafA.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 5.2), 8.4, 0);
            const leafB = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 7.8), leafMat);
            leafB.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 5.2), 8.4, 0);
            const nut = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.4), new THREE.MeshBasicMaterial({ color: '#713f12' }));
            nut.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 5.2), 7.6, 0);
            chunk.add(trunk, leafA, leafB, nut);
          }
        }

        // 路燈柱與發光燈頭
        const pole = new THREE.Mesh(
          new THREE.BoxGeometry(0.25, 6.2, 0.25),
          new THREE.MeshBasicMaterial({ color: '#393266' })
        );
        pole.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 0.8), 3.1, 0);
        chunk.add(pole);

        const arm = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.2, 0.25),
          new THREE.MeshBasicMaterial({ color: '#393266' })
        );
        arm.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH + 0.1), 6.1, 0);
        chunk.add(arm);

        const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffe066' });
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.22, 0.4), bulbMat);
        bulb.position.set(side * (GAME_CONFIG.ROAD_HALF_WIDTH - 0.5), 5.95, 0);
        chunk.add(bulb);
        this.streetBulbs.push(bulbMat);
      }

      this.scene.add(chunk);
      this.sceneryChunks.push({ group: chunk, spacing: chunkSpacing, total: chunkCount * chunkSpacing });
    }
  }

  setMapTheme(mapId = 'city') {
    if (this.currentMapId === mapId) return;
    this.currentMapId = mapId;
    const groundColors = {
      city: '#090717',
      desert: '#c98a4b',
      snow: '#dbeafe',
      beach: '#0284c7',
    };
    const railColors = {
      city: '#2b2459',
      desert: '#9a3412',
      snow: '#60a5fa',
      beach: '#f59e0b',
    };
    if (this.groundMesh) this.groundMesh.material.color.set(groundColors[mapId] || '#090717');
    if (this.leftRail) this.leftRail.material.color.set(railColors[mapId] || '#2b2459');
    if (this.rightRail) this.rightRail.material.color.set(railColors[mapId] || '#2b2459');
    this._buildCityScenery(mapId);
  }

  _buildFinishArch() {
    this.finishArch = new THREE.Group();
    const pillarMat = new THREE.MeshBasicMaterial({ color: '#ff2e63' });
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 8.5, 0.9), pillarMat);
    leftPillar.position.set(-GAME_CONFIG.ROAD_HALF_WIDTH - 0.6, 4.25, 0);
    const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 8.5, 0.9), pillarMat);
    rightPillar.position.set(GAME_CONFIG.ROAD_HALF_WIDTH + 0.6, 4.25, 0);
    this.finishArch.add(leftPillar, rightPillar);

    // 橫跨道路的像素 FINISH 大看板
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#09051a';
    ctx.fillRect(0, 0, 256, 64);
    for (let x = 0; x < 256; x += 16) {
      ctx.fillStyle = (x / 16) % 2 === 0 ? '#ffffff' : '#111111';
      ctx.fillRect(x, 0, 16, 12);
      ctx.fillRect(x, 52, 16, 12);
    }
    ctx.fillStyle = '#ffe066';
    ctx.font = 'bold 34px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★ FINISH ★', 128, 33);

    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(GAME_CONFIG.ROAD_HALF_WIDTH * 2 + 2.2, 2.8, 0.6),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    banner.position.set(0, 7.2, 0);
    this.finishArch.add(banner);
    this.finishArch.visible = false;
    this.scene.add(this.finishArch);
  }

  _buildOpponentCar() {
    this.opponentCar = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.72, 4.0),
      new THREE.MeshLambertMaterial({ color: '#00f5d4', emissive: '#00f5d4', emissiveIntensity: 0.45 })
    );
    body.position.y = 0.42;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.55, 2.0),
      new THREE.MeshLambertMaterial({ color: '#ffe066', emissive: '#ffe066', emissiveIntensity: 0.25 })
    );
    cabin.position.set(0, 0.92, 0.15);
    const tailMat = new THREE.MeshBasicMaterial({ color: '#ff2e63' });
    for (const side of [-1, 1]) {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 0.1), tailMat);
      tail.position.set(side * 0.6, 0.48, 2.03);
      this.opponentCar.add(tail);
    }
    // 綠色倒三角標記（浮在對手車頂上方）
    const beacon = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 1.15, 4),
      new THREE.MeshBasicMaterial({ color: '#39ff14' })
    );
    beacon.rotation.x = Math.PI; // 尖端朝下成為倒三角
    beacon.position.set(0, 2.15, 0.15);
    this.opponentCar.add(body, cabin, beacon);
    this.opponentCar.visible = false;
    this.scene.add(this.opponentCar);
  }

  setCockpitVisible(visible) {
    if (this.cockpitGroup) this.cockpitGroup.visible = visible;
  }

  updateOpponentCar(visible, relZ, oppX) {
    if (!this.opponentCar) return;
    this.opponentCar.visible = visible;
    if (visible) {
      this.opponentCar.position.set(oppX, 0, relZ);
    }
  }

  _buildCockpit() {
    this.cockpitGroup = new THREE.Group();
    this.playerRig.add(this.cockpitGroup);

    this.hoodMat = new THREE.MeshLambertMaterial({ color: '#1b1838' });
    this.dashMat = new THREE.MeshLambertMaterial({ color: '#0d0c1d' });
    this.pillarMat = new THREE.MeshBasicMaterial({ color: '#090814' });

    // 引擎蓋（擋風玻璃下方可見的帥氣跑車車頭）
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 1.3), this.hoodMat);
    hood.position.set(0, 0.78, -1.05);
    hood.rotation.x = 0.08;
    this.cockpitGroup.add(hood);

    // 中控台 / 儀表台
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 0.55), this.dashMat);
    dash.position.set(0, 0.88, -0.42);
    this.cockpitGroup.add(dash);

    // 左右 A 柱（營造第一人稱車內包覆感）
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.1, 0.14), this.pillarMat);
      pillar.position.set(side * 1.02, 1.45, -0.35);
      pillar.rotation.z = side * 0.22;
      pillar.rotation.x = 0.35;
      this.cockpitGroup.add(pillar);
    }

    // 氣氛燈條（依狀態與內裝主題變色）
    const stripGeo = new THREE.BoxGeometry(1.85, 0.035, 0.04);
    const stripMat = new THREE.MeshBasicMaterial({ color: '#35e8ff' });
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(0, 1.095, -0.38);
    this.cockpitGroup.add(strip);
    this.ambientStrips.push(stripMat);

    this._rebuildSteeringWheel({
      wheelColor: '#242240',
      gripColor: '#ff3cac',
      hubColor: '#35e8ff',
      wheelStyle: 'flat',
    });
  }

  _rebuildSteeringWheel(theme) {
    if (this.steeringWheel) {
      this.cockpitGroup.remove(this.steeringWheel);
    }
    const style = theme.wheelStyle || 'flat';
    const isShortWheel = style === 'yoke' || style === 'f1';
    this.steeringWheel = new THREE.Group();
    const baseY = isShortWheel ? 1.09 : 1.00;
    const baseZ = isShortWheel ? -0.10 : -0.14;
    this.steeringWheel.position.set(0, baseY, baseZ);
    this.steeringWheel.rotation.x = -0.24;
    const s = isShortWheel ? 1.3 : 1.05;
    this.steeringWheel.scale.set(s, s, s);

    const wheelMat = new THREE.MeshLambertMaterial({ color: theme.wheelColor });
    const gripMat = new THREE.MeshBasicMaterial({ color: theme.gripColor });
    const hubMat = new THREE.MeshBasicMaterial({ color: theme.hubColor });

    if (style === 'yoke') {
      // 科技半幅 Yoke 方向盤（無上緣）
      const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.045), wheelMat);
      bottomBar.position.set(0, -0.13, 0);
      const leftGrip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.05), gripMat);
      leftGrip.position.set(-0.18, -0.02, 0);
      const rightGrip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.05), gripMat);
      rightGrip.position.set(0.18, -0.02, 0);
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 0.035), wheelMat);
      spoke.position.set(0, -0.04, 0);
      const hub = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.05), hubMat);
      hub.position.set(0, -0.04, 0.01);
      this.steeringWheel.add(bottomBar, leftGrip, rightGrip, spoke, hub);
    } else if (style === 'f1') {
      // F1 競技方向盤（使用亮色邊框與握把避免融進深色中控台）
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.048, 0.05), gripMat);
      topBar.position.set(0, 0.13, 0);
      const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.048, 0.05), gripMat);
      bottomBar.position.set(0, -0.13, 0);
      const leftGrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.055), wheelMat);
      leftGrip.position.set(-0.18, 0, 0);
      const rightGrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.055), wheelMat);
      rightGrip.position.set(0.18, 0, 0);
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.045), wheelMat);
      const hub = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.06), hubMat);
      hub.position.set(0, 0.02, 0.015);
      this.steeringWheel.add(topBar, bottomBar, leftGrip, rightGrip, plate, hub);
    } else if (style === 'classic' || style === 'helm') {
      // 復古三幅圓形/舵盤
      const segs = style === 'helm' ? 8 : 12;
      const radius = 0.175;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const seg = new THREE.Mesh(
          new THREE.BoxGeometry(0.052, 0.052, 0.046),
          i % 2 === 0 ? gripMat : wheelMat
        );
        seg.position.set(Math.sin(a) * radius, Math.cos(a) * radius, 0);
        seg.rotation.z = -a;
        this.steeringWheel.add(seg);
      }
      const spokeH = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.032, 0.032), wheelMat);
      const spokeV = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.17, 0.032), wheelMat);
      spokeV.position.set(0, -0.085, 0);
      const hub = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.05), hubMat);
      hub.position.set(0, 0, 0.01);
      this.steeringWheel.add(spokeH, spokeV, hub);
    } else {
      // flat (運動平底) 或 hex (六角競技)：加上亮色左右握把與底框，避免融進深色中控台
      const wScale = style === 'hex' ? 0.3 : 0.36;
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(wScale, 0.045, 0.045), wheelMat);
      topBar.position.set(0, 0.17, 0);
      const centerMarker = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.054, 0.054), gripMat);
      centerMarker.position.set(0, 0.17, 0);
      const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.045), gripMat);
      bottomBar.position.set(0, -0.15, 0);
      const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.32, 0.048), gripMat);
      leftBar.position.set(-0.18, 0.01, 0);
      const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.32, 0.048), gripMat);
      rightBar.position.set(0.18, 0.01, 0);
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 0.035), wheelMat);
      spoke.position.set(0, -0.02, 0);
      const hub = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.05), hubMat);
      hub.position.set(0, -0.02, 0.01);
      this.steeringWheel.add(topBar, centerMarker, bottomBar, leftBar, rightBar, spoke, hub);
    }

    this.cockpitGroup.add(this.steeringWheel);
  }

  applyCockpitTheme(theme) {
    this.currentTheme = theme;
    if (this.hoodMat) this.hoodMat.color.set(theme.hoodColor);
    if (this.dashMat) this.dashMat.color.set(theme.dashColor);
    if (this.pillarMat) this.pillarMat.color.set(theme.pillarColor);
    for (const mat of this.ambientStrips) {
      mat.color.set(theme.ambientColor);
    }
    this._rebuildSteeringWheel(theme);
  }

  setRoadMode(twoWay) {
    this.roadTexture = twoWay ? this.roadTextureTwoWay : this.roadTextureOneWay;
    if (this.roadMesh) {
      this.roadMesh.material.map = this.roadTexture;
      this.roadMesh.material.needsUpdate = true;
    }
  }

  triggerShake() {
    this.shakeTimer = 0.45;
  }

  _updateSkyCycle(progress) {
    // 雪地使用流動極光天空，取代原本日月變化
    if (this.currentMapId === 'snow') {
      const now = performance.now() * 0.0005;
      this.scene.background.set('#050b1f');
      this.scene.fog.color.set('#0d1f3c');
      this.sunMesh.visible = false;
      this.moonMesh.material.opacity = 0;
      this.hemiLight.intensity = 1.25;
      for (let i = 0; i < this.auroraMeshes.length; i++) {
        const band = this.auroraMeshes[i];
        band.visible = true;
        band.position.x = Math.sin(now + i * 1.3) * 28;
        band.material.opacity = 0.28 + Math.sin(now * 2 + i) * 0.16;
      }
      for (const extra of this.skyExtras) extra.mesh.visible = false;
      for (const mat of this.streetBulbs) mat.color.set('#7dd3fc');
      return;
    }

    for (const band of this.auroraMeshes) band.visible = false;

    const showBeachExtras = this.currentMapId === 'beach';
    const tNow = performance.now() * 0.001;
    if (this.rainbowGroup) {
      // 沙灘偶爾出現彩虹（3 秒淡入 -> 維持 -> 3 秒淡出）
      const cycle = tNow % 38;
      if (showBeachExtras && cycle < 14) {
        this.rainbowGroup.visible = true;
        let alpha = 0.78;
        if (cycle < 3) alpha = (cycle / 3) * 0.78;
        else if (cycle > 11) alpha = ((14 - cycle) / 3) * 0.78;
        for (const arc of this.rainbowGroup.children) {
          arc.material.opacity = Math.max(0, alpha);
        }
      } else {
        this.rainbowGroup.visible = false;
      }
    }
    for (const extra of this.skyExtras) {
      extra.mesh.visible = showBeachExtras;
      if (showBeachExtras) {
        if (extra.kind === 'cloud') {
          extra.mesh.position.x = extra.baseX + Math.sin(tNow * 0.08 * extra.speed) * 18;
        } else if (extra.kind === 'balloon') {
          extra.mesh.position.y = extra.baseY + Math.sin(tNow * 0.8 + extra.phase) * 4.5;
        }
      }
    }

    // 0.0~0.3: 日出 -> 白天 | 0.3~0.55: 白天 | 0.55~0.8: 白天 -> 夕陽 | 0.8~1.0: 夕陽 -> 月光夜晚
    const sky = this.scene.background;
    const fog = this.scene.fog.color;
    let lampOn = true;

    if (progress < 0.3) {
      const t = progress / 0.3;
      sky.copy(this._skyColors.sunrise).lerp(this._skyColors.day, t);
      fog.copy(this._fogColors.sunrise).lerp(this._fogColors.day, t);
      this.sunMesh.visible = true;
      this.sunMesh.position.y = THREE.MathUtils.lerp(10, 58, t);
      this.sunMesh.material.color.set('#ff9e5e').lerp(new THREE.Color('#fff5cc'), t);
      this.moonMesh.material.opacity = 0;
      this.hemiLight.intensity = THREE.MathUtils.lerp(1.2, 1.8, t);
      lampOn = t < 0.45;
    } else if (progress < 0.55) {
      sky.copy(this._skyColors.day);
      fog.copy(this._fogColors.day);
      this.sunMesh.visible = true;
      this.sunMesh.position.y = 58;
      this.sunMesh.material.color.set('#fff5cc');
      this.moonMesh.material.opacity = 0;
      this.hemiLight.intensity = 1.85;
      lampOn = false;
    } else if (progress < 0.8) {
      const t = (progress - 0.55) / 0.25;
      sky.copy(this._skyColors.day).lerp(this._skyColors.sunset, t);
      fog.copy(this._fogColors.day).lerp(this._fogColors.sunset, t);
      this.sunMesh.visible = true;
      this.sunMesh.position.y = THREE.MathUtils.lerp(58, 8, t);
      this.sunMesh.material.color.set('#fff5cc').lerp(new THREE.Color('#ff3c38'), t);
      this.moonMesh.material.opacity = 0;
      this.hemiLight.intensity = THREE.MathUtils.lerp(1.85, 1.15, t);
      lampOn = t > 0.55;
    } else {
      const t = (progress - 0.8) / 0.2;
      sky.copy(this._skyColors.sunset).lerp(this._skyColors.night, t);
      fog.copy(this._fogColors.sunset).lerp(this._fogColors.night, t);
      this.sunMesh.visible = t < 0.35;
      this.sunMesh.position.y = THREE.MathUtils.lerp(8, -18, t);
      this.moonMesh.material.opacity = Math.min(1, t * 1.25);
      this.moonMesh.position.y = THREE.MathUtils.lerp(20, 44, t);
      this.hemiLight.intensity = THREE.MathUtils.lerp(1.15, 0.95, t);
      lampOn = true;
    }

    const bulbColor = lampOn ? '#ffe066' : '#353a54';
    for (const mat of this.streetBulbs) {
      mat.color.set(bulbColor);
    }
  }

  update(dt, speedMs, playerX, steerNorm, isBoosting, isBraking, isInvincible, progress = 0, skyMode = 'cycle', policeAlert = false, remainingM = null, diamondActive = false) {
    if (this.finishArch) {
      if (remainingM !== null && remainingM <= 220 && remainingM > -15) {
        this.finishArch.visible = true;
        this.finishArch.position.z = -remainingM;
      } else {
        this.finishArch.visible = false;
      }
    }
    let skyProgress = progress;
    if (skyMode === 'sunrise') skyProgress = 0.0;
    else if (skyMode === 'day') skyProgress = 0.42;
    else if (skyMode === 'sunset') skyProgress = 0.72;
    else if (skyMode === 'night') skyProgress = 1.0;
    this._updateSkyCycle(skyProgress);

    // 道路貼圖捲動
    this.roadTexture.offset.y -= (speedMs * dt) / 16.25;

    // 都市 / 金字塔 / 雪山 1000m 隧道捲動循環（每 300 格 = 5400m 出現一次，接近終點自動結束）
    const nearFinish = remainingM !== null && remainingM <= 750;
    const activeTunnel = this.currentMapId === 'city'
      ? this.tunnelGroup
      : this.currentMapId === 'desert'
        ? this.pyramidTunnelGroup
        : this.currentMapId === 'snow'
          ? this.snowTunnelGroup
          : null;

    for (const tg of [this.tunnelGroup, this.pyramidTunnelGroup, this.snowTunnelGroup]) {
      if (!tg) continue;
      if (tg === activeTunnel && !nearFinish) {
        tg.visible = true;
        tg.position.z += speedMs * dt;
        if (tg.position.z > 580) {
          tg.position.z = -5400;
        }
      } else {
        tg.visible = false;
      }
    }

    // 沙漠巨大木乃伊 (每 40 格 = 720m) 與人面獅身像 (每 60 格 = 1080m)
    if (this.desertMummyGroup) {
      if (this.currentMapId === 'desert') {
        this.desertMummyGroup.visible = true;
        this.desertMummyGroup.position.z += speedMs * dt;
        if (this.desertMummyGroup.position.z > 30) {
          this.desertMummyGroup.position.z = -720;
          this.desertMummyGroup.position.x = (Math.random() > 0.5 ? 1 : -1) * (GAME_CONFIG.ROAD_HALF_WIDTH + 18);
        }
      } else {
        this.desertMummyGroup.visible = false;
      }
    }
    if (this.desertSphinxGroup) {
      if (this.currentMapId === 'desert') {
        this.desertSphinxGroup.visible = true;
        this.desertSphinxGroup.position.z += speedMs * dt;
        if (this.desertSphinxGroup.position.z > 30) {
          this.desertSphinxGroup.position.z = -1080;
        }
      } else {
        this.desertSphinxGroup.visible = false;
      }
    }

    for (const item of this.sceneryChunks) {
      item.group.position.z += speedMs * dt;
      if (item.group.position.z > 20) {
        item.group.position.z -= item.total;
      }
      if (activeTunnel && activeTunnel.visible) {
        const insideTunnel = Math.abs(item.group.position.z - activeTunnel.position.z) < 515;
        item.group.visible = !insideTunnel;
      } else {
        item.group.visible = true;
      }
    }

    // 玩家左右移動與車身微傾
    this.playerRig.position.x = playerX;
    this.playerRig.rotation.z = THREE.MathUtils.lerp(this.playerRig.rotation.z, -steerNorm * 0.04, 0.18);

    // 方向盤同步旋轉
    if (this.steeringWheel) {
      this.steeringWheel.rotation.z = -steerNorm * 0.95;
    }

    // 氣氛燈顏色切換（鑽石無敵優先顯示七彩極光，不被警車蓋住）
    const baseAmbient = this.currentTheme ? this.currentTheme.ambientColor : '#35e8ff';
    let targetColor = isBoosting ? '#ff2e63' : isBraking ? '#ff9f1c' : baseAmbient;

    if (diamondActive) {
      const hue = (performance.now() * 0.0012) % 1;
      const c = new THREE.Color().setHSL(hue, 1.0, 0.6);
      targetColor = `#${c.getHexString()}`;
    } else if (policeAlert) {
      const sirenBlue = Math.floor(performance.now() / 160) % 2 === 0;
      targetColor = sirenBlue ? '#2979ff' : '#ff1e42';
    } else if (!isBoosting && !isBraking && this.currentTheme?.isRgb) {
      const hue = (performance.now() * 0.0004) % 1;
      const c = new THREE.Color().setHSL(hue, 0.95, 0.58);
      targetColor = `#${c.getHexString()}`;
    }

    for (const mat of this.ambientStrips) {
      mat.color.set(targetColor);
    }

    // 加速拉寬視野 FOV，煞車前傾
    const baseFov = this.isMobile ? 64 : 72;
    const targetFov = isBoosting ? baseFov + 14 : isBraking ? baseFov - 6 : baseFov;
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, 0.1);
    this.camera.updateProjectionMatrix();

    // 碰撞震動與救護車撞飛翻倒動畫
    if (this.flipTimer > 0) {
      this.flipTimer -= dt;
      const p = 1 - Math.max(0, this.flipTimer / this.flipDuration);
      this.camera.rotation.z = Math.sin(p * Math.PI) * Math.PI;
      this.camera.position.x = (Math.random() - 0.5) * 0.25;
      this.camera.position.y = 1.35 + Math.sin(p * Math.PI) * 1.4;
    } else if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      this.camera.rotation.z = 0;
      this.camera.position.x = (Math.random() - 0.5) * 0.18;
      this.camera.position.y = 1.35 + (Math.random() - 0.5) * 0.14;
    } else {
      this.camera.rotation.z = 0;
      this.camera.position.x = 0;
      this.camera.position.y = 1.35;
    }

    // 無敵保護時微幅閃爍車內氣氛燈
    if (isInvincible) {
      const blink = Math.floor(performance.now() / 100) % 2 === 0;
      for (const mat of this.ambientStrips) {
        mat.color.set(blink ? '#ffffff' : '#ff2e63');
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}
