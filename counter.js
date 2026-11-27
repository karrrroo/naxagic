/* counter.js – Pure-JS rep-counter engine (no DOM code)
 * Faithfully ported from the Python RepCounter class.
 * Exposes:  window.calcAngle(a, b, c)
 *           window.chooseSide(landmarks, jointNames)
 *           window.RepCounter
 */
(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : globalThis;

  // ── Constants ──────────────────────────────────────────────────────────
  var VISIBILITY_MINIMUM = 0.5;

  var LANDMARK_MAP = {
    left:  { shoulder: 11, elbow: 13, wrist: 15, hip: 23, knee: 25, ankle: 27 },
    right: { shoulder: 12, elbow: 14, wrist: 16, hip: 24, knee: 26, ankle: 28 }
  };

  // ── Helpers ────────────────────────────────────────────────────────────

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function dot(a, b) {
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  function norm(v) {
    return Math.sqrt(dot(v, v));
  }

  function subtract(a, b) {
    var r = [];
    for (var i = 0; i < a.length; i++) r.push(a[i] - b[i]);
    return r;
  }

  function isFinitePoint(p) {
    if (!p || typeof p.length !== 'number' || p.length < 2) return false;
    for (var i = 0; i < p.length; i++) {
      if (typeof p[i] !== 'number' || !isFinite(p[i])) return false;
    }
    return true;
  }

  /**
   * calcAngle – angle at vertex b formed by points a-b-c.
   * Returns degrees or null for degenerate/invalid inputs (never NaN).
   */
  function calcAngle(a, b, c) {
    if (!isFinitePoint(a) || !isFinitePoint(b) || !isFinitePoint(c)) return null;
    if (a.length !== b.length || b.length !== c.length) return null;
    var va = subtract(a, b);
    var vc = subtract(c, b);
    var denom = norm(va) * norm(vc);
    if (!isFinite(denom) || denom <= 0) return null;
    var ratio = dot(va, vc) / denom;
    if (!isFinite(ratio)) return null;
    var cosine = clamp(ratio, -1, 1);
    var deg = (Math.acos(cosine) * 180) / Math.PI;
    return isFinite(deg) ? deg : null;
  }

  /**
   * median – returns the median of a numeric array (non-destructive).
   */
  function median(arr) {
    if (!arr || arr.length === 0) return 0;
    var sorted = arr.slice().sort(function (a, b) { return a - b; });
    var mid = Math.floor(sorted.length / 2);
    if (sorted.length % 2 === 1) return sorted[mid];
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }

  /**
   * standardDeviation – population std-dev of a numeric array.
   */
  function standardDeviation(arr) {
    if (arr.length === 0) return 0;
    var mean = 0;
    for (var i = 0; i < arr.length; i++) mean += arr[i];
    mean /= arr.length;
    var sumSq = 0;
    for (var j = 0; j < arr.length; j++) {
      var d = arr[j] - mean;
      sumSq += d * d;
    }
    return Math.sqrt(sumSq / arr.length);
  }

  /**
   * percentile – linear-interpolation percentile (like numpy).
   */
  function percentile(arr, p) {
    var sorted = arr.slice().sort(function (a, b) { return a - b; });
    var idx = (p / 100) * (sorted.length - 1);
    var lo = Math.floor(idx);
    var hi = Math.ceil(idx);
    if (lo === hi) return sorted[lo];
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
  }

  /**
   * chooseSide – pick the side whose listed joints are all visible.
   * @param {Array} landmarks  MediaPipe pose landmarks array.
   * @param {string[]} jointNames  e.g. ['shoulder','elbow','wrist']
   * @returns {'left'|'right'|null}
   */
  function chooseSide(landmarks, jointNames) {
    if (!landmarks || !jointNames || jointNames.length === 0) return null;

    function sideVisibility(side) {
      var map = LANDMARK_MAP[side];
      var minVis = Infinity;
      for (var i = 0; i < jointNames.length; i++) {
        var name = jointNames[i];
        if (!(name in map)) return -1;
        var idx = map[name];
        if (!landmarks[idx]) return -1;
        var v = landmarks[idx].visibility != null ? Number(landmarks[idx].visibility) : 0;
        if (!isFinite(v)) v = 0;
        if (v < minVis) minVis = v;
      }
      return minVis;
    }

    var leftVis  = sideVisibility('left');
    var rightVis = sideVisibility('right');

    // Both below threshold → null
    if (leftVis < VISIBILITY_MINIMUM && rightVis < VISIBILITY_MINIMUM) return null;

    // Return the side with better (higher) minimum visibility
    if (rightVis > leftVis) return 'right';
    return 'left';
  }

  // ── RepCounter class ──────────────────────────────────────────────────

  function RepCounter(exercise, sensitivity) {
    this.exercise    = exercise    || 'squat';
    if (root.EXERCISES && !(this.exercise in root.EXERCISES)) {
      throw new Error('Unknown exercise: ' + this.exercise);
    }
    this.sensitivity = sensitivity != null ? sensitivity : 1.0;

    this.count            = 0;
    this.partial_count    = 0;
    this.stage            = 'up';
    this.phase            = 'idle';
    this.feedback         = '';
    this.reliable_misses  = 0;
    this.move_hint        = '';

    // Circular buffer (max 5)
    this.signal_history   = [];
    this.filtered         = null;
    this.previous_raw     = null;
    this.target_frames    = 0;
    this.start_frames     = 0;
    this.ready_frames     = 0;
    this.armed            = false;
    this.rep_started      = null;
    this.min_signal       = Infinity;
    this.max_signal       = -Infinity;
    this.last_count_time  = -Infinity;
    this.calibrated       = {};
    this.rep_log          = [];
    this.last_rep_time    = null;
    this.average_tempo    = null;
    this.timer_seconds    = 0.0;
    this.last_timer       = null;
  }

  // ── reset ──────────────────────────────────────────────────────────────
  RepCounter.prototype.reset = function () {
    this.count            = 0;
    this.partial_count    = 0;
    this.stage            = 'up';
    this.phase            = 'idle';
    this.feedback         = '';
    this.reliable_misses  = 0;
    this.move_hint        = '';
    this.signal_history.length = 0;
    this.filtered         = null;
    this.previous_raw     = null;
    this.target_frames    = 0;
    this.start_frames     = 0;
    this.ready_frames     = 0;
    this.armed            = false;
    this.rep_started      = null;
    this.min_signal       = Infinity;
    this.max_signal       = -Infinity;
    this.last_count_time  = -Infinity;
    this.rep_log          = [];
    this.last_rep_time    = null;
    this.average_tempo    = null;
    this.timer_seconds    = 0.0;
    this.last_timer       = null;
  };

  // ── _thresholds ────────────────────────────────────────────────────────
  RepCounter.prototype._thresholds = function () {
    var cfg = root.EXERCISES[this.exercise];
    var up, down;
    if (this.exercise in this.calibrated) {
      var cal = this.calibrated[this.exercise];
      up   = cal[0];
      down = cal[1];
    } else {
      up   = cfg.up;
      down = cfg.down;
    }
    var mid = (up + down) / 2;
    var sensitivity = clamp(this.sensitivity, 0.5, 2.0);
    if (cfg.direction === 'lower') {
      return [mid + (up - mid) * sensitivity, mid - (mid - down) * sensitivity];
    }
    return [mid - (mid - up) * sensitivity, mid + (down - mid) * sensitivity];
  };

  // ── _pushSignal (circular buffer, max 5) ──────────────────────────────
  RepCounter.prototype._pushSignal = function (val) {
    this.signal_history.push(val);
    if (this.signal_history.length > 5) {
      this.signal_history.shift();
    }
  };

  // ── update ─────────────────────────────────────────────────────────────
  RepCounter.prototype.update = function (signal, timestamp, reliable) {
    if (reliable === undefined) reliable = true;

    var cfg = root.EXERCISES[this.exercise];

    // ── Timer exercises ──────────────────────────────────────────────
    if (cfg.direction === 'timer') {
      var timer_valid = false;
      if (reliable && signal != null && isFinite(signal)) {
        if (this.exercise === 'wall_sit' || this.exercise === 'wall sit') {
          timer_valid = signal >= 80 && signal <= 100;
        } else {
          timer_valid = signal >= cfg.down;
        }
      }
      if (timer_valid) {
        if (this.last_timer !== null) {
          this.timer_seconds += Math.max(0, timestamp - this.last_timer);
        }
        this.last_timer = timestamp;
        this.feedback = '';
      } else {
        this.last_timer = null;
        this.feedback = cfg.feedback;
      }
      return this.count;
    }

    // ── Unreliable signal handling ───────────────────────────────────
    if (!reliable || signal == null || !isFinite(signal)) {
      this.reliable_misses += 1;
      if (this.reliable_misses > 10) {
        this.move_hint     = 'Move into view';
        this.phase         = 'idle';
        this.stage         = 'up';
        this.rep_started   = null;
        this.target_frames = 0;
        this.start_frames  = 0;
        this.ready_frames  = 0;
        this.armed         = false;
        this.signal_history.length = 0;
        this.previous_raw  = null;
      }
      return this.count;
    }

    this.reliable_misses = 0;
    this.move_hint       = '';
    var raw = signal;

    // Reject jumps > 40 degrees
    if (this.previous_raw !== null && Math.abs(raw - this.previous_raw) > 40) {
      return this.count;
    }
    this.previous_raw = raw;

    // Median filter + exponential smoothing
    this._pushSignal(raw);
    var med = median(this.signal_history);
    if (this.filtered === null) {
      this.filtered = med;
    } else {
      this.filtered = 0.3 * med + 0.7 * this.filtered;
    }
    var value = this.filtered;

    var th   = this._thresholds();
    var up   = th[0];
    var down = th[1];
    var expected = Math.max(1.0, Math.abs(up - down));

    // Coverage
    var coverage;
    if (cfg.direction === 'lower') {
      coverage = clamp((up - value) / expected, 0, 1);
    } else {
      coverage = clamp((value - up) / expected, 0, 1);
    }

    var zone_epsilon = 3.0;
    var target, start;
    if (cfg.direction === 'lower') {
      target = value <= down + zone_epsilon;
    } else {
      target = value >= down - zone_epsilon;
    }

    var movement_started = coverage >= 0.20;

    if (cfg.direction === 'lower') {
      start = value >= up - zone_epsilon;
    } else {
      start = value <= up + zone_epsilon;
    }

    this.min_signal = Math.min(this.min_signal, value);
    this.max_signal = Math.max(this.max_signal, value);

    // ── State machine ────────────────────────────────────────────────
    if (this.phase === 'idle') {
      if (start) {
        this.ready_frames += 1;
        if (this.ready_frames >= 3) {
          this.armed = true;
        }
      } else {
        this.ready_frames = 0;
      }
      if (this.armed && movement_started) {
        this.phase         = 'moving';
        this.rep_started   = timestamp;
        this.min_signal    = value;
        this.max_signal    = value;
        this.target_frames = 0;
        this.start_frames  = 0;
        this.feedback      = cfg.feedback;
      }
    }

    if (target && (this.phase === 'moving' || this.phase === 'target')) {
      this.target_frames += 1;
      this.start_frames   = 0;
      if (this.target_frames >= 3) {
        this.phase = 'target';
        this.stage = 'down';
      }
    } else if (start && (this.phase === 'moving' || this.phase === 'target')) {
      this.start_frames  += 1;
      this.target_frames  = 0;
      if (this.start_frames >= 3) {
        this._finish_rep(timestamp, up, down);
      }
    } else {
      if (this.phase !== 'target') {
        this.target_frames = 0;
      }
      this.start_frames = 0;
    }

    if (this.phase === 'moving' || this.phase === 'target') {
      this.stage    = 'down';
      this.feedback = cfg.feedback;
    } else if (this.phase === 'idle') {
      this.stage = 'up';
    }

    return this.count;
  };

  // ── _finish_rep ────────────────────────────────────────────────────────
  RepCounter.prototype._finish_rep = function (timestamp, up, down) {
    if (this.rep_started === null) return;

    var duration = timestamp - this.rep_started;
    var expected = Math.max(1.0, Math.abs(up - down));
    var covered  = Math.abs(this.max_signal - this.min_signal);
    var coverage = Math.min(1.0, covered / expected);

    if (coverage < 0.70) {
      if (duration >= 0.5 && duration <= 8.0) {
        this.partial_count += 1;
        this.feedback = 'Partial rep';
      }
    } else if (duration >= 0.5 && duration <= 8.0 && (timestamp - this.last_count_time) >= 0.3) {
      this.count += 1;
      this.last_count_time = timestamp;
      this.last_rep_time   = duration;

      if (this.average_tempo === null) {
        this.average_tempo = duration;
      } else {
        this.average_tempo = (this.average_tempo * (this.count - 1) + duration) / this.count;
      }

      var std        = standardDeviation(this.signal_history);
      var smoothness = 100 - Math.min(100, std * 2);
      this.rep_log.push({
        rep:      this.count,
        min:      this.min_signal,
        max:      this.max_signal,
        duration: duration,
        score:    Math.max(0, 0.7 * coverage * 100 + 0.3 * smoothness)
      });
      this.feedback = '';
    }

    this.phase         = 'idle';
    this.stage         = 'up';
    this.rep_started   = null;
    this.target_frames = 0;
    this.start_frames  = 0;
    this.min_signal    = Infinity;
    this.max_signal    = -Infinity;
  };

  // ── calibrate ──────────────────────────────────────────────────────────
  RepCounter.prototype.calibrate = function (values) {
    if (!values || values.length < 5) return false;

    var cfg = root.EXERCISES[this.exercise];
    var up, down;
    if (cfg.direction === 'lower') {
      up   = percentile(values, 95);
      down = percentile(values, 5);
    } else {
      up   = percentile(values, 5);
      down = percentile(values, 95);
    }
    if (Math.abs(up - down) < 15) return false;

    this.calibrated[this.exercise] = [up, down];
    this.reset();
    return true;
  };

  // ── Expose on root (window / globalThis) ───────────────────────────────
  root.calcAngle   = calcAngle;
  root.chooseSide  = chooseSide;
  root.RepCounter  = RepCounter;
})();
