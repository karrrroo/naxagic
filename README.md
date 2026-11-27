# Rep Counter Web

A privacy-first, browser-only exercise repetition counter powered by MediaPipe PoseLandmarker. All video processing happens locally in your browser — **your camera feed never leaves your device**.

## Features

- Real-time pose detection and rep counting for 14 exercises
- Works on desktop and mobile browsers
- Front/back camera switching on phones
- Skeleton overlay with joint angle display
- Smart rep counting with noise filtering, hysteresis, and partial rep detection
- Calibration mode to adapt to your range of motion
- Adjustable sensitivity
- Optional audio beep on each rep
- Bilingual interface (English / Հայերեն)
- No backend, no cookies, no analytics, no data collection
- Works offline after first load (model cached by browser)

## Supported Exercises

| # | Exercise | Type |
|---|----------|------|
| 1 | Squat | Reps |
| 2 | Deadlift | Reps |
| 3 | Push-up | Reps |
| 4 | Bicep Curl | Reps |
| 5 | Shoulder Press | Reps |
| 6 | Lunge | Reps |
| 7 | Sit-up | Reps |
| 8 | Jumping Jack | Reps |
| 9 | Pull-up | Reps |
| 10 | Glute Bridge | Reps |
| 11 | Lateral Raise | Reps |
| 12 | High Knees | Reps |
| 13 | Plank | Timer |
| 14 | Wall Sit | Timer |

## Quick Start

1. Open the website (or serve locally: `python -m http.server 8000`)
2. Click **"Start Camera"** and allow camera access
3. Select your exercise from the dropdown
4. Position yourself so your full body is visible
5. Start exercising — reps are counted automatically

## Controls

| Control | Description |
|---------|-------------|
| **Start / Stop Camera** | Toggle camera on/off |
| **Exercise Dropdown** | Choose from 14 exercises |
| **Calibration** | 3-second calibration to your range of motion |
| **Sensitivity Slider** | Adjust detection sensitivity (0.5–2.0) |
| **Reset** | Reset rep count and state |
| **Fullscreen** | Toggle fullscreen mode |
| **Info Panel** | Toggle the stats overlay |
| **Beep** | Toggle audio feedback per rep |
| **Language** | Switch between English and Armenian |
| **Camera Switch** | Switch front/rear camera on mobile |

## How to Add an Exercise

1. Open `exercises.js`
2. Add a new entry to the `EXERCISES` object:

```javascript
"exercise name": {
  name: "Exercise Name",
  nameHy: "Armenian Name",
  landmarks: ["joint_a", "joint_b", "joint_c"],
  landmarkIndices: {
    left:  { joint_a: MP_INDEX, joint_b: MP_INDEX, joint_c: MP_INDEX },
    right: { joint_a: MP_INDEX, joint_b: MP_INDEX, joint_c: MP_INDEX }
  },
  up: START_ANGLE,      // angle at start position
  down: TARGET_ANGLE,   // angle at target position
  direction: "lower",   // "lower", "higher", or "timer"
  expectedRange: RANGE, // expected angular range
  feedback: "Form tip",
  view: "front or side"
}
```

3. The counter automatically picks up the new exercise — no other changes needed.

### MediaPipe PoseLandmarker Indices

Use these landmark indices when defining `landmarkIndices`:

| Landmark | Left | Right |
|----------|------|-------|
| Shoulder | 11 | 12 |
| Elbow | 13 | 14 |
| Wrist | 15 | 16 |
| Hip | 23 | 24 |
| Knee | 25 | 26 |
| Ankle | 27 | 28 |

See the full list in the [MediaPipe Pose documentation](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker).

## How to Tune Thresholds

- **`up`** — the angle (in degrees) when the person is in the "start" position (e.g., standing straight for a squat).
- **`down`** — the angle when the person is at the "target" of the rep (e.g., bottom of a squat).
- **`direction`** — `"lower"` if the angle decreases during the rep, `"higher"` if it increases, or `"timer"` for hold exercises.
- **`expectedRange`** — `|up - down|`, used for coverage calculation and partial rep detection.

### Tuning Workflow

1. Select the exercise and open the **Info Panel**.
2. Watch the **live angle value** while performing the exercise.
3. Note the angle at the start position → set as `up`.
4. Note the angle at the bottom/top of the rep → set as `down`.
5. Set `expectedRange` to `|up - down|`.
6. Adjust thresholds until reps count reliably.
7. Use the **Calibration** feature to auto-detect your personal range of motion.

## Privacy

- All processing happens **entirely in your browser** using MediaPipe WASM + GPU
- Video is **never uploaded**, stored, or transmitted
- No cookies, analytics, or tracking of any kind
- No backend server required
- Works on `localhost` without HTTPS

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Camera permission denied" | Allow camera access in browser settings |
| "HTTPS required" | Use `localhost`, or deploy to a site with HTTPS |
| Camera not starting | Check if another app is using the camera |
| Model fails to load | Check internet connection (first load), then refresh the page |
| Reps not counting | Ensure full body is visible; check exercise selection |
| Inaccurate counts | Use calibration; adjust sensitivity slider |
| Laggy on mobile | Close other apps; ensure good lighting |

## Technical Details

- **Pose model**: MediaPipe Tasks Vision PoseLandmarker (lite model)
- **Acceleration**: GPU delegate with automatic CPU fallback
- **Noise filtering**: Median filter (5 frames) + exponential smoothing
- **State machine**: Hysteresis-based with zone holding requirements
- **Valid rep criteria**: Minimum 70% range coverage
- **Rep duration bounds**: 0.5 s – 8.0 s
- **Jump rejection**: 40°/frame maximum delta
- **Debounce**: 0.3 s minimum between reps

## Browser Support

| Browser | Minimum Version |
|---------|-----------------|
| Chrome | 90+ (recommended) |
| Firefox | 90+ |
| Safari | 15.4+ |
| Edge | 90+ |
| Mobile Chrome | ✅ |
| Mobile Safari | ✅ |

## Files

| File | Description |
|------|-------------|
| `index.html` | Main page |
| `style.css` | Styles |
| `app.js` | Application logic, camera, MediaPipe, UI |
| `exercises.js` | Exercise definitions and thresholds |
| `counter.js` | Rep counting algorithm (pure logic, no DOM) |
| `test.html` | Browser-based test suite |
| `README.md` | This file |

## License

MIT
