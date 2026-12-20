/**
 * 30 套車內內裝主題（透過路上吃發光星星兌換解鎖）
 */
export const COCKPIT_THEMES = [
  { id: 'classic_neon', name: '經典霓虹跑車', starCost: 0, desc: '黑灰碳纖維、冷藍氣氛燈、運動平底方向盤', hoodColor: '#1b1838', dashColor: '#0d0c1d', pillarColor: '#090814', wheelColor: '#242240', gripColor: '#ff3cac', hubColor: '#35e8ff', ambientColor: '#35e8ff', wheelStyle: 'flat' },
  { id: 'arcade_1986', name: '復古街機 1986', starCost: 10, desc: '紅黑雙色皮革、橘紅數位儀表、經典三幅盤', hoodColor: '#38121a', dashColor: '#1c0a0f', pillarColor: '#120609', wheelColor: '#2d1a1f', gripColor: '#ff5e3a', hubColor: '#ff9f1c', ambientColor: '#ff5e3a', wheelStyle: 'classic' },
  { id: 'sakura_night', name: '櫻花夜行', starCost: 15, desc: '暗紫中控、粉櫻氣氛燈、白色賽車方向盤', hoodColor: '#2d1a38', dashColor: '#1b0f24', pillarColor: '#120919', wheelColor: '#f5e6f7', gripColor: '#ff70a6', hubColor: '#ff9ebb', ambientColor: '#ff70a6', wheelStyle: 'flat' },
  { id: 'emerald_velocity', name: '翡翠極速', starCost: 22, desc: '消光黑配螢光綠縫線、雷射綠 HUD 儀表', hoodColor: '#0d261a', dashColor: '#07140e', pillarColor: '#040c08', wheelColor: '#14261c', gripColor: '#39ff14', hubColor: '#00ff88', ambientColor: '#39ff14', wheelStyle: 'hex' },
  { id: 'golden_sunset', name: '黃金夕陽', starCost: 30, desc: '暖金拉絲面板、琥珀金氣氛燈、木紋復古方向盤', hoodColor: '#422c12', dashColor: '#241709', pillarColor: '#170e05', wheelColor: '#7a4b1e', gripColor: '#ffd166', hubColor: '#ffb703', ambientColor: '#ffd166', wheelStyle: 'classic' },
  { id: 'glacier_whale', name: '冰川白鯨', starCost: 40, desc: '純白極簡內裝、冰藍光條、科技感半幅方向盤', hoodColor: '#cfd8e3', dashColor: '#9fb1c7', pillarColor: '#6d8299', wheelColor: '#eef4fa', gripColor: '#00d9ff', hubColor: '#38bdf8', ambientColor: '#7dd3fc', wheelStyle: 'yoke' },
  { id: 'inferno_gt', name: '烈焰超跑', starCost: 50, desc: '賽道紅皮革、黃色轉速視覺、碳纖維撥片', hoodColor: '#7a0e19', dashColor: '#2e080c', pillarColor: '#1a0406', wheelColor: '#1f1f24', gripColor: '#ff1e38', hubColor: '#ffe600', ambientColor: '#ff2e2e', wheelStyle: 'f1' },
  { id: 'cyberpunk_2099', name: '賽博龐克 2099', starCost: 60, desc: '紫青撞色霓虹、全息電光儀表', hoodColor: '#1a0f3b', dashColor: '#0f0826', pillarColor: '#080417', wheelColor: '#261447', gripColor: '#00f5d4', hubColor: '#f72585', ambientColor: '#f72585', wheelStyle: 'yoke' },
  { id: 'tactical_armor', name: '軍用裝甲', starCost: 70, desc: '橄欖綠裝甲板、戰術雷達風單色儀表', hoodColor: '#2b3322', dashColor: '#1b2116', pillarColor: '#11140d', wheelColor: '#2e3626', gripColor: '#8ac926', hubColor: '#a7c957', ambientColor: '#8ac926', wheelStyle: 'hex' },
  { id: 'midnight_patrol', name: '午夜警備', starCost: 85, desc: '深藍警用內裝、紅藍雙色微光氣氛燈', hoodColor: '#0d1b38', dashColor: '#070f21', pillarColor: '#040814', wheelColor: '#14213d', gripColor: '#ff2a55', hubColor: '#2979ff', ambientColor: '#2979ff', wheelStyle: 'flat' },
  { id: 'venom_amethyst', name: '毒液紫晶', starCost: 100, desc: '亮紫金屬烤漆、電光紫氣氛燈、六角方向盤', hoodColor: '#3c096c', dashColor: '#240046', pillarColor: '#10002b', wheelColor: '#3c096c', gripColor: '#e0aaff', hubColor: '#c77dff', ambientColor: '#c77dff', wheelStyle: 'hex' },
  { id: 'solar_flare', name: '太陽風暴', starCost: 115, desc: '橘黃漸層塗裝、高溫熔岩光效、競技麂皮盤', hoodColor: '#662400', dashColor: '#361200', pillarColor: '#1f0a00', wheelColor: '#3d1c0a', gripColor: '#ff8800', hubColor: '#ffdd00', ambientColor: '#ff7b00', wheelStyle: 'flat' },
  { id: 'silver_arrow', name: '幽靈銀箭', starCost: 130, desc: '銀灰金屬拉絲、純白冷光儀表、F1 競技盤', hoodColor: '#6e7682', dashColor: '#393f47', pillarColor: '#202429', wheelColor: '#8d96a3', gripColor: '#ffffff', hubColor: '#38bdf8', ambientColor: '#e2e8f0', wheelStyle: 'f1' },
  { id: 'abyss_sub', name: '深海潛艇', starCost: 145, desc: '深海藍面板、青色聲納波紋、圓弧舵盤', hoodColor: '#022b3a', dashColor: '#011924', pillarColor: '#010f17', wheelColor: '#05445e', gripColor: '#189ab4', hubColor: '#75e6da', ambientColor: '#00e5ff', wheelStyle: 'helm' },
  { id: 'candy_pop', name: '糖果波普', starCost: 160, desc: '粉藍＋粉紅高飽和撞色、活力街機配色', hoodColor: '#ff4d8d', dashColor: '#3b1c54', pillarColor: '#220e33', wheelColor: '#38bdf8', gripColor: '#fde047', hubColor: '#ff70a6', ambientColor: '#ff85c0', wheelStyle: 'classic' },
  { id: 'shadow_assassin', name: '暗影刺客', starCost: 180, desc: '全黑消光隱形塗裝、微弱暗紅背光', hoodColor: '#0a0a0c', dashColor: '#050507', pillarColor: '#020203', wheelColor: '#121216', gripColor: '#991b1b', hubColor: '#dc2626', ambientColor: '#b91c1c', wheelStyle: 'yoke' },
  { id: 'royal_prestige', name: '皇家尊爵', starCost: 200, desc: '酒紅絲絨＋香檳金邊框、古典奢華風', hoodColor: '#4a0e1f', dashColor: '#290711', pillarColor: '#17040a', wheelColor: '#5c162b', gripColor: '#f5cb5c', hubColor: '#ffd166', ambientColor: '#f5cb5c', wheelStyle: 'classic' },
  { id: 'esports_rgb', name: '電競 RGB', starCost: 220, desc: '動態彩虹流動燈條、高對比電競戰隊風', hoodColor: '#181826', dashColor: '#0e0e17', pillarColor: '#07070d', wheelColor: '#222233', gripColor: '#ff00ff', hubColor: '#00ffff', ambientColor: '#00ffcc', wheelStyle: 'f1', isRgb: true },
  { id: 'space_shuttle', name: '太空梭艙', starCost: 240, desc: '航太白灰、雙握把操縱桿、星艦座艙', hoodColor: '#b8c4d4', dashColor: '#475569', pillarColor: '#1e293b', wheelColor: '#cbd5e1', gripColor: '#f97316', hubColor: '#38bdf8', ambientColor: '#38bdf8', wheelStyle: 'yoke' },
  { id: 'legendary_gold', name: '傳奇黃金版', starCost: 260, desc: '全車鍍金中控與方向盤、七彩極光氣氛燈', hoodColor: '#9c7114', dashColor: '#573d08', pillarColor: '#2e1f03', wheelColor: '#eab308', gripColor: '#fef08a', hubColor: '#ffffff', ambientColor: '#fde047', wheelStyle: 'f1', isRgb: true },

  // 新增 10 套高門檻華麗內裝
  { id: 'crimson_dragon', name: '赤龍戰神', starCost: 285, desc: '龍鱗暗紅塗裝、金色龍爪握把、烈焰氣氛燈', hoodColor: '#5c0a0a', dashColor: '#2b0404', pillarColor: '#140202', wheelColor: '#991b1b', gripColor: '#fbbf24', hubColor: '#f59e0b', ambientColor: '#ef4444', wheelStyle: 'f1' },
  { id: 'aurora_borealis', name: '極光幻境', starCost: 310, desc: '北極光藍綠漸層、動態變色極光燈條', hoodColor: '#064e3b', dashColor: '#022c22', pillarColor: '#011c16', wheelColor: '#0f766e', gripColor: '#5eead4', hubColor: '#a7f3d0', ambientColor: '#2dd4bf', wheelStyle: 'yoke', isRgb: true },
  { id: 'plasma_violet', name: '等離子風暴', starCost: 335, desc: '高壓電漿紫光、動態霓虹閃爍座艙', hoodColor: '#4c1d95', dashColor: '#2e1065', pillarColor: '#170536', wheelColor: '#6d28d9', gripColor: '#f472b6', hubColor: '#38bdf8', ambientColor: '#c084fc', wheelStyle: 'hex', isRgb: true },
  { id: 'mecha_eva', name: '初號機甲', starCost: 360, desc: '紫綠經典機甲配色、生物裝甲駕駛艙', hoodColor: '#3b0764', dashColor: '#1e1b4b', pillarColor: '#0f172a', wheelColor: '#4c1d95', gripColor: '#84cc16', hubColor: '#f97316', ambientColor: '#a3e635', wheelStyle: 'yoke' },
  { id: 'diamond_ice', name: '鑽石星塵', starCost: 385, desc: '純淨水晶白藍、閃耀鑽石極光燈效', hoodColor: '#e0f2fe', dashColor: '#bae6fd', pillarColor: '#7dd3fc', wheelColor: '#ffffff', gripColor: '#0284c7', hubColor: '#38bdf8', ambientColor: '#e0f2fe', wheelStyle: 'f1', isRgb: true },
  { id: 'hellfire_demon', name: '地獄炎魔', starCost: 410, desc: '黑曜石熔岩紋理、動態火紅呼吸燈', hoodColor: '#1c1917', dashColor: '#0c0a09', pillarColor: '#000000', wheelColor: '#292524', gripColor: '#ff4500', hubColor: '#ff0000', ambientColor: '#ff3300', wheelStyle: 'hex', isRgb: true },
  { id: 'cyber_samurai', name: '賽博武士', starCost: 435, desc: '黑金武士甲冑、霓虹粉紅太刀握把', hoodColor: '#18181b', dashColor: '#09090b', pillarColor: '#000000', wheelColor: '#ca8a04', gripColor: '#ec4899', hubColor: '#facc15', ambientColor: '#f43f5e', wheelStyle: 'flat' },
  { id: 'galaxy_nebula', name: '銀河星雲', starCost: 460, desc: '深空星雲紫藍、流動星塵彩虹燈條', hoodColor: '#1e1b4b', dashColor: '#0f172a', pillarColor: '#020617', wheelColor: '#312e81', gripColor: '#38bdf8', hubColor: '#e879f9', ambientColor: '#818cf8', wheelStyle: 'yoke', isRgb: true },
  { id: 'quantum_hyper', name: '量子超空間', starCost: 480, desc: '全息透明質感、量子躍遷七彩光束', hoodColor: '#083344', dashColor: '#042f2e', pillarColor: '#020617', wheelColor: '#06b6d4', gripColor: '#fef08a', hubColor: '#ffffff', ambientColor: '#22d3ee', wheelStyle: 'f1', isRgb: true },
  { id: 'mythic_celestial', name: '神話天尊 (終極)', starCost: 500, desc: '白金聖殿塗裝、七彩神聖極光環繞座艙', hoodColor: '#fef3c7', dashColor: '#d97706', pillarColor: '#78350f', wheelColor: '#fde047', gripColor: '#ffffff', hubColor: '#38bdf8', ambientColor: '#ffffff', wheelStyle: 'f1', isRgb: true },
];

export function getThemeById(id) {
  return COCKPIT_THEMES.find((t) => t.id === id) || COCKPIT_THEMES[0];
}
