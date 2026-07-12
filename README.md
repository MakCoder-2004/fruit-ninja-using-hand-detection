# Fruit Ninja using Hand Detection (CV)

A browser-based Fruit Ninja game controlled by **hand tracking via computer vision**. Slice fruits with your index finger — no mouse, no keyboard, just your webcam.

**Play it now:** [https://makcoder-2004.github.io/fruit-ninja-using-hand-detection/examples/fruitNinja/index.html](https://makcoder-2004.github.io/fruit-ninja-using-hand-detection/examples/fruitNinja/index.html)

---

## How to play

1. Open the game in a modern browser (Chrome, Firefox, Edge, or Safari).
2. Allow camera access when prompted.
3. Hold your hand up so it is visible to the webcam.
4. Move your **index fingertip** to slash fruits and avoid bombs.
5. Mouse control still works as a fallback.

---

## What is this?

This project is a computer-vision-powered take on the classic Fruit Ninja game:

- **Hand tracking:** Uses [MediaPipe Hands](https://developers.google.com/mediapipe/solutions/vision/hand_landmarker) to detect 21 hand landmarks in real time.
- **Blade control:** The tip of your index finger drives the on-screen blade.
- **Physics & particles:** Built on top of [spp.js](https://github.com/flashhawk/spp.js), a lightweight JavaScript particle/physics engine.
- **Zero install:** Runs entirely in the browser — no app store, no backend, no downloads.

---

## Tech stack

| Layer | Technology |
|---|---|
| Hand tracking | MediaPipe Hands (`@mediapipe/hands`) |
| Camera | Web APIs (`navigator.mediaDevices.getUserMedia`) |
| Rendering | HTML5 Canvas 2D + spp.js |
| Animation | TweenLite / EasePack |
| Audio | SoundJS |
| Game loop | vanilla JavaScript + `requestAnimationFrame` |

---

## Running locally

Because the game uses `getUserMedia`, it must be served over **HTTPS** or **localhost**. A simple static server works:

```bash
node -e "const http=require('http'),fs=require('fs'),path=require('path');http.createServer((req,res)=>{let f='.'+req.url;fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);res.end('Not found');return;}res.writeHead(200,{'Content-Type':path.extname(f)==='.js'?'application/javascript':'text/html'});res.end(d);});}).listen(8080,()=>console.log('http://localhost:8080'))"
```

Then open:

```text
http://localhost:8080/examples/fruitNinja/index.html
```

---

## Project structure

```
examples/fruitNinja/
├── index.html          # Main game page + MediaPipe CDN imports
├── assets/             # Sprites, backgrounds, sounds
├── js/
│   ├── libs/           # PreloadJS, SoundJS, TweenLite, dat.GUI, etc.
│   └── src/            # Game source
│       ├── Main.js              # Entry point, game loop, fullscreen
│       ├── HandTracking.js      # MediaPipe hand tracking integration
│       ├── FruitGame.js         # Core game constants
│       ├── Module_blade.js      # Blade/trail rendering
│       ├── Module_collide.js    # Fruit/bomb slicing collision
│       ├── Module_ui.js         # Menu, HUD, game-over screens
│       └── ...
```

---

## Features

- **Webcam hand tracking** — index fingertip becomes the blade.
- **Real-time camera preview** — bottom-right corner shows the tracked hand.
- **Fullscreen game scaling** — one button scales the game frame to fill the screen.
- **Mouse fallback** — play with mouse if no camera is available.
- **Classic Fruit Ninja mechanics** — score, lives, bombs, combos, and parabolic fruit physics.

---

## Browser requirements

- Webcam access (required for hand tracking).
- WebAssembly support (for MediaPipe).
- HTTPS or localhost (required for `getUserMedia`).

---

## Credits

- Based on the original [spp.js Fruit Ninja example](https://github.com/flashhawk/spp.js) by flashhawk.
- Hand tracking powered by [Google MediaPipe](https://mediapipe-studio.webapps.google.com/).

---

## License

MIT License
