import { GAME_CONFIG, kmhToMs, laneToX } from './config.js';
import { SoundEngine } from './audio.js';
import { CVController } from './cv.js';
import { GameScene } from './scene.js';
import { TrafficManager, createAmbulanceMesh } from './traffic.js';
import { COCKPIT_THEMES, getThemeById } from './themes.js';
import { LEVELS, MAP_LABELS } from './levels.js';
import { CloudAccountManager } from './cloud.js';

const canvas = document.getElementById('game-canvas');
const videoEl = document.getElementById('webcam');
const mirrorCanvas = document.getElementById('mirror-canvas');

// HUD 元素
const heartsContainer = document.getElementById('hearts');
const objectivePill = document.getElementById('objective-pill');
const badgeHands = document.getElementById('badge-hands');
const badgeMouth = document.getElementById('badge-mouth');
const distLabel = document.getElementById('dist-label');
const distText = document.getElementById('dist-text');
const distBarFill = document.getElementById('dist-bar-fill');
const timeLabel = document.getElementById('time-label');
const timeText = document.getElementById('time-text');
const avgSpeedRow = document.getElementById('avg-speed-row');
const avgSpeedText = document.getElementById('avg-speed-text');
const boostStateText = document.getElementById('boost-state-text');
const boostBarFill = document.getElementById('boost-bar-fill');
const speedValueEl = document.getElementById('speed-value');
const brakeIndicator = document.getElementById('brake-indicator');
const steerIndicator = document.getElementById('steer-indicator');
const toastBanner = document.getElementById('toast-banner');

// 警車追緝 HUD
const policeSirenBorder = document.getElementById('police-siren-border');
const policeChaseBanner = document.getElementById('police-chase-banner');
const policeTimerText = document.getElementById('police-timer-text');
const policeWarningText = document.getElementById('police-warning-text');
const policeGapFill = document.getElementById('police-gap-fill');
const diamondBorder = document.getElementById('diamond-border');
const diamondHud = document.getElementById('diamond-hud');
const diamondTimerText = document.getElementById('diamond-timer-text');

// 1v1 HUD
const vsHud = document.getElementById('vs-hud');
const vsMeDistEl = document.getElementById('vs-me-dist');
const vsOppNameEl = document.getElementById('vs-opp-name');
const vsOppBarFill = document.getElementById('vs-opp-bar-fill');
const vsMinimap = document.getElementById('vs-minimap');
const minimapMe = document.getElementById('minimap-me');
const minimapOpp = document.getElementById('minimap-opp');
const spectatorBanner = document.getElementById('spectator-banner');

// 1v1 準備房間畫面元素
const vsRoomScreen = document.getElementById('vs-room-screen');
const vsRoomCodeTitle = document.getElementById('vs-room-code-title');
const vsRoomRulesText = document.getElementById('vs-room-rules-text');
const vsHostLabel = document.getElementById('vs-host-label');
const vsGuestLabel = document.getElementById('vs-guest-label');
const vsHostCam = document.getElementById('vs-host-cam');
const vsGuestCam = document.getElementById('vs-guest-cam');
const vsHostReadyBadge = document.getElementById('vs-host-ready-badge');
const vsGuestReadyBadge = document.getElementById('vs-guest-ready-badge');
const btnVsReady = document.getElementById('btn-vs-ready');
const vsRoomDistSel = document.getElementById('vs-room-distance');
const vsRoomTwoWaySel = document.getElementById('vs-room-twoway');
const vsRoomHeartsSel = document.getElementById('vs-room-hearts');
const vsRoomMapSel = document.getElementById('vs-room-map');
const vsRoomThemeSel = document.getElementById('vs-room-theme');
const btnBackVsRoom = document.getElementById('btn-back-vs-room');
const btnRestart = document.getElementById('btn-restart');
const btnBackLobby = document.getElementById('btn-back-lobby');

// 大廳與覆蓋層元素
const startScreen = document.getElementById('start-screen');
const cvStatusEl = document.getElementById('cv-status');
const calibrationHint = document.getElementById('calibration-hint');
const calHandsOk = document.getElementById('cal-hands-ok');
const calFaceOk = document.getElementById('cal-face-ok');
const calibrationPreview = document.getElementById('calibration-preview');
const calibrationPreviewCtx = calibrationPreview ? calibrationPreview.getContext('2d') : null;
const countdownOverlay = document.getElementById('countdown-overlay');
const countdownText = document.getElementById('countdown-text');
const resultScreen = document.getElementById('result-screen');
const resultTitle = document.getElementById('result-title');
const resultSubtitle = document.getElementById('result-subtitle');
const nextLevelPreview = document.getElementById('next-level-preview');
const btnNextLevel = document.getElementById('btn-next-level');
const btnExitPreview = document.getElementById('btn-exit-preview');

// 大廳資料顯示
const lobbyNicknameEl = document.getElementById('lobby-nickname');
const lobbyTotalKmEl = document.getElementById('lobby-total-km');
const hudStarsCountEl = document.getElementById('hud-stars-count');
const selectedModeLabel = document.getElementById('selected-mode-label');
const levelsGrid = document.getElementById('levels-grid');
const garageGrid = document.getElementById('garage-grid');
const leaderboardList = document.getElementById('leaderboard-list');
const bestEndlessOneWayEl = document.getElementById('best-endless-oneway');
const bestEndlessTwoWayEl = document.getElementById('best-endless-twoway');
const vsLobbyStatus = document.getElementById('vs-lobby-status');

// 彈窗
const accountModal = document.getElementById('account-modal');

const sound = new SoundEngine();
const gameScene = new GameScene(canvas);
const traffic = new TrafficManager(gameScene.scene);
const cv = new CVController(videoEl, mirrorCanvas);
const cloud = new CloudAccountManager();

// 目前選擇的遊玩模式
const selection = {
  mode: 'level', // 'level' | 'endless_oneway' | 'endless_twoway'
  levelId: 1,
  endlessMap: 'city',
  lbCategory: 'endless_oneway',
};

// 遊戲執行狀態
const state = {
  phase: 'START', // START | CALIBRATING | COUNTDOWN | RACING | ENDED
  useWebcam: false,
  mode: 'level',
  currentLevel: LEVELS[0],
  maxHearts: 3,
  hearts: 3,
  distanceM: 0,
  elapsedS: 0,
  speedKmh: GAME_CONFIG.CRUISE_SPEED_KMH,
  maxSpeedKmh: 0,
  playerX: GAME_CONFIG.PLAYER_START_X,
  steerNorm: 0,
  wasBoosting: false,
  invincibleTimer: 0,
  toastTimer: 0,

  // 警察追緝狀態
  policeChaseActive: false,
  policeChaseTimer: 0,
  policeGap: 100, // 100 = 安全距離, 0 = 被逮捕 (低於 420 持續 5 秒歸零)
  sirenStepTimer: 0,
  sirenHigh: true,

  // 1v1 對戰狀態
  vsRoom: null,
  vsIsHost: false,
  vsReady: false,
  vsSyncTimer: 0,
  vsOppDistM: 0,
  vsOppTargetDistM: 0,
  vsOppX: -GAME_CONFIG.PLAYER_START_X,
  vsOppTargetX: -GAME_CONFIG.PLAYER_START_X,
  vsOppSpeedKmh: GAME_CONFIG.CRUISE_SPEED_KMH,
  vsOppDead: false,
  vsOppName: '對手',
  isSpectating: false,

  // 救護車狀態（從後方高速超車往前衝）
  ambPhase: 'idle', // idle | warning | rushing
  ambTimer: 12,
  ambLane: 2,
  ambZ: 18,
  ambMeshObj: null,
  ambHitPlayer: false,

  // 無敵鑽石剩餘秒數
  diamondTimer: 0,
};

// 鍵盤備援控制
const keys = { left: false, right: false, brake: false, boost: false };
window.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.brake = true;
  if (e.code === 'Space') {
    keys.boost = true;
    if (state.phase === 'RACING') e.preventDefault();
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.brake = false;
  if (e.code === 'Space') keys.boost = false;
});

