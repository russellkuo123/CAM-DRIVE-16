export const GAME_CONFIG = {
  TARGET_DISTANCE_M: 20000, // 預設參考距離

  // 速度設定 (km/h)
  CRUISE_SPEED_KMH: 360, // 100 m/s
  BOOST_SPEED_KMH: 520,  // 144.44 m/s
  BRAKE_SPEED_KMH: 150,  // 41.67 m/s
  CRASH_SPEED_KMH: 160,

  // 警察追緝設定
  POLICE_TRIGGER_SPEED_KMH: 300, // 經過警車超過此時速即觸發追緝
  POLICE_CHASE_SPEED_KMH: 420,   // 低於 420 km/h 開始 5 秒逮捕倒數
  POLICE_BUST_DURATION_S: 5.0,   // 低於 420 持續 5 秒即逮捕
  POLICE_SURVIVE_S: 25,          // 撐住 25 秒即甩掉警察

  // 星星道具生成間隔
  STAR_SPAWN_MIN_S: 6,
  STAR_SPAWN_MAX_S: 11,

  // 無敵鑽石道具（無限模式 & 1v1 模式）
  DIAMOND_SPAWN_MIN_S: 35,
  DIAMOND_SPAWN_MAX_S: 55,
  DIAMOND_DURATION_S: 15,

  // 生命與無敵時間
  MAX_HEARTS: 3,
  ENDLESS_HEARTS: 3,
  INVINCIBLE_DURATION_S: 2.0,
  HEART_SPAWN_MIN_S: 20,
  HEART_SPAWN_MAX_S: 25,

  // 道路幾何
  NUM_LANES: 4,
  LANE_WIDTH: 3.6,
  ROAD_HALF_WIDTH: (4 * 3.6) / 2,
  PLAYER_START_X: (2 - (4 - 1) / 2) * 3.6, // 中間偏右車道 (第 3 道, +1.8m)

  // 體感 CV 參數
  STEER_DEADZONE_DEG: 4,
  STEER_MAX_DEG: 22,
  STEER_SMOOTHING: 0.75,
  MAR_THRESHOLD: 0.42,

  // 低解析度像素渲染寬高
  PIXEL_WIDTH: 384,
  PIXEL_HEIGHT: 216,

  // 雲端同步設定 (已內建)
  SUPABASE_URL: 'https://vutmcbczyiurkgvdwtom.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_H8IQfwDqhgrQ-QXxyLf1yQ_KXwpgORL',
};

export function kmhToMs(kmh) {
  return kmh / 3.6;
}

export function laneToX(laneIndex) {
  return (laneIndex - (GAME_CONFIG.NUM_LANES - 1) / 2) * GAME_CONFIG.LANE_WIDTH;
}
