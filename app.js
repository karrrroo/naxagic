/* app.js — Browser-only MediaPipe PoseLandmarker & UI controller */
(function () {
  'use strict';

  var MEDIAPIPE_VERSION = '0.10.14';
  var WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + MEDIAPIPE_VERSION + '/wasm';
  var VISION_MODULE_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + MEDIAPIPE_VERSION + '/vision_bundle.mjs';
  var MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
  var VISIBILITY_MIN = 0.5;

  // Standard 33-point MediaPipe Pose connections
  var POSE_CONNECTIONS = [
    [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
    [11, 23], [12, 24], [23, 24],
    [23, 25], [25, 27], [27, 29], [29, 31],
    [24, 26], [26, 28], [28, 30], [30, 32],
    [15, 17], [15, 19], [15, 21], [16, 18], [16, 20], [16, 22]
  ];

  // Bilingual UI dictionary (English / Armenian)
  var I18N = {
    en: {
      appTitle: 'Rep Counter',
      appSubtitle: 'AI-powered exercise tracking — 100% in your browser',
      startCamera: 'Start Camera',
      privacyNote: 'Your camera feed never leaves your device',
      loadingModel: 'Loading pose model...',
      retry: 'Retry',
      exercise: 'Exercise',
      reps: 'REPS',
      stage: 'STAGE',
      angle: 'Angle',
      lastRepTime: 'Last Rep',
      quality: 'Quality',
      partial: 'Partial',
      timer: 'Timer',
      calibrate: 'Calibrate',
      reset: 'Reset',
      sensitivity: 'Sensitivity',
      stopCamera: 'Stop',
      calibrationInstruction: 'Hold still, then perform one rep',
      calibrationHoldStill: 'Hold still...',
      calibrationDoRep: 'Perform one full rep now',
      calibrationSaved: 'Calibration saved!',
      calibrationTooSmall: 'Range too small — try again',
      stageUp: 'UP',
      stageDown: 'DOWN',
      moveIntoView: 'Move into view',
      noPerson: 'No person detected',
      partialRep: 'Partial rep',
      errUnsupported: 'Your browser does not support camera access (getUserMedia). Try Chrome, Edge, Safari, or Firefox.',
      errHttps: 'The camera needs https.',
      errPermission: 'Camera permission was denied. Click the camera icon in the address bar, choose Allow, then press Retry.',
      errNoCamera: 'No camera was found on this device.',
      errInUse: 'The camera is being used by another app or tab. Close it (Zoom, Teams, Camera app, other tabs) and press Retry.',
      errModelLoad: 'Failed to load the pose detection model (WASM/model). Please check your internet connection and retry.'
    },
    hy: {
      appTitle: 'Կրկնությունների հաշվիչ',
      appSubtitle: 'Վարժությունների վերահսկում արհեստական բանականությամբ՝ 100% բրաուզերում',
      startCamera: 'Միացնել տեսախցիկը',
      privacyNote: 'Ձեր տեսանյութը երբեք չի լքում ձեր սարքը',
      loadingModel: 'Բեռնվում է մոդելը...',
      retry: 'Կրկնել',
      exercise: 'Վարժություն',
      reps: 'ԿՐԿՆ.',
      stage: 'ՓՈՒԼ',
      angle: 'Անկյուն',
      lastRepTime: 'Վերջին կրկն.',
      quality: 'Որակ',
      partial: 'Թերի',
      timer: 'Ժամանակ',
      calibrate: 'Կալիբրացում',
      reset: 'Զրոյացնել',
      sensitivity: 'Զգայունություն',
      stopCamera: 'Կանգնեցնել',
      calibrationInstruction: 'Մնացեք անշարժ, ապա կատարեք մեկ կրկնություն',
      calibrationHoldStill: 'Մնացեք անշարժ...',
      calibrationDoRep: 'Կատարեք մեկ լիարժեք կրկնություն',
      calibrationSaved: 'Կալիբրացումը պահպանվեց',
      calibrationTooSmall: 'Շարժման տիրույթը փոքր է՝ փորձեք կրկին',
      stageUp: 'ՎԵՐԵՎ',
      stageDown: 'ՆԵՐՔԵՎ',
      moveIntoView: 'Տեղավորվեք տեսադաշտում',
      noPerson: 'Մարդ չի հայտնաբերվել',
      partialRep: 'Թերի կրկնություն',
      errUnsupported: 'Ձեր բրաուզերը չի աջակցում տեսախցիկի մուտքին (getUserMedia): Օգտագործեք Chrome, Edge, Safari կամ Firefox:',
      errHttps: 'Տեսախցիկի համար անհրաժեշտ է https:',
      errPermission: 'Տեսախցիկի թույլտվությունը մերժված է: Սեղմեք հասցեագոտու տեսախցիկի նշանին, ընտրեք Թույլատրել (Allow) և սեղմեք Կրկնել:',
      errNoCamera: 'Սարքում տեսախցիկ չի գտնվել:',
      errInUse: 'Տեսախցիկը զբաղված է այլ ծրագրով կամ ներդիրով: Փակեք այն (Zoom, Teams, Camera հավելված, այլ ներդիրներ) և սեղմեք Կրկնել:',
      errModelLoad: 'Չհաջողվեց բեռնել դիրքի ճանաչման մոդելը (WASM/model): Ստուգեք ինտերնետ կապը և փորձեք կրկին:'
    }
  };

  // ── DOM Elements ────────────────────────────────────────────────────────
  var startScreen       = document.getElementById('start-screen');
  var cameraView        = document.getElementById('camera-view');
  var loadingOverlay    = document.getElementById('loading-overlay');
  var errorOverlay      = document.getElementById('error-overlay');
  var errorText         = document.getElementById('error-text');
  var errorRetryBtn     = document.getElementById('error-retry-btn');
  var startBtn          = document.getElementById('start-btn');
  var stopBtn           = document.getElementById('stop-btn');
  var videoContainer    = document.getElementById('video-container');
  var video             = document.getElementById('video');
  var canvas            = document.getElementById('overlay-canvas');
  var ctx               = canvas.getContext('2d');

  var infoPanel         = document.getElementById('info-panel');
  var panelToggleBtn    = document.getElementById('panel-toggle');
  var showPanelBtn      = document.getElementById('show-panel-btn');
  var panelExercise     = document.getElementById('panel-exercise');
  var panelReps         = document.getElementById('panel-reps');
  var panelStage        = document.getElementById('panel-stage');
  var panelAngle        = document.getElementById('panel-angle');
  var panelLastRep      = document.getElementById('panel-last-rep');
  var panelQuality      = document.getElementById('panel-quality');
  var panelPartial      = document.getElementById('panel-partial');
  var timerRow          = document.getElementById('timer-row');
  var panelTimer        = document.getElementById('panel-timer');
  var panelFeedback     = document.getElementById('panel-feedback');
  var panelMoveHint     = document.getElementById('panel-move-hint');

  var exerciseSelect    = document.getElementById('exercise-select');
  var calibrateBtn      = document.getElementById('calibrate-btn');
  var resetBtn          = document.getElementById('reset-btn');
  var sensitivitySlider = document.getElementById('sensitivity-slider');
  var sensitivityValue  = document.getElementById('sensitivity-value');
  var cameraSwitchBtn   = document.getElementById('camera-switch-btn');
  var beepBtn           = document.getElementById('beep-btn');
  var langBtn           = document.getElementById('lang-btn');
  var fullscreenBtn     = document.getElementById('fullscreen-btn');

  var calibOverlay      = document.getElementById('calibration-overlay');
  var calibText         = document.getElementById('calibration-text');
  var calibInstruction  = document.getElementById('calibration-instruction');

  // ── State ───────────────────────────────────────────────────────────────
  var lang = 'en';
  var beepEnabled = false;
  var facingMode = 'user';
  var stream = null;
  var poseLandmarker = null;
  var rafId = null;
  var lastVideoTime = -1;
  var currentExercise = 'squat';
  var counter = new window.RepCounter(currentExercise, 1.0);
  var audioCtx = null;

  var calibrationState = {
    active: false,
    phase: 'idle', // 'countdown' | 'collect'
    startedAt: 0,
    values: []
  };
  var statusToast = '';
  var statusToastUntil = 0;

  // ── Helpers ─────────────────────────────────────────────────────────────
  function t(key) {
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  }

  function applyLanguage() {
    document.documentElement.lang = lang === 'hy' ? 'hy' : 'en';
    langBtn.textContent = lang === 'en' ? 'EN' : 'ՀԱՅ';

    var els = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < els.length; i++) {
      var k = els[i].getAttribute('data-i18n');
      if (k) els[i].textContent = t(k);
    }
    populateExerciseSelect();
    updatePanel(null);
  }

  function populateExerciseSelect() {
    var prev = exerciseSelect.value || currentExercise;
    exerciseSelect.innerHTML = '';
    var keys = Object.keys(window.EXERCISES);
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      var cfg = window.EXERCISES[key];
      var opt = document.createElement('option');
      opt.value = key;
      opt.textContent = lang === 'hy' ? (cfg.nameHy || cfg.name) : cfg.name;
      exerciseSelect.appendChild(opt);
    }
    if (prev && prev in window.EXERCISES) {
      exerciseSelect.value = prev;
    }
  }

  function showError(messageKeyOrText, isRawText) {
    loadingOverlay.classList.add('hidden');
    errorText.textContent = isRawText ? messageKeyOrText : t(messageKeyOrText);
    errorOverlay.classList.remove('hidden');
  }

  function hideError() {
    errorOverlay.classList.add('hidden');
  }

  function playBeep() {
    if (!beepEnabled) return;
    try {
      var AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtx) audioCtx = new AudioCtor();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch (_) {
      // Ignore audio errors
    }
  }

  // ── MediaPipe Loader (GPU with CPU fallback) ────────────────────────────
  async function loadPoseLandmarker() {
    if (poseLandmarker) return poseLandmarker;
    loadingOverlay.classList.remove('hidden');
    try {
      var visionModule = await import(VISION_MODULE_URL);
      var FilesetResolver = visionModule.FilesetResolver;
      var PoseLandmarker = visionModule.PoseLandmarker;
      var vision = await FilesetResolver.forVisionTasks(WASM_URL);

      var baseOpts = { modelAssetPath: MODEL_URL, delegate: 'GPU' };
      var commonOpts = {
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5
      };

      try {
        poseLandmarker = await PoseLandmarker.createFromOptions(vision, Object.assign({ baseOptions: baseOpts }, commonOpts));
      } catch (_gpuErr) {
        baseOpts.delegate = 'CPU';
        poseLandmarker = await PoseLandmarker.createFromOptions(vision, Object.assign({ baseOptions: baseOpts }, commonOpts));
      }
      loadingOverlay.classList.add('hidden');
      return poseLandmarker;
    } catch (err) {
      loadingOverlay.classList.add('hidden');
      throw err;
    }
  }

  // ── Camera Control ──────────────────────────────────────────────────────
  function stopCamera() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (stream) {
      var tracks = stream.getTracks();
      for (var i = 0; i < tracks.length; i++) tracks[i].stop();
      stream = null;
    }
    video.srcObject = null;
    lastVideoTime = -1;
  }

  async function acquireCameraStream() {
    var primaryConstraints = {
      video: {
        facingMode: facingMode,
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: false
    };
    try {
      return await navigator.mediaDevices.getUserMedia(primaryConstraints);
    } catch (err) {
      var errName = err && err.name ? err.name : '';
      if (errName === 'OverconstrainedError' || errName === 'NotReadableError') {
        console.error('Primary camera constraints failed (' + errName + '), retrying with { video: true, audio: false }:', err);
        stopCamera();
        return await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      throw err;
    }
  }

  async function startCamera() {
    hideError();
    stopCamera();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showError('errUnsupported');
      return;
    }
    if (!window.isSecureContext) {
      showError('errHttps');
      return;
    }

    try {
      stream = await acquireCameraStream();
      video.srcObject = stream;
      await video.play();
    } catch (err) {
      console.error('Camera startup failed:', err);
      stopCamera();
      var name = err && err.name ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        showError('errPermission');
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        showError('errNoCamera');
      } else if (name === 'NotReadableError' || name === 'TrackStartError') {
        showError('errInUse');
      } else if (name === 'SecurityError') {
        showError('errHttps');
      } else {
        var msg = err && err.message ? err.message : String(err);
        showError((name || 'Error') + ': ' + msg, true);
      }
      return;
    }

    try {
      await loadPoseLandmarker();
    } catch (modelErr) {
      console.error('MediaPipe PoseLandmarker failed to load:', modelErr);
      stopCamera();
      showError('errModelLoad');
      return;
    }

    startScreen.classList.add('hidden');
    cameraView.classList.remove('hidden');
    document.body.classList.remove('no-camera');

    syncCanvasSize();
    lastVideoTime = -1;
    rafId = requestAnimationFrame(loop);
  }

  function syncCanvasSize() {
    if (!video.videoWidth || !video.videoHeight) return;
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }
    var rect = video.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
    }
  }

  // ── Drawing ─────────────────────────────────────────────────────────────
  function drawSkeleton(landmarks, activeIndices, angleDeg) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!landmarks || landmarks.length === 0) return;

    var w = canvas.width;
    var h = canvas.height;

    // Connections
    ctx.lineWidth = Math.max(2, Math.round(Math.min(w, h) * 0.004));
    ctx.strokeStyle = 'rgba(66, 230, 245, 0.85)';
    for (var i = 0; i < POSE_CONNECTIONS.length; i++) {
      var pair = POSE_CONNECTIONS[i];
      var a = landmarks[pair[0]];
      var b = landmarks[pair[1]];
      if (!a || !b) continue;
      if ((a.visibility || 0) < VISIBILITY_MIN || (b.visibility || 0) < VISIBILITY_MIN) continue;
      ctx.beginPath();
      ctx.moveTo(a.x * w, a.y * h);
      ctx.lineTo(b.x * w, b.y * h);
      ctx.stroke();
    }

    // Joints
    var radius = Math.max(3, Math.round(Math.min(w, h) * 0.007));
    for (var j = 0; j < landmarks.length; j++) {
      var lm = landmarks[j];
      if (!lm || (lm.visibility || 0) < VISIBILITY_MIN) continue;
      var isActive = activeIndices && activeIndices.indexOf(j) !== -1;
      ctx.beginPath();
      ctx.arc(lm.x * w, lm.y * h, isActive ? radius * 1.4 : radius, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? '#4CAF50' : '#ffffff';
      ctx.fill();
    }

    // Angle label near middle active joint
    if (activeIndices && activeIndices.length === 3 && angleDeg !== null && isFinite(angleDeg)) {
      var mid = landmarks[activeIndices[1]];
      if (mid && (mid.visibility || 0) >= VISIBILITY_MIN) {
        var tx = mid.x * w + 12;
        var ty = mid.y * h - 10;
        var label = Math.round(angleDeg) + '°';
        var fontSize = Math.max(14, Math.round(Math.min(w, h) * 0.032));
        ctx.font = 'bold ' + fontSize + 'px sans-serif';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.strokeText(label, tx, ty);
        ctx.fillStyle = '#66BB6A';
        ctx.fillText(label, tx, ty);
      }
    }
  }

  // ── Localization of Counter State ───────────────────────────────────────
  function localizedFeedback(rawFeedback) {
    if (!rawFeedback) return '';
    if (rawFeedback === 'Partial rep') return t('partialRep');
    var cfg = window.EXERCISES[currentExercise];
    if (cfg && rawFeedback === cfg.feedback) {
      return lang === 'hy' ? (cfg.feedbackHy || cfg.feedback) : cfg.feedback;
    }
    return rawFeedback;
  }

  function updatePanel(angleDeg, customMoveHint) {
    var cfg = window.EXERCISES[currentExercise];
    panelExercise.textContent = lang === 'hy' ? (cfg.nameHy || cfg.name) : cfg.name;
    panelReps.textContent = String(counter.count);
    panelStage.textContent = counter.stage === 'down' ? t('stageDown') : t('stageUp');
    panelAngle.textContent = angleDeg !== null && isFinite(angleDeg) ? angleDeg.toFixed(1) + '°' : '--';
    panelLastRep.textContent = counter.last_rep_time !== null ? counter.last_rep_time.toFixed(1) + 's' : '--';
    if (counter.rep_log.length > 0) {
      var lastLog = counter.rep_log[counter.rep_log.length - 1];
      panelQuality.textContent = Math.round(lastLog.score) + '/100';
    } else {
      panelQuality.textContent = '--';
    }
    panelPartial.textContent = String(counter.partial_count);

    if (cfg.direction === 'timer') {
      timerRow.classList.remove('hidden');
      panelTimer.textContent = counter.timer_seconds.toFixed(1) + 's';
    } else {
      timerRow.classList.add('hidden');
    }

    var nowMs = performance.now();
    if (statusToast && nowMs < statusToastUntil) {
      panelFeedback.textContent = statusToast;
    } else {
      panelFeedback.textContent = localizedFeedback(counter.feedback);
    }

    if (customMoveHint) {
      panelMoveHint.textContent = customMoveHint;
    } else if (counter.move_hint) {
      panelMoveHint.textContent = t('moveIntoView');
    } else {
      panelMoveHint.textContent = '';
    }
  }

  // ── Main Frame Loop ─────────────────────────────────────────────────────
  function loop() {
    if (!stream) return;
    rafId = requestAnimationFrame(loop);

    if (video.readyState < 2) return;
    syncCanvasSize();

    if (video.currentTime === lastVideoTime) return;
    lastVideoTime = video.currentTime;

    var nowMs = performance.now();
    var nowSec = nowMs / 1000;
    var result = poseLandmarker.detectForVideo(video, nowMs);
    var landmarks = result && result.landmarks && result.landmarks[0] ? result.landmarks[0] : null;

    var cfg = window.EXERCISES[currentExercise];
    var signal = null;
    var activeIndices = null;
    var extraHint = '';

    if (landmarks) {
      var side = window.chooseSide(landmarks, cfg.landmarks);
      if (side) {
        var idxMap = cfg.landmarkIndices[side];
        activeIndices = [
          idxMap[cfg.landmarks[0]],
          idxMap[cfg.landmarks[1]],
          idxMap[cfg.landmarks[2]]
        ];
        var p0 = landmarks[activeIndices[0]];
        var p1 = landmarks[activeIndices[1]];
        var p2 = landmarks[activeIndices[2]];
        signal = window.calcAngle([p0.x, p0.y], [p1.x, p1.y], [p2.x, p2.y]);
      } else {
        extraHint = t('moveIntoView');
      }
      drawSkeleton(landmarks, activeIndices, signal);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      extraHint = t('noPerson');
    }

    // Handle calibration workflow
    if (calibrationState.active) {
      var elapsed = nowSec - calibrationState.startedAt;
      if (calibrationState.phase === 'countdown') {
        var rem = Math.max(0, 3 - elapsed);
        calibText.textContent = rem.toFixed(1);
        calibInstruction.textContent = t('calibrationHoldStill');
        if (elapsed >= 3) {
          calibrationState.phase = 'collect';
          calibrationState.startedAt = nowSec;
          calibrationState.values = [];
        }
      } else if (calibrationState.phase === 'collect') {
        var remCollect = Math.max(0, 4 - elapsed);
        calibText.textContent = remCollect.toFixed(1);
        calibInstruction.textContent = t('calibrationDoRep');
        if (signal !== null && isFinite(signal)) {
          calibrationState.values.push(signal);
        }
        if (elapsed >= 4) {
          var ok = counter.calibrate(calibrationState.values);
          calibrationState.active = false;
          calibrationState.phase = 'idle';
          calibOverlay.classList.add('hidden');
          statusToast = ok ? t('calibrationSaved') : t('calibrationTooSmall');
          statusToastUntil = performance.now() + 2500;
        }
      }
      updatePanel(signal, extraHint);
      return;
    }

    var prevCount = counter.count;
    if (signal !== null && isFinite(signal)) {
      counter.update(signal, nowSec, true);
    } else {
      counter.update(null, nowSec, false);
    }

    if (counter.count > prevCount) {
      playBeep();
      videoContainer.classList.remove('rep-flash');
      void videoContainer.offsetWidth;
      videoContainer.classList.add('rep-flash');
    }

    updatePanel(signal, extraHint);
  }

  // ── Event Listeners ─────────────────────────────────────────────────────
  startBtn.addEventListener('click', startCamera);
  errorRetryBtn.addEventListener('click', startCamera);

  stopBtn.addEventListener('click', function () {
    stopCamera();
    cameraView.classList.add('hidden');
    startScreen.classList.remove('hidden');
    document.body.classList.add('no-camera');
  });

  exerciseSelect.addEventListener('change', function () {
    currentExercise = exerciseSelect.value;
    var sens = parseFloat(sensitivitySlider.value) || 1.0;
    counter = new window.RepCounter(currentExercise, sens);
    updatePanel(null);
  });

  resetBtn.addEventListener('click', function () {
    counter.reset();
    updatePanel(null);
  });

  calibrateBtn.addEventListener('click', function () {
    counter.reset();
    calibrationState.active = true;
    calibrationState.phase = 'countdown';
    calibrationState.startedAt = performance.now() / 1000;
    calibrationState.values = [];
    calibText.textContent = '3.0';
    calibInstruction.textContent = t('calibrationHoldStill');
    calibOverlay.classList.remove('hidden');
  });

  sensitivitySlider.addEventListener('input', function () {
    var val = parseFloat(sensitivitySlider.value) || 1.0;
    sensitivityValue.textContent = val.toFixed(2).replace(/0$/, '');
    counter.sensitivity = val;
  });

  cameraSwitchBtn.addEventListener('click', function () {
    facingMode = facingMode === 'user' ? 'environment' : 'user';
    if (stream) startCamera();
  });

  beepBtn.addEventListener('click', function () {
    beepEnabled = !beepEnabled;
    beepBtn.textContent = beepEnabled ? '🔊' : '🔇';
  });

  langBtn.addEventListener('click', function () {
    lang = lang === 'en' ? 'hy' : 'en';
    applyLanguage();
  });

  panelToggleBtn.addEventListener('click', function () {
    infoPanel.classList.add('hidden');
    showPanelBtn.classList.remove('hidden');
  });

  showPanelBtn.addEventListener('click', function () {
    infoPanel.classList.remove('hidden');
    showPanelBtn.classList.add('hidden');
  });

  fullscreenBtn.addEventListener('click', function () {
    if (!document.fullscreenElement) {
      if (cameraView.requestFullscreen) {
        cameraView.requestFullscreen().catch(function () {});
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
  });

  window.addEventListener('resize', syncCanvasSize);
  window.addEventListener('orientationchange', syncCanvasSize);

  // ── Init ────────────────────────────────────────────────────────────────
  document.body.classList.add('no-camera');
  applyLanguage();
})();