// 手機觸控按鈕綁定
function bindTouchBtn(id, keyName) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('touchstart', (e) => { e.preventDefault(); keys[keyName] = true; }, { passive: false });
  el.addEventListener('touchend', (e) => { e.preventDefault(); keys[keyName] = false; }, { passive: false });
  el.addEventListener('touchcancel', () => { keys[keyName] = false; });
}
bindTouchBtn('mc-left', 'left');
bindTouchBtn('mc-right', 'right');
bindTouchBtn('mc-brake', 'brake');
bindTouchBtn('mc-boost', 'boost');

function showToast(msg, duration = 1.6) {
  toastBanner.textContent = msg;
  toastBanner.classList.remove('hidden');
  state.toastTimer = duration;
}

function formatTime(sec) {
  const sTotal = Math.max(0, Math.floor(sec));
  const m = Math.floor(sTotal / 60);
  const s = sTotal % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updateHeartsHUD() {
  heartsContainer.innerHTML = '';
  for (let i = 0; i < state.maxHearts; i++) {
    const span = document.createElement('span');
    const full = i < state.hearts;
    span.className = `heart ${full ? 'full' : 'empty'}`;
    span.textContent = full ? '♥' : '♡';
    heartsContainer.appendChild(span);
  }
}

function applySavedTheme() {
  const profile = cloud.getActiveProfile();
  const theme = getThemeById(profile.selectedThemeId);
  gameScene.applyCockpitTheme(theme);
}

// ==================== 大廳 UI 渲染 ====================

function refreshLobbyUI() {
  const profile = cloud.getActiveProfile();
  lobbyNicknameEl.textContent = `${profile.nickname} (@${profile.accountId})`;
  lobbyTotalKmEl.textContent = `總里程: ${profile.totalKm.toFixed(2)} km · ⭐ ${profile.stars || 0}`;
  if (hudStarsCountEl) hudStarsCountEl.textContent = String(profile.stars || 0);
  bestEndlessOneWayEl.textContent = `${profile.bestEndlessOneWayKm.toFixed(2)} km (${formatTime(profile.bestEndlessOneWayTimeS)})`;
  bestEndlessTwoWayEl.textContent = `${profile.bestEndlessTwoWayKm.toFixed(2)} km (${formatTime(profile.bestEndlessTwoWayTimeS)})`;

  if (selection.levelId > profile.unlockedLevel) {
    selection.levelId = profile.unlockedLevel;
  }

  renderLevelsGrid(profile);
  renderGarageGrid(profile);
  updateSelectedSummary();
  applySavedTheme();
}

function renderLevelsGrid(profile) {
  levelsGrid.innerHTML = '';
  for (const lv of LEVELS) {
    const unlocked = lv.id <= profile.unlockedLevel;
    const cleared = profile.clearedLevels.includes(lv.id);
    const isSelected = selection.mode === 'level' && selection.levelId === lv.id;

    const card = document.createElement('button');
    card.className = `level-card ${!unlocked ? 'locked' : ''} ${isSelected ? 'selected' : ''}`;
    card.disabled = !unlocked;

    const tags = [`${lv.targetKm} km`, MAP_LABELS[lv.map || 'city'], lv.twoWay ? '雙向逆行' : '單向'];
    if (lv.policeMode === 'stealth') tags.push('🚨 潛行');
    if (lv.policeMode === 'chase') tags.push('🚓 警匪');
    if (lv.ambulance) tags.push('🚑 救護車');
    if (lv.noCrash) tags.push('無碰撞');
    if (lv.timeLimitS) tags.push(`限時 ${formatTime(lv.timeLimitS)}`);
    if (lv.minAvgKmh) tags.push(`均速≥${lv.minAvgKmh}`);
    if (lv.hearts < 3 && !lv.noCrash) tags.push(`${lv.hearts}命`);

    card.innerHTML = `
      <div class="lv-top">
        <span>第 ${lv.id} 關</span>
        <span>${!unlocked ? '🔒 未解鎖' : cleared ? '✅ 已通關' : '▶ 可挑戰'}</span>
      </div>
      <div class="lv-name">${lv.name}</div>
      <div class="lv-tags">
        ${tags.map((t, idx) => `<span class="lv-tag ${idx > 0 && (t.includes('雙向') || t.includes('無碰撞') || t.includes('限時')) ? 'warn' : ''}">${t}</span>`).join('')}
      </div>
      <div class="lv-desc">${lv.desc}</div>
    `;

    card.addEventListener('click', () => {
      selection.mode = 'level';
      selection.levelId = lv.id;
      document.querySelectorAll('.endless-card').forEach((el) => el.classList.remove('selected'));
      renderLevelsGrid(cloud.getActiveProfile());
      updateSelectedSummary();
    });

    levelsGrid.appendChild(card);
  }
}

function renderGarageGrid(profile) {
  garageGrid.innerHTML = '';
  const unlockedList = Array.isArray(profile.unlockedThemes) ? profile.unlockedThemes : ['classic_neon'];
  const myStars = profile.stars || 0;

  for (const theme of COCKPIT_THEMES) {
    const unlocked = theme.starCost === 0 || unlockedList.includes(theme.id);
    const equipped = profile.selectedThemeId === theme.id;
    const canAfford = myStars >= theme.starCost;

    const card = document.createElement('div');
    card.className = `theme-card ${!unlocked ? 'locked' : ''} ${equipped ? 'equipped' : ''}`;
    card.innerHTML = `
      <div class="theme-swatches">
        <span class="swatch" style="background:${theme.hoodColor}"></span>
        <span class="swatch" style="background:${theme.wheelColor}"></span>
        <span class="swatch" style="background:${theme.gripColor}"></span>
        <span class="swatch" style="background:${theme.ambientColor}"></span>
      </div>
      <div class="theme-title">${theme.name}</div>
      <div class="theme-desc">${theme.desc}</div>
      <div class="theme-req">${unlocked ? '✅ 已擁有' : `⭐ 需 ${theme.starCost} 顆星 (目前 ${myStars})`}</div>
      <div class="btn-row" style="gap: 6px;">
        <button class="pixel-btn small ${equipped ? 'accent' : unlocked ? 'secondary' : canAfford ? 'primary' : 'secondary'} btn-theme-action" ${(!unlocked && !canAfford) ? 'disabled' : ''}>
          ${equipped ? '使用中' : unlocked ? '裝備' : canAfford ? `⭐ 兌換 (${theme.starCost})` : '星星不足'}
        </button>
        <button class="pixel-btn small secondary btn-theme-preview">👁️ 預覽</button>
      </div>
    `;

    card.addEventListener('click', () => {
      gameScene.applyCockpitTheme(theme);
    });

    const previewBtn = card.querySelector('.btn-theme-preview');
    previewBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      gameScene.applyCockpitTheme(theme);
      gameScene.setCockpitVisible(true);
      startScreen.classList.add('hidden');
      btnExitPreview.classList.remove('hidden');
    });

    const btn = card.querySelector('.btn-theme-action');
    if (unlocked && !equipped) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        cloud.selectTheme(theme.id);
        applySavedTheme();
        renderGarageGrid(cloud.getActiveProfile());
      });
    } else if (!unlocked && canAfford) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (cloud.unlockThemeWithStars(theme.id, theme.starCost)) {
          applySavedTheme();
          refreshLobbyUI();
        }
      });
    }

    garageGrid.appendChild(card);
  }
}

