import { FilesetResolver, HandLandmarker, FaceLandmarker } from '@mediapipe/tasks-vision';
import { GAME_CONFIG } from './config.js';

function dist2D(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

/**
 * 判斷單手是否「鬆開拳頭、露出掌心」（四指指尖明顯遠離手腕）
 */
function isHandOpenPalm(landmarks) {
  const wrist = landmarks[0];
  const pairs = [
    [8, 5],   // 食指尖 vs 食指根
    [12, 9],  // 中指尖 vs 中指根
    [16, 13], // 無名指尖 vs 無名指根
    [20, 17], // 小指尖 vs 小指根
  ];
  let extendedCount = 0;
  for (const [tipIdx, mcpIdx] of pairs) {
    if (dist2D(landmarks[tipIdx], wrist) > dist2D(landmarks[mcpIdx], wrist) * 1.38) {
      extendedCount++;
    }
  }
  return extendedCount >= 3;
}

export class CVController {
  constructor(videoEl, mirrorCanvas) {
    this.video = videoEl;
    this.mirrorCanvas = mirrorCanvas;
    this.mirrorCtx = mirrorCanvas.getContext('2d');
    this.mirrorCtx.imageSmoothingEnabled = false;

    this.handLandmarker = null;
    this.faceLandmarker = null;
    this.ready = false;
    this.running = false;

    // 最新輸出狀態
    this.steerNorm = 0;     // -1 (左) ~ +1 (右)
    this.steerDeg = 0;
    this.isBraking = false;
    this.mouthOpen = false;

    this.handsDetected = 0;
    this.faceDetected = false;

    this._lastVideoTime = -1;
    this._lastProcessMs = 0;
    this._frameCount = 0;
    this._aiCycle = 0;
    this._isMobile = window.innerWidth <= 900 || 'ontouchstart' in window;
  }

  async init(onStatus) {
    if (this.ready) return true;
    try {
      onStatus?.('正在請求攝影機權限...');
      const isMobile = window.innerWidth <= 900 || 'ontouchstart' in window;
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: isMobile ? 320 : 640 },
          height: { ideal: isMobile ? 240 : 360 },
          facingMode: 'user',
        },
        audio: false,
      });
      this.video.srcObject = stream;
      await this.video.play();

      onStatus?.('正在載入 MediaPipe 手部與臉部辨識模型（首次需數秒）...');
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
      );

      this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 2,
      });

      this.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numFaces: 1,
      });

      this.ready = true;
      this.running = true;
      onStatus?.('鏡頭與 AI 模型就緒！請將雙手握拳舉起。');
      return true;
    } catch (err) {
      console.error('CV init failed:', err);
      onStatus?.(`無法啟動鏡頭或模型：${err.message}（可改用鍵盤試玩模式）`);
      return false;
    }
  }

  update(dt) {
    if (!this.ready || !this.running || this.video.readyState < 2) return;

    const now = performance.now();
    this._frameCount++;
    // 節流至 ~50fps (20ms) 進行 CV 推論，保持低延遲
    if (now - this._lastProcessMs < 20) {
      if (!this._isMobile || this._frameCount % 3 === 0) {
        this._drawMirror(null);
      }
      return;
    }
    this._lastProcessMs = now;

    if (this.video.currentTime === this._lastVideoTime) return;
    this._lastVideoTime = this.video.currentTime;

    // 手機版每 3 次 AI 運算跑 2 次手部、1 次臉部，大幅降低轉向延遲
    const cycle = this._aiCycle % 3;
    this._aiCycle++;
    const runHands = !this._isMobile || cycle !== 2;
    const runFace = !this._isMobile || cycle === 2;
    const handResult = runHands ? this.handLandmarker.detectForVideo(this.video, now) : null;
    const faceResult = runFace ? this.faceLandmarker.detectForVideo(this.video, now) : null;

    // 1. 處理雙手：轉向 + 露掌心煞車
    let palmCenters = null;
    if (handResult) {
      const hands = handResult.landmarks || [];
      this.handsDetected = hands.length;

      let anyOpenPalm = false;
      for (const h of hands) {
        if (isHandOpenPalm(h)) anyOpenPalm = true;
      }
      this.isBraking = anyOpenPalm;

      if (hands.length >= 2) {
      // 將 X 軸鏡像（因為後照鏡是鏡像顯示：螢幕左邊 = 1 - x）
      const centers = hands.slice(0, 2).map((h) => ({
        x: 1 - h[9].x,
        y: h[9].y,
      }));
      centers.sort((a, b) => a.x - b.x);
      palmCenters = centers;

      const left = centers[0];
      const right = centers[1];
      const dx = right.x - left.x;
      const dy = right.y - left.y;

      let deg = (Math.atan2(dy, Math.max(0.05, dx)) * 180) / Math.PI;
      if (Math.abs(deg) < GAME_CONFIG.STEER_DEADZONE_DEG) {
        deg = 0;
      } else {
        deg = deg > 0 ? deg - GAME_CONFIG.STEER_DEADZONE_DEG : deg + GAME_CONFIG.STEER_DEADZONE_DEG;
      }

      const maxEffective = GAME_CONFIG.STEER_MAX_DEG - GAME_CONFIG.STEER_DEADZONE_DEG;
      const targetNorm = Math.max(-1, Math.min(1, deg / maxEffective));
      this.steerNorm += (targetNorm - this.steerNorm) * GAME_CONFIG.STEER_SMOOTHING;
      this.steerDeg = Math.round(deg);
    } else {
      // 單手或暫時離開鏡頭時快速平滑回正
      this.steerNorm += (0 - this.steerNorm) * 0.35;
      this.steerDeg = Math.round(this.steerNorm * 22);
    }
    }

    // 2. 處理臉部：張大嘴巴觸發加速
    if (faceResult) {
      const faces = faceResult.faceLandmarks || [];
      this.faceDetected = faces.length > 0;
    if (faces.length > 0) {
      const f = faces[0];
      const mouthHeight = dist2D(f[13], f[14]);
      const mouthWidth = dist2D(f[61], f[291]);
      const mar = mouthWidth > 0.001 ? mouthHeight / mouthWidth : 0;

      this.mouthOpen = mar > GAME_CONFIG.MAR_THRESHOLD;
    } else {
      this.mouthOpen = false;
    }
    }

    this._lastCenters = palmCenters;
    this._drawMirror(this._lastCenters);
  }

  _drawMirror(centers) {
    const w = this.mirrorCanvas.width;
    const h = this.mirrorCanvas.height;
    const ctx = this.mirrorCtx;

    // 鏡像繪製 Webcam 畫面到像素化後照鏡
    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(this.video, 0, 0, w, h);
    ctx.restore();

    // 若偵測到雙手，於後照鏡中畫出方向盤連線
    if (centers && centers.length === 2) {
      const [l, r] = centers;
      ctx.strokeStyle = this.isBraking ? '#ff477e' : '#35e8ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(l.x * w, l.y * h);
      ctx.lineTo(r.x * w, r.y * h);
      ctx.stroke();

      ctx.fillStyle = '#ffe066';
      ctx.fillRect(l.x * w - 2, l.y * h - 2, 4, 4);
      ctx.fillRect(r.x * w - 2, r.y * h - 2, 4, 4);
    }
  }
}
