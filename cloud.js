import { GAME_CONFIG } from './config.js';

const LOCAL_PROFILES_KEY = 'nmd_profiles_v1';
const LOCAL_ACTIVE_ID_KEY = 'nmd_active_account_v1';
const LOCAL_CLOUD_CFG_KEY = 'nmd_cloud_cfg_v1';
const LOCAL_LEADERBOARD_KEY = 'nmd_leaderboard_v1';

function defaultProfile(accountId, nickname, pin = '') {
  return {
    accountId,
    nickname: nickname || accountId,
    pin,
    totalKm: 0,
    stars: 0,
    unlockedThemes: ['classic_neon'],
    unlockedLevel: 1,
    clearedLevels: [],
    selectedThemeId: 'classic_neon',
    bestEndlessOneWayKm: 0,
    bestEndlessOneWayTimeS: 0,
    bestEndlessTwoWayKm: 0,
    bestEndlessTwoWayTimeS: 0,
    best10KmTimeS: null,
    updatedAt: new Date().toISOString(),
  };
}

export class CloudAccountManager {
  constructor() {
    this.profiles = this._loadLocalProfiles();
    this.activeId = localStorage.getItem(LOCAL_ACTIVE_ID_KEY) || '';
    this.cloudCfg = this._loadCloudCfg();

    if (!this.activeId || !this.profiles[this.activeId]) {
      // 建立預設訪客帳號方便立即遊玩
      const guest = defaultProfile('guest', '霓虹車手');
      this.profiles.guest = guest;
      this.activeId = 'guest';
      this._saveLocalProfiles();
      localStorage.setItem(LOCAL_ACTIVE_ID_KEY, 'guest');
    }
  }