async function renderLeaderboard() {
  leaderboardList.innerHTML = '<div class="lb-row"><span>...</span><span>載入排行榜中...</span><span></span></div>';
  const rows = await cloud.fetchLeaderboard(selection.lbCategory);
  const myId = cloud.getActiveProfile().accountId;

  if (rows.length === 0) {
    leaderboardList.innerHTML = '<div class="lb-row"><span>-</span><span>目前尚無紀錄，快去跑一局成為第一名！</span><span></span></div>';
    return;
  }

  leaderboardList.innerHTML = '';
  rows.forEach((row, idx) => {
    const el = document.createElement('div');
    el.className = `lb-row ${row.account_id === myId ? 'me' : ''}`;

    let valText = '';
    if (selection.lbCategory === 'endless_oneway') {
      valText = `${Number(row.best_endless_oneway_km).toFixed(2)} km (${formatTime(row.best_endless_oneway_time_s || 0)})`;
    } else if (selection.lbCategory === 'endless_twoway') {
      valText = `${Number(row.best_endless_twoway_km).toFixed(2)} km (${formatTime(row.best_endless_twoway_time_s || 0)})`;
    } else if (selection.lbCategory === 'fastest_10km') {
      valText = formatTime(row.best_10km_time_s);
    } else {
      valText = `${Number(row.total_km).toFixed(2)} km`;
    }

    el.innerHTML = `
      <span class="lb-rank">#${idx + 1}</span>
      <span>${row.nickname} <small style="color:#8b93c9">(@${row.account_id})</small></span>
      <span class="lb-val">${valText}</span>
    `;
    leaderboardList.appendChild(el);
  });
}

function updateSelectedSummary() {
  if (selection.mode === 'level') {
    const lv = LEVELS.find((l) => l.id === selection.levelId) || LEVELS[0];
    selectedModeLabel.textContent = `第 ${lv.id} 關：${lv.name} (${lv.targetKm} km${lv.twoWay ? ' · 雙向' : ''})`;
  } else if (selection.mode === 'vs') {
    selectedModeLabel.textContent = `⚔️ 1v1 對戰房間：${state.vsRoom?.room_code || ''} (${state.vsRoom?.distance_km || 5} km)`;
  } else if (selection.mode === 'endless_oneway') {
    selectedModeLabel.textContent = '無限單向模式 (3 條命 · 警車追緝)';
  } else {
    selectedModeLabel.textContent = '無限雙向模式 (3 條命 · 逆向 + 警車追緝)';
  }
}

// ==================== 遊戲流程控制 ====================

function resetGame() {
  state.mode = selection.mode;
  state.distanceM = 0;
  state.elapsedS = 0;
  state.speedKmh = GAME_CONFIG.CRUISE_SPEED_KMH;
  state.maxSpeedKmh = GAME_CONFIG.CRUISE_SPEED_KMH;
  // 修復 bug：玩家初始生成於中間偏右車道 (+1.8m)，不再直穿車輛中間
  state.playerX = GAME_CONFIG.PLAYER_START_X;
  state.steerNorm = 0;
  state.wasBoosting = false;
  state.invincibleTimer = 0;

  state.policeChaseActive = false;
  state.policeChaseTimer = 0;
  state.policeGap = 100;
  state.vsSyncTimer = 0;
  state.vsOppDistM = 0;
  state.vsOppTargetDistM = 0;
  state.vsOppX = state.vsIsHost ? -GAME_CONFIG.PLAYER_START_X : GAME_CONFIG.PLAYER_START_X;
  state.vsOppTargetX = state.vsOppX;
  state.vsOppSpeedKmh = GAME_CONFIG.CRUISE_SPEED_KMH;
  state.vsOppDead = false;
  state.isSpectating = false;

  // 重置救護車狀態
  if (state.ambMeshObj) {
    gameScene.scene.remove(state.ambMeshObj.group);
    state.ambMeshObj = null;
  }
  state.ambPhase = 'idle';
  state.ambTimer = 11 + Math.random() * 6;
  state.ambHitPlayer = false;
  state.diamondTimer = 0;
  gameScene.setAmbulanceWarning(false, 0);
  diamondBorder.classList.add('hidden');
  diamondHud.classList.add('hidden');
  diamondHud.classList.remove('expiring');

  gameScene.setCockpitVisible(true);
  policeSirenBorder.classList.add('hidden');
  policeChaseBanner.classList.add('hidden');
  vsHud.classList.add('hidden');
  vsMinimap.classList.add('hidden');
  spectatorBanner.classList.add('hidden');
  vsRoomScreen.classList.add('hidden');
  gameScene.updateOpponentCar(false, 0, 0);
  sound.stopLobbyMusic();
  sound.stopFinalSprintMusic();

  if (state.mode === 'level') {
    const lv = LEVELS.find((l) => l.id === selection.levelId) || LEVELS[0];
    state.currentLevel = lv;
    state.maxHearts = lv.hearts;
    state.hearts = lv.hearts;

    gameScene.setRoadMode(lv.twoWay);
    gameScene.setMapTheme(lv.map || 'city');
    traffic.configure({
      twoWay: lv.twoWay,
      trafficDensity: lv.trafficDensity,
      noHeal: lv.noHeal || lv.noCrash,
      maxHearts: lv.hearts,
      endlessMode: false,
      policeMode: lv.policeMode || 'none',
    });

    distLabel.textContent = '剩餘距離';
    timeLabel.textContent = lv.timeLimitS ? '剩餘時間' : '經過時間';
    avgSpeedRow.classList.toggle('hidden', !lv.minAvgKmh);
    objectivePill.textContent = `第${lv.id}關 ${lv.name}｜${lv.desc}`;
    objectivePill.classList.remove('hidden');
  } else if (state.mode === 'vs' && state.vsRoom) {
    const r = state.vsRoom;
    state.maxHearts = r.hearts;
    state.hearts = r.hearts;
    state.playerX = state.vsIsHost ? GAME_CONFIG.PLAYER_START_X : -GAME_CONFIG.PLAYER_START_X;
    state.vsOppName = state.vsIsHost ? (r.guest_name || '對手') : (r.host_name || '房主');

    gameScene.setRoadMode(Boolean(r.two_way));
    gameScene.setMapTheme(r.map_type || 'city');
    traffic.configure({
      twoWay: Boolean(r.two_way),
      trafficDensity: Number(r.traffic_density || 1.0),
      noHeal: false,
      maxHearts: r.hearts,
      endlessMode: false,
      allowDiamond: true,
      seed: r.seed || 12345,
    });

    distLabel.textContent = '剩餘距離';
    timeLabel.textContent = '經過時間';
    avgSpeedRow.classList.add('hidden');
    objectivePill.textContent = `⚔️ 1v1 對戰｜目標 ${r.distance_km} km`;
    objectivePill.classList.remove('hidden');
    vsHud.classList.remove('hidden');
    vsMinimap.classList.remove('hidden');
    vsOppNameEl.innerHTML = `${state.vsOppName}: <strong id="vs-opp-dist">0.00 km</strong>`;
  } else {
    const isTwoWay = state.mode === 'endless_twoway';
    state.maxHearts = GAME_CONFIG.ENDLESS_HEARTS;
    state.hearts = GAME_CONFIG.ENDLESS_HEARTS;

    gameScene.setRoadMode(isTwoWay);
    gameScene.setMapTheme(selection.endlessMap || 'city');
    traffic.configure({
      twoWay: isTwoWay,
      trafficDensity: 1.0,
      noHeal: false,
      maxHearts: GAME_CONFIG.ENDLESS_HEARTS,
      endlessMode: true,
      allowDiamond: true,
    });

    distLabel.textContent = '已行駛';
    timeLabel.textContent = '經過時間';
    avgSpeedRow.classList.add('hidden');
    objectivePill.textContent = isTwoWay ? '無限雙向模式｜3 命 · 小心警車!' : '無限單向模式｜3 命 · 小心警車!';
    objectivePill.classList.remove('hidden');
  }

  traffic.reset();
  updateHeartsHUD();
  applySavedTheme();
}

function startCountdown() {
  resetGame();
  startScreen.classList.add('hidden');
  resultScreen.classList.add('hidden');
  countdownOverlay.classList.remove('hidden');
  state.phase = 'COUNTDOWN';

  let step = 3;
  countdownText.textContent = String(step);
  sound.playCountdown(false);

  const timer = setInterval(() => {
    step--;
    if (step > 0) {
      countdownText.textContent = String(step);
      sound.playCountdown(false);
    } else if (step === 0) {
      countdownText.textContent = 'GO!';
      sound.playCountdown(true);
    } else {
      clearInterval(timer);
      countdownOverlay.classList.add('hidden');
      state.phase = 'RACING';
    }
  }, 850);
}

