/**
 * 50 關卡模式設定
 * policeMode: 'none' | 'stealth' (不能響警笛) | 'chase' (警匪追逐)
 */
export const LEVELS = [
  { id: 1, name: '晨曦試駕', targetKm: 5, twoWay: false, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: false, trafficDensity: 0.65, skyMode: 'sunrise', map: 'city', policeMode: 'none', ambulance: false, desc: '完成 5 km 駕駛，熟悉方向盤與張嘴加速' },
  { id: 2, name: '日光巡航', targetKm: 6, twoWay: false, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: false, trafficDensity: 0.72, skyMode: 'day', map: 'beach', policeMode: 'none', ambulance: false, desc: '完成 6 km 晴朗大道駕駛' },
  { id: 3, name: '無傷夕陽道', targetKm: 5, twoWay: false, hearts: 1, noCrash: true, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 0.72, skyMode: 'sunset', map: 'desert', policeMode: 'none', ambulance: true, desc: '完成 5 km 且全程無碰撞' },
  { id: 4, name: '悄悄溜過警車', targetKm: 6, twoWay: false, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: false, trafficDensity: 0.75, skyMode: 'night', map: 'snow', policeMode: 'stealth', ambulance: false, desc: '潛行關！經過警車時需煞車低於 300 km/h，響警笛即失敗' },
  { id: 5, name: '逆向初體驗', targetKm: 6, twoWay: true, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: false, trafficDensity: 0.7, skyMode: 'day', map: 'city', policeMode: 'none', ambulance: false, desc: '雙向道路！左側 2 線為對向來車，完成 6 km' },

  { id: 6, name: '極速晨光', targetKm: 8, twoWay: false, hearts: 3, noCrash: false, timeLimitS: 110, minAvgKmh: null, noHeal: false, trafficDensity: 0.82, skyMode: 'sunrise', map: 'beach', policeMode: 'none', ambulance: true, desc: '限時 1 分 50 秒內完成 8 km' },
  { id: 7, name: '警匪初追逐', targetKm: 8, twoWay: false, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: false, trafficDensity: 0.8, skyMode: 'night', map: 'desert', policeMode: 'chase', ambulance: true, desc: '逃脫關！路上會有警車追緝，不被逮捕並抵達 8 km 終點' },
  { id: 8, name: '雙向午后', targetKm: 8, twoWay: true, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: false, trafficDensity: 0.78, skyMode: 'day', map: 'snow', policeMode: 'none', ambulance: false, desc: '雙向車道完成 8 km，注意左方逆向車頭燈' },
  { id: 9, name: '玻璃心挑戰', targetKm: 8, twoWay: false, hearts: 1, noCrash: true, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 0.82, skyMode: 'cycle', map: 'city', policeMode: 'none', ambulance: false, desc: '僅 1 條命且無回血道具，完成 8 km' },
  { id: 10, name: '雙向十里衝刺', targetKm: 10, twoWay: true, hearts: 3, noCrash: false, timeLimitS: 150, minAvgKmh: null, noHeal: false, trafficDensity: 0.85, skyMode: 'night', map: 'beach', policeMode: 'none', ambulance: true, desc: '雙向道路！2 分 30 秒內衝刺 10 km' },

  { id: 11, name: '午夜靜音潛行', targetKm: 8, twoWay: false, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: false, trafficDensity: 0.85, skyMode: 'night', map: 'desert', policeMode: 'stealth', ambulance: false, desc: '潛行關！8 km 賽程中經過警車絕不能響警笛' },
  { id: 12, name: '高均速試煉', targetKm: 10, twoWay: false, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: 365, noHeal: false, trafficDensity: 0.88, skyMode: 'sunset', map: 'snow', policeMode: 'none', ambulance: true, desc: '完成 10 km 且平均時速需達 365 km/h 以上' },
  { id: 13, name: '逆行無傷', targetKm: 8, twoWay: true, hearts: 1, noCrash: true, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 0.85, skyMode: 'sunrise', map: 'city', policeMode: 'none', ambulance: false, desc: '雙向道路完成 8 km 且零碰撞' },
  { id: 14, name: '雙向警車追緝', targetKm: 10, twoWay: true, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: false, trafficDensity: 0.88, skyMode: 'sunset', map: 'beach', policeMode: 'chase', ambulance: true, desc: '雙向道路＋警車追緝！衝破 420 km/h 甩開警察完成 10 km' },
  { id: 15, name: '車陣穿梭者', targetKm: 12, twoWay: false, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: false, trafficDensity: 1.05, skyMode: 'day', map: 'desert', policeMode: 'none', ambulance: false, desc: '高密度單向車陣中完成 12 km' },

  { id: 16, name: '黃昏狂飆', targetKm: 12, twoWay: false, hearts: 3, noCrash: false, timeLimitS: 130, minAvgKmh: null, noHeal: false, trafficDensity: 1.0, skyMode: 'sunset', map: 'snow', policeMode: 'none', ambulance: true, desc: '限時 2 分 10 秒內完成 12 km' },
  { id: 17, name: '逆向潛行行動', targetKm: 8, twoWay: true, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: false, trafficDensity: 0.88, skyMode: 'day', map: 'city', policeMode: 'stealth', ambulance: false, desc: '雙向道路潛行！閃避對向來車同時低速通過警車' },
  { id: 18, name: '雙向耐力賽', targetKm: 12, twoWay: true, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: false, trafficDensity: 0.95, skyMode: 'cycle', map: 'beach', policeMode: 'none', ambulance: false, desc: '體驗日夜交替的雙向 12 km 長途駕駛' },
  { id: 19, name: '不准減速', targetKm: 10, twoWay: false, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: 400, noHeal: false, trafficDensity: 1.0, skyMode: 'night', map: 'desert', policeMode: 'none', ambulance: true, desc: '完成 10 km，全程平均時速需達 400 km/h' },
  { id: 20, name: '極速逃亡 12km', targetKm: 12, twoWay: false, hearts: 3, noCrash: false, timeLimitS: 135, minAvgKmh: null, noHeal: false, trafficDensity: 1.05, skyMode: 'night', map: 'snow', policeMode: 'chase', ambulance: true, desc: '警車追緝＋限時 2 分 15 秒衝過 12 km 終點' },

  { id: 21, name: '雙重危機', targetKm: 12, twoWay: true, hearts: 2, noCrash: false, timeLimitS: 150, minAvgKmh: null, noHeal: false, trafficDensity: 1.05, skyMode: 'sunset', map: 'city', policeMode: 'none', ambulance: false, desc: '只有 2 條命！雙向道路 2 分 30 秒內跑完 12 km' },
  { id: 22, name: '零失誤十二里', targetKm: 12, twoWay: false, hearts: 1, noCrash: true, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 1.1, skyMode: 'night', map: 'beach', policeMode: 'none', ambulance: true, desc: '12 km 無碰撞高密度夜間挑戰' },
  { id: 23, name: '無聲暗夜', targetKm: 10, twoWay: false, hearts: 2, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 1.0, skyMode: 'night', map: 'desert', policeMode: 'stealth', ambulance: false, desc: '2 條命無回血，潛行通過所有警車完成 10 km' },
  { id: 24, name: '雙向音速', targetKm: 10, twoWay: true, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: 390, noHeal: false, trafficDensity: 1.05, skyMode: 'day', map: 'snow', policeMode: 'none', ambulance: false, desc: '雙向道路 10 km，平均時速需達 390 km/h' },
  { id: 25, name: '長途奔襲', targetKm: 15, twoWay: false, hearts: 3, noCrash: false, timeLimitS: 165, minAvgKmh: null, noHeal: false, trafficDensity: 1.1, skyMode: 'cycle', map: 'city', policeMode: 'none', ambulance: true, desc: '限時 2 分 45 秒內完成 15 km' },

  { id: 26, name: '霓虹雙向魔王', targetKm: 15, twoWay: true, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 1.12, skyMode: 'night', map: 'beach', policeMode: 'chase', ambulance: true, desc: '雙向 15 km＋警車追緝，全程無回血愛心' },
  { id: 27, name: '極限閃避大師', targetKm: 14, twoWay: false, hearts: 1, noCrash: true, timeLimitS: 160, minAvgKmh: null, noHeal: true, trafficDensity: 1.15, skyMode: 'sunset', map: 'desert', policeMode: 'none', ambulance: false, desc: '無碰撞且限時 2 分 40 秒內完成 14 km' },
  { id: 28, name: '逆行暴風', targetKm: 14, twoWay: true, hearts: 2, noCrash: false, timeLimitS: 165, minAvgKmh: null, noHeal: false, trafficDensity: 1.15, skyMode: 'sunrise', map: 'snow', policeMode: 'none', ambulance: true, desc: '雙向車道 2 條命，2 分 45 秒內跑完 14 km' },
  { id: 29, name: '全速前進', targetKm: 15, twoWay: false, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: 420, noHeal: false, trafficDensity: 1.18, skyMode: 'day', map: 'city', policeMode: 'none', ambulance: false, desc: '15 km 賽程平均時速需達 420 km/h 以上' },
  { id: 30, name: '雙向潛行十五里', targetKm: 15, twoWay: true, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: false, trafficDensity: 1.1, skyMode: 'night', map: 'beach', policeMode: 'stealth', ambulance: true, desc: '雙向 15 km 潛行挑戰，經過警車絕不響警笛' },

  // 第 31 ~ 50 關
  { id: 31, name: '夜幕雙向無傷', targetKm: 12, twoWay: true, hearts: 1, noCrash: true, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 1.12, skyMode: 'night', map: 'desert', policeMode: 'none', ambulance: false, desc: '雙向道路 12 km 無碰撞極限挑戰' },
  { id: 32, name: '警網突圍', targetKm: 15, twoWay: false, hearts: 2, noCrash: false, timeLimitS: 150, minAvgKmh: null, noHeal: false, trafficDensity: 1.2, skyMode: 'sunset', map: 'snow', policeMode: 'chase', ambulance: true, desc: '2 條命、2 分 30 秒內突破警車封鎖完成 15 km' },
  { id: 33, name: '二十公里前哨', targetKm: 18, twoWay: false, hearts: 2, noCrash: false, timeLimitS: 195, minAvgKmh: null, noHeal: true, trafficDensity: 1.2, skyMode: 'cycle', map: 'city', policeMode: 'none', ambulance: false, desc: '2 條命、無回血，3 分 15 秒內跑完 18 km' },
  { id: 34, name: '雙向十五里無傷', targetKm: 15, twoWay: true, hearts: 1, noCrash: true, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 1.15, skyMode: 'cycle', map: 'beach', policeMode: 'none', ambulance: false, desc: '雙向道路 15 km 全程零碰撞' },
  { id: 35, name: '極速潛行者', targetKm: 12, twoWay: false, hearts: 1, noCrash: true, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 1.15, skyMode: 'sunrise', map: 'desert', policeMode: 'stealth', ambulance: true, desc: '12 km 無碰撞＋不能響警笛，雙重神經考驗' },

  { id: 36, name: '超音速十八里', targetKm: 18, twoWay: false, hearts: 3, noCrash: false, timeLimitS: 160, minAvgKmh: 420, noHeal: false, trafficDensity: 1.25, skyMode: 'night', map: 'snow', policeMode: 'none', ambulance: false, desc: '2 分 40 秒內完成 18 km 且均速 ≥ 420 km/h' },
  { id: 37, name: '雙向大逃亡', targetKm: 18, twoWay: true, hearts: 3, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 1.2, skyMode: 'night', map: 'city', policeMode: 'chase', ambulance: true, desc: '雙向 18 km＋警車追緝，無回血愛心' },
  { id: 38, name: '單命雙向修羅', targetKm: 15, twoWay: true, hearts: 1, noCrash: true, timeLimitS: 180, minAvgKmh: null, noHeal: true, trafficDensity: 1.2, skyMode: 'sunset', map: 'beach', policeMode: 'none', ambulance: false, desc: '雙向 15 km、零碰撞、限時 3 分鐘' },
  { id: 39, name: '二十里耐力極限', targetKm: 20, twoWay: false, hearts: 2, noCrash: false, timeLimitS: 185, minAvgKmh: null, noHeal: true, trafficDensity: 1.25, skyMode: 'cycle', map: 'desert', policeMode: 'none', ambulance: false, desc: '2 條命無回血，3 分 05 秒內完成 20 km' },
  { id: 40, name: '午夜大追捕', targetKm: 20, twoWay: true, hearts: 3, noCrash: false, timeLimitS: 200, minAvgKmh: null, noHeal: true, trafficDensity: 1.25, skyMode: 'night', map: 'snow', policeMode: 'chase', ambulance: true, desc: '雙向 20 km＋警車追緝，限時 3 分 20 秒' },

  { id: 41, name: '靜默二十里', targetKm: 20, twoWay: false, hearts: 2, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 1.25, skyMode: 'sunrise', map: 'city', policeMode: 'stealth', ambulance: false, desc: '20 km 長途潛行，經過警車絕不能響警笛' },
  { id: 42, name: '極速雙向二十里', targetKm: 20, twoWay: true, hearts: 3, noCrash: false, timeLimitS: 190, minAvgKmh: 400, noHeal: false, trafficDensity: 1.28, skyMode: 'day', map: 'beach', policeMode: 'none', ambulance: true, desc: '雙向 20 km、限時 3 分 10 秒、均速 ≥ 400' },
  { id: 43, name: '無傷二十里', targetKm: 20, twoWay: false, hearts: 1, noCrash: true, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 1.28, skyMode: 'sunset', map: 'desert', policeMode: 'none', ambulance: false, desc: '單向 20 km 全程零碰撞極限專注' },
  { id: 44, name: '雙向警匪生死戰', targetKm: 20, twoWay: true, hearts: 2, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 1.3, skyMode: 'night', map: 'snow', policeMode: 'chase', ambulance: true, desc: '2 條命雙向 20 km＋高密度警車追緝' },
  { id: 45, name: '超長途二十二里', targetKm: 22, twoWay: false, hearts: 3, noCrash: false, timeLimitS: 200, minAvgKmh: 410, noHeal: true, trafficDensity: 1.32, skyMode: 'cycle', map: 'city', policeMode: 'none', ambulance: false, desc: '22 km、限時 3 分 20 秒、均速 ≥ 410、無回血' },

  { id: 46, name: '雙向二十二里潛行', targetKm: 22, twoWay: true, hearts: 2, noCrash: false, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 1.28, skyMode: 'night', map: 'beach', policeMode: 'stealth', ambulance: true, desc: '雙向 22 km 潛行，2 條命無回血且不響警笛' },
  { id: 47, name: '閃電二十五里', targetKm: 25, twoWay: false, hearts: 3, noCrash: false, timeLimitS: 220, minAvgKmh: 420, noHeal: true, trafficDensity: 1.35, skyMode: 'day', map: 'desert', policeMode: 'none', ambulance: false, desc: '25 km 超長距離，限時 3 分 40 秒、均速 ≥ 420' },
  { id: 48, name: '雙向無傷二十里', targetKm: 20, twoWay: true, hearts: 1, noCrash: true, timeLimitS: null, minAvgKmh: null, noHeal: true, trafficDensity: 1.3, skyMode: 'cycle', map: 'snow', policeMode: 'none', ambulance: true, desc: '雙向 20 km 全程零碰撞，魔王級反應考驗' },
  { id: 49, name: '終極大逃亡 25km', targetKm: 25, twoWay: true, hearts: 2, noCrash: false, timeLimitS: 240, minAvgKmh: null, noHeal: true, trafficDensity: 1.38, skyMode: 'night', map: 'city', policeMode: 'chase', ambulance: true, desc: '雙向 25 km＋警車追緝，2 條命限時 4 分鐘' },
  { id: 50, name: '最終神話：霓虹車神', targetKm: 25, twoWay: true, hearts: 3, noCrash: false, timeLimitS: 230, minAvgKmh: 410, noHeal: true, trafficDensity: 1.42, skyMode: 'cycle', map: 'beach', policeMode: 'chase', ambulance: true, desc: '雙向 25 km＋警車追緝＋均速 ≥ 410＋限時 3 分 50 秒' },
];

export const MAP_LABELS = { city: '🏙️ 霓虹都市', desert: '🏜️ 黃金沙漠', snow: '❄️ 極地雪原', beach: '🌴 海濱椰林' };