  _loadLocalProfiles() {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_PROFILES_KEY) || '{}');
    } catch {
      return {};
    }
  }

  _saveLocalProfiles() {
    localStorage.setItem(LOCAL_PROFILES_KEY, JSON.stringify(this.profiles));
  }

  _loadCloudCfg() {
    try {
      const saved = JSON.parse(localStorage.getItem(LOCAL_CLOUD_CFG_KEY) || '{}');
      return {
        url: (saved.url || GAME_CONFIG.SUPABASE_URL || '').replace(/\/+$/, ''),
        anonKey: saved.anonKey || GAME_CONFIG.SUPABASE_ANON_KEY || '',
      };
    } catch {
      return {
        url: (GAME_CONFIG.SUPABASE_URL || '').replace(/\/+$/, ''),
        anonKey: GAME_CONFIG.SUPABASE_ANON_KEY || '',
      };
    }
  }

  setCloudConfig(url, anonKey) {
    this.cloudCfg = {
      url: (url || '').trim().replace(/\/+$/, ''),
      anonKey: (anonKey || '').trim(),
    };
    localStorage.setItem(LOCAL_CLOUD_CFG_KEY, JSON.stringify(this.cloudCfg));
  }

  isCloudEnabled() {
    return Boolean(this.cloudCfg.url && this.cloudCfg.anonKey);
  }

  getActiveProfile() {
    return this.profiles[this.activeId];
  }

  _headers(extra = {}) {
    return {
      apikey: this.cloudCfg.anonKey,
      Authorization: `Bearer ${this.cloudCfg.anonKey}`,
      'Content-Type': 'application/json',
      ...extra,
    };
  }

  /**
   * 綁定 / 登入或註冊帳號（跨電腦同步）
   */
  async loginOrRegister(rawAccountId, nickname, pin = '') {
    const accountId = rawAccountId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!accountId) throw new Error('帳號僅能包含英文、數字、底線或減號');
    const cleanNick = (nickname || accountId).trim().slice(0, 16);

    if (this.isCloudEnabled()) {
      const res = await fetch(
        `${this.cloudCfg.url}/rest/v1/players?account_id=eq.${encodeURIComponent(accountId)}&select=*`,
        { headers: this._headers() }
      );
      if (res.ok) {
        const rows = await res.json();
        if (rows.length > 0) {
          const row = rows[0];
          if (row.pin && pin && row.pin !== pin) {
            throw new Error('帳號密碼 (PIN) 不正確');
          }
          const loaded = {
            accountId: row.account_id,
            nickname: cleanNick || row.nickname,
            pin: row.pin || pin,
            totalKm: Number(row.total_km || 0),
            stars: Number(row.stars || 0),
            unlockedThemes: Array.isArray(row.unlocked_themes) && row.unlocked_themes.length > 0 ? row.unlocked_themes : ['classic_neon'],
            unlockedLevel: Number(row.unlocked_level || 1),
            clearedLevels: Array.isArray(row.cleared_levels) ? row.cleared_levels : [],
            selectedThemeId: row.selected_theme_id || 'classic_neon',
            bestEndlessOneWayKm: Number(row.best_endless_oneway_km || 0),
            bestEndlessOneWayTimeS: Number(row.best_endless_oneway_time_s || 0),
            bestEndlessTwoWayKm: Number(row.best_endless_twoway_km || 0),
            bestEndlessTwoWayTimeS: Number(row.best_endless_twoway_time_s || 0),
            best10KmTimeS: row.best_10km_time_s !== null ? Number(row.best_10km_time_s) : null,
            updatedAt: row.updated_at || new Date().toISOString(),
          };
          this.profiles[accountId] = loaded;
          this.activeId = accountId;
          this._saveLocalProfiles();
          localStorage.setItem(LOCAL_ACTIVE_ID_KEY, accountId);
          await this.syncProfileToCloud();
          return loaded;
        }
      }
    }

    // 本機已有或全新建立
    const existing = this.profiles[accountId];
    if (existing) {
      if (existing.pin && pin && existing.pin !== pin) {
        throw new Error('本機帳號密碼 (PIN) 不正確');
      }
      if (cleanNick) existing.nickname = cleanNick;
      if (pin) existing.pin = pin;
    } else {
      this.profiles[accountId] = defaultProfile(accountId, cleanNick, pin);
    }

    this.activeId = accountId;
    this._saveLocalProfiles();
    localStorage.setItem(LOCAL_ACTIVE_ID_KEY, accountId);
    await this.syncProfileToCloud();
    return this.profiles[accountId];
  }

  updateNickname(newNick) {
    const p = this.getActiveProfile();
    p.nickname = newNick.trim().slice(0, 16) || p.accountId;
    this._saveLocalProfiles();
    this.syncProfileToCloud();
  }

  selectTheme(themeId) {
    const p = this.getActiveProfile();
    p.selectedThemeId = themeId;
    this._saveLocalProfiles();
    this.syncProfileToCloud();
  }

  addStars(amount = 1) {
    const p = this.getActiveProfile();
    p.stars = (p.stars || 0) + amount;
    this._saveLocalProfiles();
    return p.stars;
  }

  unlockThemeWithStars(themeId, cost) {
    const p = this.getActiveProfile();
    const list = Array.isArray(p.unlockedThemes) ? p.unlockedThemes : ['classic_neon'];
    if (list.includes(themeId)) {
      this.selectTheme(themeId);
      return true;
    }
    if ((p.stars || 0) < cost) return false;
    p.stars -= cost;
    list.push(themeId);
    p.unlockedThemes = list;
    p.selectedThemeId = themeId;
    this._saveLocalProfiles();
    this.syncProfileToCloud();
    return true;
  }

  /**
   * 紀錄一局遊戲結果並更新總里程、關卡解鎖與排行榜
   */
  async recordRunResult({
    mode, // 'level' | 'endless_oneway' | 'endless_twoway'
    levelObj = null,
    isVictory = false,
    distanceKm = 0,
    elapsedS = 0,
  }) {
    const p = this.getActiveProfile();
    p.totalKm = Number((p.totalKm + distanceKm).toFixed(3));
    p.updatedAt = new Date().toISOString();

    if (mode === 'level' && levelObj && isVictory) {
      if (!p.clearedLevels.includes(levelObj.id)) {
        p.clearedLevels.push(levelObj.id);
      }
      if (levelObj.id >= p.unlockedLevel && levelObj.id < 50) {
        p.unlockedLevel = levelObj.id + 1;
      }
      if (levelObj.targetKm === 10) {
        if (p.best10KmTimeS === null || elapsedS < p.best10KmTimeS) {
          p.best10KmTimeS = Number(elapsedS.toFixed(2));
        }
      }
    }

    if (mode === 'endless_oneway') {
      if (distanceKm > p.bestEndlessOneWayKm) {
        p.bestEndlessOneWayKm = Number(distanceKm.toFixed(2));
        p.bestEndlessOneWayTimeS = Number(elapsedS.toFixed(1));
      }
    }

    if (mode === 'endless_twoway') {
      if (distanceKm > p.bestEndlessTwoWayKm) {
        p.bestEndlessTwoWayKm = Number(distanceKm.toFixed(2));
        p.bestEndlessTwoWayTimeS = Number(elapsedS.toFixed(1));
      }
    }

    this._saveLocalProfiles();
    this._saveLocalLeaderboardEntry(p);
    await this.syncProfileToCloud();
  }

  _saveLocalLeaderboardEntry(p) {
    let list = [];
    try {
      list = JSON.parse(localStorage.getItem(LOCAL_LEADERBOARD_KEY) || '[]');
    } catch {
      list = [];
    }
    const idx = list.findIndex((r) => r.account_id === p.accountId);
    const entry = {
      account_id: p.accountId,
      nickname: p.nickname,
      total_km: p.totalKm,
      best_endless_oneway_km: p.bestEndlessOneWayKm,
      best_endless_oneway_time_s: p.bestEndlessOneWayTimeS,
      best_endless_twoway_km: p.bestEndlessTwoWayKm,
      best_endless_twoway_time_s: p.bestEndlessTwoWayTimeS,
      best_10km_time_s: p.best10KmTimeS,
    };
    if (idx >= 0) list[idx] = entry;
    else list.push(entry);
    localStorage.setItem(LOCAL_LEADERBOARD_KEY, JSON.stringify(list));
  }

  async syncProfileToCloud() {
    const p = this.getActiveProfile();
    this._saveLocalLeaderboardEntry(p);
    if (!this.isCloudEnabled()) return false;

    try {
      const payload = {
        account_id: p.accountId,
        nickname: p.nickname,
        pin: p.pin || '',
        total_km: p.totalKm,
        stars: p.stars || 0,
        unlocked_themes: Array.isArray(p.unlockedThemes) ? p.unlockedThemes : ['classic_neon'],
        unlocked_level: p.unlockedLevel,
        cleared_levels: p.clearedLevels,
        selected_theme_id: p.selectedThemeId,
        best_endless_oneway_km: p.bestEndlessOneWayKm,
        best_endless_oneway_time_s: p.bestEndlessOneWayTimeS,
        best_endless_twoway_km: p.bestEndlessTwoWayKm,
        best_endless_twoway_time_s: p.bestEndlessTwoWayTimeS,
        best_10km_time_s: p.best10KmTimeS,
        updated_at: new Date().toISOString(),
      };
      const res = await fetch(`${this.cloudCfg.url}/rest/v1/players`, {
        method: 'POST',
        headers: this._headers({ Prefer: 'resolution=merge-duplicates' }),
        body: JSON.stringify(payload),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  /**
   * 取得排行榜 (category: 'endless_oneway' | 'endless_twoway' | 'total_km' | 'fastest_10km')
   */
  async fetchLeaderboard(category) {
    let rows = [];
    if (this.isCloudEnabled()) {
      try {
        let query = 'select=account_id,nickname,total_km,best_endless_oneway_km,best_endless_oneway_time_s,best_endless_twoway_km,best_endless_twoway_time_s,best_10km_time_s&limit=25';
        if (category === 'endless_oneway') query += '&best_endless_oneway_km=gt.0&order=best_endless_oneway_km.desc';
        else if (category === 'endless_twoway') query += '&best_endless_twoway_km=gt.0&order=best_endless_twoway_km.desc';
        else if (category === 'fastest_10km') query += '&best_10km_time_s=not.is.null&order=best_10km_time_s.asc';
        else query += '&total_km=gt.0&order=total_km.desc';

        const res = await fetch(`${this.cloudCfg.url}/rest/v1/players?${query}`, {
          headers: this._headers(),
        });
        if (res.ok) rows = await res.json();
      } catch {
        rows = [];
      }
    }

    if (rows.length === 0) {
      try {
        rows = JSON.parse(localStorage.getItem(LOCAL_LEADERBOARD_KEY) || '[]');
      } catch {
        rows = [];
      }
      if (category === 'endless_oneway') {
        rows = rows.filter((r) => r.best_endless_oneway_km > 0).sort((a, b) => b.best_endless_oneway_km - a.best_endless_oneway_km);
      } else if (category === 'endless_twoway') {
        rows = rows.filter((r) => r.best_endless_twoway_km > 0).sort((a, b) => b.best_endless_twoway_km - a.best_endless_twoway_km);
      } else if (category === 'fastest_10km') {
        rows = rows.filter((r) => r.best_10km_time_s !== null && r.best_10km_time_s > 0).sort((a, b) => a.best_10km_time_s - b.best_10km_time_s);
      } else {
        rows = rows.filter((r) => r.total_km > 0).sort((a, b) => b.total_km - a.total_km);
      }
    }

    return rows.slice(0, 20);
  }

  // ==================== 1v1 對戰房間 ====================

  async createRoom({ roomCode, distanceKm, twoWay, trafficDensity, hearts, mapType = 'city' }) {
    if (!this.isCloudEnabled()) throw new Error('雲端尚未連線');
    const code = roomCode.trim().toUpperCase();
    if (!code) throw new Error('請輸入房間密碼');
    const p = this.getActiveProfile();
    const payload = {
      room_code: code,
      host_id: p.accountId,
      host_name: p.nickname,
      guest_id: null,
      guest_name: null,
      distance_km: distanceKm,
      two_way: twoWay,
      traffic_density: trafficDensity,
      hearts,
      map_type: mapType,
      status: 'waiting',
      host_dist_m: 0,
      guest_dist_m: 0,
      host_hearts: hearts,
      guest_hearts: hearts,
      host_ready: false,
      guest_ready: false,
      host_x: GAME_CONFIG.PLAYER_START_X,
      guest_x: -GAME_CONFIG.PLAYER_START_X,
      host_dead: false,
      guest_dead: false,
      seed: Math.floor(Math.random() * 900000) + 100000,
      host_speed: 360,
      guest_speed: 360,
      winner_id: null,
      updated_at: new Date().toISOString(),
    };
    const res = await fetch(`${this.cloudCfg.url}/rest/v1/rooms`, {
      method: 'POST',
      headers: this._headers({ Prefer: 'resolution=merge-duplicates,return=representation' }),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('建立房間失敗');
    const rows = await res.json();
    return rows[0] || payload;
  }

  async joinRoom(roomCode) {
    if (!this.isCloudEnabled()) throw new Error('雲端尚未連線');
    const code = roomCode.trim().toUpperCase();
    if (!code) throw new Error('請輸入房間密碼');
    const room = await this.fetchRoom(code);
    if (!room) throw new Error('找不到此房間密碼');
    if (room.status !== 'waiting') throw new Error('此房間已經開始或已結束');

    const p = this.getActiveProfile();
    const res = await fetch(`${this.cloudCfg.url}/rest/v1/rooms?room_code=eq.${encodeURIComponent(code)}`, {
      method: 'PATCH',
      headers: this._headers({ Prefer: 'return=representation' }),
      body: JSON.stringify({
        guest_id: p.accountId,
        guest_name: p.nickname,
        guest_ready: false,
        updated_at: new Date().toISOString(),
      }),
    });
    if (!res.ok) throw new Error('加入房間失敗');
    const rows = await res.json();
    return rows[0];
  }

  async fetchRoom(roomCode) {
    if (!this.isCloudEnabled()) return null;
    const res = await fetch(
      `${this.cloudCfg.url}/rest/v1/rooms?room_code=eq.${encodeURIComponent(roomCode)}&select=*`,
      { headers: this._headers() }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    return rows[0] || null;
  }

  async setRoomReady(roomCode, isHost, ready, startRacing = false) {
    if (!this.isCloudEnabled()) return;
    const body = isHost
      ? { host_ready: ready, updated_at: new Date().toISOString() }
      : { guest_ready: ready, updated_at: new Date().toISOString() };
    if (startRacing) body.status = 'racing';
    await fetch(`${this.cloudCfg.url}/rest/v1/rooms?room_code=eq.${encodeURIComponent(roomCode)}`, {
      method: 'PATCH',
      headers: this._headers(),
      body: JSON.stringify(body),
    }).catch(() => {});
  }

  async updateRoomSettings(roomCode, { distanceKm, twoWay, hearts, mapType }) {
    if (!this.isCloudEnabled()) return;
    const body = {
      distance_km: distanceKm,
      two_way: twoWay,
      hearts,
      host_hearts: hearts,
      guest_hearts: hearts,
      updated_at: new Date().toISOString(),
    };
    if (mapType) body.map_type = mapType;
    await fetch(`${this.cloudCfg.url}/rest/v1/rooms?room_code=eq.${encodeURIComponent(roomCode)}`, {
      method: 'PATCH',
      headers: this._headers(),
      body: JSON.stringify(body),
    }).catch(() => {});
  }

  async resetRoomForRematch(roomCode, isHost, hearts) {
    if (!this.isCloudEnabled()) return;
    const body = isHost
      ? {
          host_ready: false,
          host_dist_m: 0,
          host_x: GAME_CONFIG.PLAYER_START_X,
          host_hearts: hearts,
          host_dead: false,
          host_speed: 360,
          status: 'waiting',
          winner_id: null,
          seed: Math.floor(Math.random() * 900000) + 100000,
          updated_at: new Date().toISOString(),
        }
      : {
          guest_ready: false,
          guest_dist_m: 0,
          guest_x: -GAME_CONFIG.PLAYER_START_X,
          guest_hearts: hearts,
          guest_dead: false,
          guest_speed: 360,
          status: 'waiting',
          winner_id: null,
          updated_at: new Date().toISOString(),
        };
    await fetch(`${this.cloudCfg.url}/rest/v1/rooms?room_code=eq.${encodeURIComponent(roomCode)}`, {
      method: 'PATCH',
      headers: this._headers(),
      body: JSON.stringify(body),
    }).catch(() => {});
  }

  async updateRoomProgress(roomCode, isHost, { distM, x, speed = 360, hearts, dead = false, camData = null, winnerId = null, status = null }) {
    if (!this.isCloudEnabled()) return;
    const body = isHost
      ? { host_dist_m: distM, host_x: x, host_speed: speed, host_hearts: hearts, host_dead: dead, updated_at: new Date().toISOString() }
      : { guest_dist_m: distM, guest_x: x, guest_speed: speed, guest_hearts: hearts, guest_dead: dead, updated_at: new Date().toISOString() };
    if (camData) {
      if (isHost) body.host_cam = camData;
      else body.guest_cam = camData;
    }
    if (winnerId) {
      body.winner_id = winnerId;
      body.status = 'finished';
    } else if (status) {
      body.status = status;
    }
    await fetch(`${this.cloudCfg.url}/rest/v1/rooms?room_code=eq.${encodeURIComponent(roomCode)}`, {
      method: 'PATCH',
      headers: this._headers(),
      body: JSON.stringify(body),
    }).catch(() => {});
  }
}