async function endGame(isVictory, failReason = '') {
  state.phase = 'ENDED';
  state.policeChaseActive = false;
  gameScene.setCockpitVisible(true);
  policeSirenBorder.classList.add('hidden');
  policeChaseBanner.classList.add('hidden');
  vsHud.classList.add('hidden');
  vsMinimap.classList.add('hidden');
  spectatorBanner.classList.add('hidden');
  diamondBorder.classList.add('hidden');
  diamondHud.classList.add('hidden');
  diamondHud.classList.remove('expiring');
  gameScene.setAmbulanceWarning(false, 0);
  if (state.ambMeshObj) {
    gameScene.scene.remove(state.ambMeshObj.group);
    state.ambMeshObj = null;
  }
  sound.stopFinalSprintMusic();
  sound.stopEngine();

  const distKm = state.distanceM / 1000;
  const avgKmh = state.elapsedS > 0 ? (distKm / (state.elapsedS / 3600)) : 0;

  if (isVictory) {
    sound.playWin();
  } else if (failReason === 'busted') {
    sound.playBusted();
  }

  await cloud.recordRunResult({
    mode: state.mode,
    levelObj: state.mode === 'level' ? state.currentLevel : null,
    isVictory,
    distanceKm: distKm,
    elapsedS: state.elapsedS,
  });

  if (state.mode === 'level') {
    btnRestart.classList.remove('hidden');
    btnBackLobby.classList.remove('hidden');
    btnBackVsRoom.classList.add('hidden');
    const lv = state.currentLevel;
    resultTitle.textContent = isVictory ? `🏆 第 ${lv.id} 關過關！` : '💥 挑戰失敗';
    if (isVictory) {
      resultSubtitle.textContent = `成功完成「${lv.name}」，已累計至總里程！`;
    } else if (failReason === 'stealth_fail') {
      resultSubtitle.textContent = '驚動警車響起警笛！潛行關卡失敗！';
    } else if (failReason === 'busted') {
      resultSubtitle.textContent = '時速低於 420 km/h 超過 5 秒，已被警察逮捕！';
    } else if (failReason === 'timeout') {
      resultSubtitle.textContent = '超過關卡時間限制，請再加速衝刺！';
    } else if (failReason === 'avgspeed') {
      resultSubtitle.textContent = `平均時速 ${Math.round(avgKmh)} km/h 未達關卡要求 ${lv.minAvgKmh} km/h！`;
    } else {
      resultSubtitle.textContent = lv.noCrash ? '發生碰撞，無碰撞挑戰失敗！' : '生命值已耗盡，下次再挑戰！';
    }
    btnNextLevel.classList.toggle('hidden', !(isVictory && lv.id < 50));
    if (isVictory && lv.id < 50) {
      const nextLv = LEVELS[lv.id];
      const rules = [`${nextLv.targetKm} km`, nextLv.twoWay ? '雙向逆行' : '單向'];
      if (nextLv.noCrash) rules.push('無碰撞');
      if (nextLv.timeLimitS) rules.push(`限時 ${formatTime(nextLv.timeLimitS)}`);
      if (nextLv.minAvgKmh) rules.push(`均速≥${nextLv.minAvgKmh}`);
      nextLevelPreview.innerHTML = `<strong>下一關預告：第 ${nextLv.id} 關「${nextLv.name}」</strong><br/>條件：${rules.join(' · ')}<br/>${nextLv.desc}`;
      nextLevelPreview.classList.remove('hidden');
    } else {
      nextLevelPreview.classList.add('hidden');
    }
  } else if (state.mode === 'vs') {
    nextLevelPreview.classList.add('hidden');
    btnNextLevel.classList.add('hidden');
    btnRestart.classList.add('hidden');
    btnBackLobby.classList.add('hidden');
    btnBackVsRoom.classList.remove('hidden');
    resultTitle.textContent = isVictory ? '🏆 你贏了！(YOU WIN!)' : '💥 你輸了！(YOU LOSE!)';
    resultTitle.style.fontSize = '40px';
    if (failReason === 'both_dead') {
      resultSubtitle.textContent = isVictory
        ? `雙方皆陣亡，你的距離 (${distKm.toFixed(2)} km) 比 ${state.vsOppName} (${(state.vsOppDistM / 1000).toFixed(2)} km) 更遠！`
        : `雙方皆陣亡，${state.vsOppName} (${(state.vsOppDistM / 1000).toFixed(2)} km) 跑得比你更遠！`;
    } else if (failReason === 'opp_win') {
      resultSubtitle.textContent = `${state.vsOppName} 率先衝過終點！`;
    } else {
      resultSubtitle.textContent = isVictory
        ? `你成功擊敗 ${state.vsOppName}！`
        : `已陣亡，${state.vsOppName} 獲勝！`;
    }
  } else {
    btnRestart.classList.remove('hidden');
    btnBackLobby.classList.remove('hidden');
    btnBackVsRoom.classList.add('hidden');
    nextLevelPreview.classList.add('hidden');
    resultTitle.textContent = failReason === 'busted' ? '🚓 BUSTED! 被警察逮捕' : '🏁 無限駕駛結算';
    resultSubtitle.textContent = failReason === 'busted'
      ? `車速過慢被警車追上！本次撐了 ${distKm.toFixed(2)} km`
      : `生命值耗盡，本次總計行駛 ${distKm.toFixed(2)} km！`;
    btnNextLevel.classList.add('hidden');
  }

  document.getElementById('stat-dist').textContent = `${distKm.toFixed(2)} km`;
  document.getElementById('stat-time').textContent = formatTime(state.elapsedS);
  document.getElementById('stat-max-speed').textContent = `${Math.round(state.maxSpeedKmh)} km/h`;
  document.getElementById('stat-avg-speed').textContent = `${Math.round(avgKmh)} km/h`;

  resultScreen.classList.remove('hidden');
  refreshLobbyUI();
}

function handleHeal() {
  if (state.hearts >= state.maxHearts) return;
  state.hearts = Math.min(state.maxHearts, state.hearts + 1);
  updateHeartsHUD();
  sound.playHeal();
  showToast(`💖 吃到愛心！回復 1 顆愛心 (${state.hearts}/${state.maxHearts})`, 1.6);
}

function handleCrash() {
  state.hearts = Math.max(0, state.hearts - 1);
  state.speedKmh = GAME_CONFIG.CRASH_SPEED_KMH;
  state.invincibleTimer = GAME_CONFIG.INVINCIBLE_DURATION_S;
  updateHeartsHUD();
  gameScene.triggerShake();
  sound.playCrash();

  if (state.hearts <= 0) {
    if (state.mode === 'vs') {
      // 1v1 先陣亡者進入觀戰模式，切換為對手的即時駕駛視角
      state.isSpectating = true;
      state.speedKmh = 0;
      sound.stopEngine();
      gameScene.setCockpitVisible(true);
      gameScene.updateOpponentCar(false, 0, 0);
      spectatorBanner.classList.remove('hidden');
      if (state.vsRoom) {
        cloud.updateRoomProgress(state.vsRoom.room_code, state.vsIsHost, {
          distM: state.distanceM,
          x: state.playerX,
          hearts: 0,
          dead: true,
        });
      }
    } else {
      endGame(false, 'crash');
    }
  } else {
    showToast(`💥 撞車了！剩餘 ${state.hearts} 顆愛心`, 1.6);
  }
}

function handleStar() {
  const totalStars = cloud.addStars(1);
  if (hudStarsCountEl) hudStarsCountEl.textContent = String(totalStars);
  sound.playStar();
  showToast(`⭐ 吃到星星！目前累積 ${totalStars} 顆`, 1.0);
}

function handleDiamond() {
  state.diamondTimer = GAME_CONFIG.DIAMOND_DURATION_S;
  sound.playBoostStart();
  showToast(`💎 獲得無敵鑽石！15 秒內撞飛所有車輛！(警察仍可逮捕)`, 2.2);
}

function handlePoliceTrigger() {
  if (state.mode === 'level' && state.currentLevel?.policeMode === 'stealth') {
    sound.playBusted();
    endGame(false, 'stealth_fail');
    return;
  }
  if (state.policeChaseActive) return;
  state.policeChaseActive = true;
  state.policeChaseTimer = GAME_CONFIG.POLICE_SURVIVE_S;
  state.policeGap = 100;
  state.sirenStepTimer = 0;
  policeSirenBorder.classList.remove('hidden');
  policeChaseBanner.classList.remove('hidden');
  showToast('🚨 超速經過警車！保持 ≥ 420 km/h 撐住 25 秒！', 2.2);
}

// ==================== 按鈕與事件綁定 ====================

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    if (btn.dataset.tab === 'leaderboard') renderLeaderboard();
  });
});

document.querySelectorAll('.endless-map-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.endless-map-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selection.endlessMap = btn.dataset.map || 'city';
    gameScene.setMapTheme(selection.endlessMap);
  });
});

document.querySelectorAll('.btn-select-endless').forEach((btn) => {
  btn.addEventListener('click', () => {
    selection.mode = btn.dataset.mode;
    document.querySelectorAll('.endless-card').forEach((c) => c.classList.remove('selected'));
    btn.closest('.endless-card').classList.add('selected');
    renderLevelsGrid(cloud.getActiveProfile());
    updateSelectedSummary();
  });
});

document.querySelectorAll('.lb-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lb-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selection.lbCategory = btn.dataset.cat;
    renderLeaderboard();
  });
});

// 帳號綁定彈窗
document.getElementById('btn-open-account').addEventListener('click', () => {
  const p = cloud.getActiveProfile();
  document.getElementById('input-account-id').value = p.accountId === 'guest' ? '' : p.accountId;
  document.getElementById('input-nickname').value = p.nickname;
  document.getElementById('input-pin').value = '';
  document.getElementById('account-msg').textContent = '';
  accountModal.classList.remove('hidden');
});

document.getElementById('btn-close-account').addEventListener('click', () => {
  accountModal.classList.add('hidden');
});

document.getElementById('btn-save-account').addEventListener('click', async () => {
  const acc = document.getElementById('input-account-id').value;
  const nick = document.getElementById('input-nickname').value;
  const pin = document.getElementById('input-pin').value;
  const msgEl = document.getElementById('account-msg');
  try {
    msgEl.textContent = '同步中...';
    await cloud.loginOrRegister(acc, nick, pin);
    accountModal.classList.add('hidden');
    refreshLobbyUI();
  } catch (err) {
    msgEl.textContent = err.message || '帳號綁定失敗';
  }
});

// 首次點擊大廳即啟動節奏背景音樂
document.addEventListener('pointerdown', () => {
  sound.init();
  if (state.phase === 'START') {
    sound.startLobbyMusic();
  }
}, { once: true });

// 車庫預覽切換
document.getElementById('btn-toggle-preview').addEventListener('click', () => {
  gameScene.setCockpitVisible(true);
  startScreen.classList.add('hidden');
  btnExitPreview.classList.remove('hidden');
});

btnExitPreview.addEventListener('click', () => {
  btnExitPreview.classList.add('hidden');
  startScreen.classList.remove('hidden');
  gameScene.setCockpitVisible(true);
  applySavedTheme();
});

// 遊戲中途退出按鈕
document.getElementById('btn-quit-race').addEventListener('click', async () => {
  if (state.phase !== 'RACING' && state.phase !== 'COUNTDOWN') return;
  state.phase = 'START';
  state.policeChaseActive = false;
  state.isSpectating = false;
  policeSirenBorder.classList.add('hidden');
  policeChaseBanner.classList.add('hidden');
  vsHud.classList.add('hidden');
  vsMinimap.classList.add('hidden');
  spectatorBanner.classList.add('hidden');
  diamondBorder.classList.add('hidden');
  diamondHud.classList.add('hidden');
  diamondHud.classList.remove('expiring');
  gameScene.setAmbulanceWarning(false, 0);
  if (state.ambMeshObj) {
    gameScene.scene.remove(state.ambMeshObj.group);
    state.ambMeshObj = null;
  }
  gameScene.setCockpitVisible(true);
  gameScene.updateOpponentCar(false, 0, 0);
  sound.stopFinalSprintMusic();
  sound.stopEngine();

  if (state.mode === 'vs' && state.vsRoom) {
    await cloud.resetRoomForRematch(state.vsRoom.room_code, state.vsIsHost, state.vsRoom.hearts);
    const latest = await cloud.fetchRoom(state.vsRoom.room_code);
    enterVsRoom(latest || state.vsRoom, state.vsIsHost);
  } else {
    startScreen.classList.remove('hidden');
    sound.startLobbyMusic();
    refreshLobbyUI();
  }
});

// 1v1 純房間準備流程
let vsPollTimer = null;

function enterVsRoom(room, isHost) {
  state.vsRoom = room;
  state.vsIsHost = isHost;
  state.vsReady = false;
  selection.mode = 'vs';
  updateSelectedSummary();

  startScreen.classList.add('hidden');
  resultScreen.classList.add('hidden');
  vsRoomScreen.classList.remove('hidden');
  vsRoomCodeTitle.textContent = room.room_code;
  vsRoomRulesText.textContent = `距離 ${room.distance_km} km · ${room.two_way ? '雙向逆行' : '單向'} · ${room.hearts} 命`;
  btnVsReady.textContent = '✅ 準備就緒 (READY)';
  btnVsReady.disabled = false;

  // 房間內設定控制（僅房主可改）
  vsRoomDistSel.value = String(room.distance_km || 10);
  vsRoomTwoWaySel.value = String(Boolean(room.two_way));
  vsRoomHeartsSel.value = String(room.hearts || 3);
  vsRoomMapSel.value = room.map_type || 'city';
  vsRoomDistSel.disabled = !isHost;
  vsRoomTwoWaySel.disabled = !isHost;
  vsRoomHeartsSel.disabled = !isHost;
  vsRoomMapSel.disabled = !isHost;

  // 房間內裝選單
  const profile = cloud.getActiveProfile();
  vsRoomThemeSel.innerHTML = '';
  for (const theme of COCKPIT_THEMES) {
    if (profile.totalKm >= theme.unlockKm) {
      const opt = document.createElement('option');
      opt.value = theme.id;
      opt.textContent = `${theme.name} (${theme.unlockKm}km)`;
      if (theme.id === profile.selectedThemeId) opt.selected = true;
      vsRoomThemeSel.appendChild(opt);
    }
  }

  if (vsPollTimer) clearInterval(vsPollTimer);
  vsPollTimer = setInterval(async () => {
    let camSnap = null;
    if (state.useWebcam && mirrorCanvas) {
      try {
        camSnap = mirrorCanvas.toDataURL('image/jpeg', 0.45);
      } catch {}
    }
    if (camSnap) {
      await cloud.updateRoomProgress(room.room_code, isHost, {
        distM: 0,
        x: isHost ? GAME_CONFIG.PLAYER_START_X : -GAME_CONFIG.PLAYER_START_X,
        hearts: room.hearts,
        camData: camSnap,
      });
    }

    const latest = await cloud.fetchRoom(room.room_code);
    if (!latest) return;
    state.vsRoom = latest;

    vsHostLabel.textContent = `房主：${latest.host_name || '等待中'}`;
    vsGuestLabel.textContent = latest.guest_name ? `對手：${latest.guest_name}` : '對手：等待加入...';
    vsRoomRulesText.textContent = `距離 ${latest.distance_km} km · ${MAP_LABELS[latest.map_type || 'city']} · ${latest.two_way ? '雙向逆行' : '單向'} · ${latest.hearts} 命`;
    if (!isHost) {
      vsRoomDistSel.value = String(latest.distance_km);
      vsRoomTwoWaySel.value = String(Boolean(latest.two_way));
      vsRoomHeartsSel.value = String(latest.hearts);
      vsRoomMapSel.value = latest.map_type || 'city';
    }

    if (latest.host_cam) vsHostCam.src = latest.host_cam;
    if (latest.guest_cam) vsGuestCam.src = latest.guest_cam;

    vsHostReadyBadge.textContent = latest.host_ready ? '✅ 已準備' : '未準備';
    vsHostReadyBadge.className = `status-pill ${latest.host_ready ? 'ready-ok' : ''}`;
    vsGuestReadyBadge.textContent = latest.guest_ready ? '✅ 已準備' : '未準備';
    vsGuestReadyBadge.className = `status-pill ${latest.guest_ready ? 'ready-ok' : ''}`;

    if (latest.host_ready && latest.guest_ready && latest.guest_id) {
      clearInterval(vsPollTimer);
      vsPollTimer = null;
      if (isHost && latest.status !== 'racing') {
        await cloud.setRoomReady(room.room_code, true, true, true);
      }
      startCountdown();
    }
  }, 900);
}

document.getElementById('btn-vs-create').addEventListener('click', async () => {
  const code = document.getElementById('vs-create-code').value;
  const distKm = Number(document.getElementById('vs-distance').value);
  const twoWay = document.getElementById('vs-twoway').value === 'true';
  const hearts = Number(document.getElementById('vs-hearts').value);
  const mapType = document.getElementById('vs-map').value;
  try {
    vsLobbyStatus.textContent = '建立房間中...';
    const room = await cloud.createRoom({ roomCode: code, distanceKm: distKm, twoWay, trafficDensity: 1.0, hearts, mapType });
    enterVsRoom(room, true);
  } catch (err) {
    vsLobbyStatus.textContent = err.message || '建立失敗';
  }
});

document.getElementById('btn-vs-join').addEventListener('click', async () => {
  const code = document.getElementById('vs-join-code').value;
  try {
    vsLobbyStatus.textContent = '加入房間中...';
    const room = await cloud.joinRoom(code);
    enterVsRoom(room, false);
  } catch (err) {
    vsLobbyStatus.textContent = err.message || '加入失敗';
  }
});

btnVsReady.addEventListener('click', async () => {
  if (!state.vsRoom) return;
  state.vsReady = !state.vsReady;
  btnVsReady.textContent = state.vsReady ? '⏳ 已準備 (點擊取消)' : '✅ 準備就緒 (READY)';
  await cloud.setRoomReady(state.vsRoom.room_code, state.vsIsHost, state.vsReady);
});

document.getElementById('btn-vs-cam').addEventListener('click', async () => {
  sound.init();
  const ok = await cv.init(() => {});
  if (ok) state.useWebcam = true;
});

document.getElementById('btn-vs-leave').addEventListener('click', () => {
  if (vsPollTimer) {
    clearInterval(vsPollTimer);
    vsPollTimer = null;
  }
  vsRoomScreen.classList.add('hidden');
  startScreen.classList.remove('hidden');
});

async function onHostRoomSettingChange() {
  if (!state.vsRoom || !state.vsIsHost) return;
  await cloud.updateRoomSettings(state.vsRoom.room_code, {
    distanceKm: Number(vsRoomDistSel.value),
    twoWay: vsRoomTwoWaySel.value === 'true',
    hearts: Number(vsRoomHeartsSel.value),
    mapType: vsRoomMapSel.value,
  });
}
vsRoomDistSel.addEventListener('change', onHostRoomSettingChange);
vsRoomTwoWaySel.addEventListener('change', onHostRoomSettingChange);
vsRoomHeartsSel.addEventListener('change', onHostRoomSettingChange);
vsRoomMapSel.addEventListener('change', onHostRoomSettingChange);

vsRoomThemeSel.addEventListener('change', () => {
  cloud.selectTheme(vsRoomThemeSel.value);
  applySavedTheme();
});

btnBackVsRoom.addEventListener('click', () => {
  if (!state.vsRoom) return;
  const roomRef = state.vsRoom;
  enterVsRoom(roomRef, state.vsIsHost);
  cloud.resetRoomForRematch(roomRef.room_code, state.vsIsHost, roomRef.hearts);
});

// 遊戲啟動按鈕
document.getElementById('btn-start-webcam').addEventListener('click', async () => {
  sound.init();
  const ok = await cv.init((msg) => {
    cvStatusEl.textContent = msg;
  });
  if (ok) {
    state.useWebcam = true;
    state.phase = 'CALIBRATING';
    calibrationHint.classList.remove('hidden');
  }
});

document.getElementById('btn-force-go').addEventListener('click', () => {
  sound.init();
  startCountdown();
});

document.getElementById('btn-start-keyboard').addEventListener('click', () => {
  sound.init();
  state.useWebcam = false;
  startCountdown();
});

document.getElementById('btn-restart').addEventListener('click', () => {
  sound.init();
  startCountdown();
});

document.getElementById('btn-next-level').addEventListener('click', () => {
  sound.init();
  if (selection.levelId < 50) selection.levelId += 1;
  startCountdown();
});

document.getElementById('btn-toggle-music').addEventListener('click', (e) => {
  sound.init();
  const isOn = sound.toggleLobbyMusic();
  e.target.textContent = isOn ? '🔊 音樂: 開' : '🔇 音樂: 關';
});

document.getElementById('btn-back-lobby').addEventListener('click', () => {
  resultScreen.classList.add('hidden');
  startScreen.classList.remove('hidden');
  state.phase = 'START';
  sound.stopEngine();
  sound.startLobbyMusic();
  refreshLobbyUI();
});

// ==================== 主迴圈 ====================

let lastTime = performance.now();
let calibrationReadyTimer = 0;
let cvThrottleTimer = 0;
const isMobileDevice = window.innerWidth <= 900 || 'ontouchstart' in window;

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (state.useWebcam) {
    cv.update(dt);
    badgeHands.textContent = `HANDS: ${cv.handsDetected}`;
    badgeHands.className = `badge ${cv.handsDetected >= 2 ? 'on' : 'off'}`;
    badgeMouth.textContent = cv.mouthOpen ? 'MOUTH: OPEN' : 'MOUTH: OK';
    badgeMouth.className = `badge ${cv.faceDetected ? 'on' : 'off'}`;
  }

  if (state.phase === 'CALIBRATING') {
    if (calibrationPreviewCtx) {
      calibrationPreviewCtx.imageSmoothingEnabled = false;
      calibrationPreviewCtx.drawImage(mirrorCanvas, 0, 0, 144, 81);
    }
    calHandsOk.textContent = cv.handsDetected >= 2 ? '✅ 雙手就緒' : `❌ 雙手 (${cv.handsDetected}/2)`;
    calFaceOk.textContent = cv.faceDetected ? '✅ 臉部就緒' : '❌ 臉部';
    if (cv.handsDetected >= 2 && cv.faceDetected) {
      calibrationReadyTimer += dt;
      if (calibrationReadyTimer >= 1.1) {
        calibrationReadyTimer = 0;
        startCountdown();
      }
    } else {
      calibrationReadyTimer = 0;
    }
  }

  if (state.phase === 'RACING') {
    state.elapsedS += dt;

    // 1. 操控輸入
    let steerInput = state.useWebcam ? cv.steerNorm : 0;
    if (keys.left) steerInput -= 1;
    if (keys.right) steerInput += 1;
    steerInput = Math.max(-1, Math.min(1, steerInput));
    state.steerNorm += (steerInput - state.steerNorm) * (state.useWebcam ? 0.85 : 0.48);

    const isBraking = (state.useWebcam && cv.isBraking) || keys.brake;
    const isBoosting = !isBraking && ((state.useWebcam && cv.mouthOpen) || keys.boost);
    if (isBoosting && !state.wasBoosting) {
      sound.playBoostStart();
    }
    state.wasBoosting = isBoosting;

    // 2. 目標車速與平滑加減速
    let targetSpeed = GAME_CONFIG.CRUISE_SPEED_KMH;
    if (isBraking) targetSpeed = GAME_CONFIG.BRAKE_SPEED_KMH;
    else if (isBoosting) targetSpeed = GAME_CONFIG.BOOST_SPEED_KMH;

    const accelRate = isBraking ? 4.5 : isBoosting ? 3.4 : 2.4;
    state.speedKmh += (targetSpeed - state.speedKmh) * Math.min(1, dt * accelRate);
    if (state.speedKmh > state.maxSpeedKmh) state.maxSpeedKmh = state.speedKmh;

    const speedMs = kmhToMs(state.speedKmh);

    // 3. 玩家橫向移動
    state.playerX += state.steerNorm * dt * 11.5;
    const maxRoadX = GAME_CONFIG.ROAD_HALF_WIDTH - 1.15;
    if (state.playerX < -maxRoadX) state.playerX = -maxRoadX;
    if (state.playerX > maxRoadX) state.playerX = maxRoadX;

    // 4. 累計距離與無敵計時（1v1 陣亡觀戰時停止計算自己的距離）
    if (!state.isSpectating) {
      state.distanceM += speedMs * dt;
    }
    if (state.invincibleTimer > 0) state.invincibleTimer -= dt;
    if (state.diamondTimer > 0) {
      const prevCeil = Math.ceil(state.diamondTimer);
      state.diamondTimer = Math.max(0, state.diamondTimer - dt);
      const currCeil = Math.ceil(state.diamondTimer);
      if (state.diamondTimer > 0) {
        diamondBorder.classList.remove('hidden');
        diamondHud.classList.remove('hidden');
        diamondTimerText.textContent = state.diamondTimer.toFixed(1);
        const expiring = state.diamondTimer <= 3.0;
        diamondHud.classList.toggle('expiring', expiring);
        if (expiring && currCeil !== prevCeil && currCeil >= 1) {
          sound.playTone(760, 0.08, 'square', 0.09);
        }
      } else {
        diamondBorder.classList.add('hidden');
        diamondHud.classList.add('hidden');
        diamondHud.classList.remove('expiring');
        showToast('💎 無敵鑽石效果結束！', 1.2);
      }
    }

    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) toastBanner.classList.add('hidden');
    }

    // 5. 警察追緝邏輯 (無限模式與警察關卡：低於 420 km/h 持續 5 秒即逮捕)
    if (state.policeChaseActive) {
      state.policeChaseTimer -= dt;
      state.sirenStepTimer -= dt;
      if (state.sirenStepTimer <= 0) {
        state.sirenStepTimer = 0.34;
        state.sirenHigh = !state.sirenHigh;
        sound.playPoliceSirenStep(state.sirenHigh);
      }

      if (state.speedKmh < GAME_CONFIG.POLICE_CHASE_SPEED_KMH) {
        state.policeGap -= (100 / GAME_CONFIG.POLICE_BUST_DURATION_S) * dt;
      } else {
        state.policeGap = Math.min(100, state.policeGap + 35 * dt);
      }

      policeTimerText.textContent = String(Math.max(0, Math.ceil(state.policeChaseTimer)));
      policeGapFill.style.width = `${Math.max(0, Math.min(100, state.policeGap))}%`;
      if (state.speedKmh < GAME_CONFIG.POLICE_CHASE_SPEED_KMH) {
        const remainBust = Math.max(0, (state.policeGap / 100) * GAME_CONFIG.POLICE_BUST_DURATION_S);
        policeWarningText.textContent = `⚠️ 低於 420 km/h！${remainBust.toFixed(1)} 秒後逮捕！快張嘴加速！`;
      } else {
        policeWarningText.textContent = '✅ 速度 ≥ 420 km/h！繼續保持甩掉警察！';
      }

      if (state.policeGap <= 0) {
        endGame(false, 'busted');
        return;
      }
      if (state.policeChaseTimer <= 0) {
        state.policeChaseActive = false;
        policeSirenBorder.classList.add('hidden');
        policeChaseBanner.classList.add('hidden');
        showToast('🚓 成功甩掉警車！', 2.0);
      }
    }

    // 6. 更新車陣與場景
    const distKm = state.distanceM / 1000;
    const isLevel = state.mode === 'level';
    const isVs = state.mode === 'vs';
    const targetM = isLevel
      ? state.currentLevel.targetKm * 1000
      : isVs && state.vsRoom
        ? state.vsRoom.distance_km * 1000
        : 20000;
    const remainingM = (isLevel || isVs) ? Math.max(0, targetM - state.distanceM) : null;
    const progress = (isLevel || isVs) ? Math.min(1, state.distanceM / targetM) : ((distKm % 20) / 20);
    const skyMode = isLevel ? state.currentLevel.skyMode : 'cycle';

    // 最後 500 公尺播放震撼終點衝刺音樂
    if ((isLevel || isVs) && remainingM !== null && remainingM <= 500 && remainingM > 0) {
      sound.startFinalSprintMusic();
    }

    // 1v1 同步進度、3D 對手車輛與觀戰判定
    if (isVs && state.vsRoom) {
      state.vsSyncTimer += dt;
      vsMeDistEl.textContent = `${distKm.toFixed(2)} km`;

      if (!state.isSpectating) {
        const relZ = -(state.vsOppDistM - state.distanceM);
        const showOpp = !state.vsOppDead && Math.abs(relZ) < 230;
        gameScene.updateOpponentCar(showOpp, relZ, state.vsOppX);

        // 雙方車輛互相碰撞判定（非無敵、非觀戰時）
        if (showOpp && state.invincibleTimer <= 0) {
          if (Math.abs(relZ) < 3.6 && Math.abs(state.vsOppX - state.playerX) < 1.8) {
            handleCrash();
          }
        }
      }

      // 平滑插值 + 速度預測，避免對手車輛與觀戰視角一頓一頓
      if (!state.vsOppDead) {
        state.vsOppTargetDistM += kmhToMs(state.vsOppSpeedKmh) * dt;
      }
      state.vsOppDistM += (state.vsOppTargetDistM - state.vsOppDistM) * Math.min(1, dt * 8);
      state.vsOppX += (state.vsOppTargetX - state.vsOppX) * Math.min(1, dt * 10);

      // 更新左側 1v1 直線小地圖
      const myPct = Math.max(0, Math.min(100, (state.distanceM / targetM) * 100));
      const oppPct = Math.max(0, Math.min(100, (state.vsOppDistM / targetM) * 100));
      minimapMe.style.bottom = `${myPct}%`;
      minimapMe.textContent = state.isSpectating ? '☠️' : '●';
      minimapOpp.style.bottom = `${oppPct}%`;
      minimapOpp.textContent = state.vsOppDead ? '☠️' : '▼';

      if (state.vsSyncTimer >= 0.25) {
        state.vsSyncTimer = 0;
        cloud.updateRoomProgress(state.vsRoom.room_code, state.vsIsHost, {
          distM: state.distanceM,
          x: state.playerX,
          speed: state.isSpectating ? 0 : state.speedKmh,
          hearts: state.hearts,
          dead: state.isSpectating,
        });
        cloud.fetchRoom(state.vsRoom.room_code).then((latest) => {
          if (!latest || state.phase !== 'RACING') return;
          const oppDist = state.vsIsHost ? latest.guest_dist_m : latest.host_dist_m;
          const oppX = state.vsIsHost ? latest.guest_x : latest.host_x;
          const oppSpeed = state.vsIsHost ? latest.guest_speed : latest.host_speed;
          const oppDead = state.vsIsHost ? latest.guest_dead : latest.host_dead;
          state.vsOppTargetDistM = oppDist || 0;
          state.vsOppTargetX = oppX ?? 0;
          state.vsOppSpeedKmh = oppSpeed || GAME_CONFIG.CRUISE_SPEED_KMH;
          state.vsOppDead = Boolean(oppDead);

          const oppEl = document.getElementById('vs-opp-dist');
          if (oppEl) oppEl.textContent = `${(state.vsOppDistM / 1000).toFixed(2)} km`;
          vsOppBarFill.style.width = `${Math.min(100, (state.vsOppDistM / targetM) * 100)}%`;

          if (latest.winner_id && latest.winner_id !== cloud.getActiveProfile().accountId) {
            endGame(false, 'opp_win');
            return;
          }
          // 雙方皆陣亡 -> 比距離誰長誰贏
          if (state.isSpectating && state.vsOppDead) {
            const iWin = state.distanceM >= state.vsOppDistM;
            endGame(iWin, 'both_dead');
          }
        });
      }
    }

    // 5.5 救護車 700 km/h 玩法 (穿插於指定關卡與無限模式)
    const ambEnabled = !state.isSpectating && ((isLevel && state.currentLevel?.ambulance) || (!isLevel && !isVs));
    if (ambEnabled) {
      if (state.ambPhase === 'idle') {
        state.ambTimer -= dt;
        if (state.ambTimer <= 0) {
          state.ambPhase = 'warning';
          state.ambTimer = 3.0;
          state.ambLane = Math.floor(Math.random() * GAME_CONFIG.NUM_LANES);
          state.ambHitPlayer = false;
          showToast('🚑 警告！紅燈車道 3 秒後救護車 700 km/h 通過！', 2.4);
        }
      } else if (state.ambPhase === 'warning') {
        state.ambTimer -= dt;
        gameScene.setAmbulanceWarning(true, laneToX(state.ambLane));
        if (Math.floor(state.ambTimer * 4) !== Math.floor((state.ambTimer + dt) * 4)) {
          sound.playPoliceSirenStep(Math.floor(state.ambTimer * 4) % 2 === 0);
        }
        if (state.ambTimer <= 0) {
          gameScene.setAmbulanceWarning(false, 0);
          state.ambPhase = 'rushing';
          state.ambZ = 18; // 從玩家後方出現，高速超車衝向前方
          state.ambMeshObj = createAmbulanceMesh();
          state.ambMeshObj.group.position.set(laneToX(state.ambLane), 0, state.ambZ);
          gameScene.scene.add(state.ambMeshObj.group);
        }
      } else if (state.ambPhase === 'rushing' && state.ambMeshObj) {
        const prevZ = state.ambZ;
        // 固定維持比玩家快約 160 km/h，清楚看見救護車從旁衝過去直到消失在遠方
        const ambRelMs = kmhToMs(160);
        state.ambZ -= ambRelMs * dt;
        const currZ = state.ambZ;
        state.ambMeshObj.group.position.z = currZ;
        const blink = Math.floor(performance.now() / 110) % 2 === 0;
        state.ambMeshObj.sirenL.visible = blink;
        state.ambMeshObj.sirenR.visible = !blink;

        // 無敵連續撞飛該車道的 NPC（掃描式區間判定，絕不漏撞）
        traffic.launchNpcsInLane(state.ambLane, prevZ, currZ);

        // 掃描式玩家碰撞判定（鑽石無敵期間免疫翻車與扣血）
        const minZ = Math.min(prevZ, currZ) - 3.6;
        const maxZ = Math.max(prevZ, currZ) + 3.6;
        if (!state.ambHitPlayer && state.invincibleTimer <= 0 && state.diamondTimer <= 0) {
          if (0 >= minZ && 0 <= maxZ && Math.abs(laneToX(state.ambLane) - state.playerX) < 1.95) {
            state.ambHitPlayer = true;
            gameScene.triggerFlip();
            state.hearts = Math.max(0, state.hearts - 1);
            state.invincibleTimer = 3.0;
            state.speedKmh = GAME_CONFIG.CRASH_SPEED_KMH;
            updateHeartsHUD();
            sound.playCrash();
            if (state.hearts <= 0) {
              endGame(false, 'crash');
              return;
            }
            showToast('💥 被救護車撞飛！原地重生 (3秒無敵保護)', 2.4);
          }
        }

        if (state.ambZ < -220) {
          gameScene.scene.remove(state.ambMeshObj.group);
          state.ambMeshObj = null;
          state.ambPhase = 'idle';
          state.ambTimer = 14 + Math.random() * 8;
        }
      }
    } else {
      gameScene.setAmbulanceWarning(false, 0);
    }

    if (!state.isSpectating) {
      traffic.update(
        dt,
        speedMs,
        state.speedKmh,
        state.playerX,
        state.invincibleTimer > 0,
        state.hearts,
        handleCrash,
        handleHeal,
        handlePoliceTrigger,
        distKm,
        handleStar,
        state.diamondTimer > 0,
        handleDiamond
      );
      gameScene.update(
        dt,
        speedMs,
        state.playerX,
        state.steerNorm,
        isBoosting,
        isBraking,
        state.invincibleTimer > 0,
        progress,
        skyMode,
        state.policeChaseActive,
        remainingM,
        state.diamondTimer > 0
      );
      sound.updateEngine(state.speedKmh, true, isBoosting);
    } else {
      // 觀戰模式：完整切換為對手的即時駕駛視角（保留方向盤 + NPC 車流繼續移動）
      const oppSpeedMs = kmhToMs(state.vsOppSpeedKmh);
      traffic.update(
        dt,
        oppSpeedMs,
        state.vsOppSpeedKmh,
        state.vsOppX,
        true,
        state.hearts,
        () => {},
        () => {},
        null,
        state.vsOppDistM / 1000
      );
      gameScene.update(
        dt,
        oppSpeedMs,
        state.vsOppX,
        0,
        state.vsOppSpeedKmh > 400,
        false,
        false,
        Math.min(1, state.vsOppDistM / targetM),
        skyMode,
        false,
        Math.max(0, targetM - state.vsOppDistM)
      );
      sound.stopEngine();
    }

    // 7. 更新 HUD
    if (isLevel) {
      const lv = state.currentLevel;
      const remainingKm = Math.max(0, (targetM - state.distanceM) / 1000);
      distText.textContent = `${remainingKm.toFixed(2)} km`;
      distBarFill.style.width = `${Math.min(100, (state.distanceM / targetM) * 100)}%`;

      if (lv.timeLimitS) {
        const remainS = Math.max(0, lv.timeLimitS - state.elapsedS);
        timeText.textContent = formatTime(remainS);
        if (remainS <= 0) {
          endGame(false, 'timeout');
          return;
        }
      } else {
        timeText.textContent = formatTime(state.elapsedS);
      }

      if (lv.minAvgKmh) {
        const avgKmh = state.elapsedS > 0 ? (distKm / (state.elapsedS / 3600)) : state.speedKmh;
        avgSpeedText.textContent = `${Math.round(avgKmh)} / ${lv.minAvgKmh} km/h`;
      }
    } else {
      distText.textContent = `${distKm.toFixed(2)} km`;
      distBarFill.style.width = `${Math.min(100, ((distKm % 5) / 5) * 100)}%`;
      timeText.textContent = formatTime(state.elapsedS);
    }

    speedValueEl.textContent = String(Math.round(state.isSpectating ? state.vsOppSpeedKmh : state.speedKmh));
    brakeIndicator.classList.toggle('braking', isBraking);
    brakeIndicator.textContent = isBraking ? 'BRAKING!' : 'BRAKE (露掌心)';
    const degDisplay = state.useWebcam ? cv.steerDeg : Math.round(state.steerNorm * 35);
    steerIndicator.textContent = `STEER: ${degDisplay}°`;

    if (isBoosting) {
      boostStateText.textContent = 'BOOSTING!';
      boostStateText.className = 'value active';
      boostBarFill.className = 'active';
      boostBarFill.style.width = '100%';
    } else {
      boostStateText.textContent = 'READY (張大嘴)';
      boostStateText.className = 'value ready';
      boostBarFill.className = 'ready';
      boostBarFill.style.width = '100%';
    }

    // 8. 關卡與 1v1 終點判定
    if (isVs && state.vsRoom && !state.isSpectating && state.distanceM >= targetM) {
      cloud.updateRoomProgress(state.vsRoom.room_code, state.vsIsHost, {
        distM: state.distanceM,
        x: state.playerX,
        hearts: state.hearts,
        dead: false,
        winnerId: cloud.getActiveProfile().accountId,
      });
      endGame(true);
    } else if (isLevel && state.distanceM >= targetM) {
      const lv = state.currentLevel;
      const avgKmh = state.elapsedS > 0 ? (distKm / (state.elapsedS / 3600)) : 0;
      if (lv.minAvgKmh && avgKmh < lv.minAvgKmh) {
        endGame(false, 'avgspeed');
      } else {
        endGame(true);
      }
    }
  } else {
    gameScene.update(dt, 28, GAME_CONFIG.PLAYER_START_X, 0, false, false, false, 0, 'cycle', false);
  }
}

refreshLobbyUI();
requestAnimationFrame(loop);
