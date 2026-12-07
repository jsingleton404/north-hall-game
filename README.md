# North Hall

A school-life and class-president game for middle schoolers. Play it at **[northhall.us](https://northhall.us)**.

Four weeks. Twenty-five votes. One class president. Go to class, eat lunch with every table, join clubs, and win support before Morgan Vale does.

- Free, no accounts, no ads, no data collected. Works offline and installs as an app.
- Progress saves in the browser you play in. Use **Settings › Back up or restore my save** to move a game between devices.

## Project layout

| Path | What it is |
| --- | --- |
| `src/index.html` | Page shell: markup only; styles and scripts are inserted by the build |
| `src/styles.css` | All game styles |
| `src/js/*.js` | Game code, split by feature and joined **in file-name order** into one script |
| `src/3d/school3d.js` | 3D hallways engine (Three.js), bundled with esbuild into its own script |
| `src/assets/` | Floor plan and room artwork (inlined into the build) |
| `public/` | Files copied to the website as-is: manifest, offline service worker, icons, Terms, Privacy, CNAME |
| `android/` | Android Studio project; the build copies the game into `android/app/src/main/assets/` |
| `tools/` | Automated playtests (Python + Playwright) |

### Game code files

`00-state` save data and helpers · `00b-settings` settings, intro, patch notes, shortcuts, install · `01-sound` sound effects · `02-student` student ID, guidance, schedule, reports · `03-clubs` clubs and meetings · `04-election-events` forum, Morgan's visits, election night · `05-gym` basketball, dance, rhythm engine · `06-classwork` quizzes and grades · `07-labs` bridge, science, math, history · `08-art` drawing, color mixing, mirror poster · `09-school-day` daily flow, panels, buttons · `10-store-phone` store, phone, notebook · `11-map-scene` map, hallway scene, walking · `12-reading-promises` reading and campaign promises · `13-election` vote math and Morgan's campaign · `14-render` screen router and new terms · `15-title` title screen, backup · `16-loop` tips, day advance, Friday report, startup · `18-school3d` connects the 3D hallways to the school day.

### 3D hallways

`src/3d/school3d.js` builds the school from the same map graph the 2D game uses: corridors (`joins` between `nodes`), and each room's rectangle and door node. It rasterizes a walkable grid (corridors win over overlapping room outlines), generates locker walls along every boundary, and only lets you pass between a corridor and a room through that room's doorway. Classmates are the game's own 2D character drawings shown as camera-facing cutouts. The game opens it with `School3D.open({...})` and gets callbacks for talking, arriving and leaving (see `src/js/18-school3d.js`). Turn it off in Settings › 3D hallways; devices without WebGL use the classic view automatically.

The files share one global scope because the build joins them into one classic script, so functions can be used across files. Top-level code runs in file order: anything that runs at load time must come after the constants it uses.

## Build and run

```bash
npm ci                    # installs Three.js and esbuild (first time)
node build.mjs            # writes dist/ (the website) and the Android asset
cd dist && python3 -m http.server 8765   # then open http://localhost:8765
```

Pushing to `main` builds and deploys to northhall.us automatically (GitHub Actions → GitHub Pages).

## Tests

```bash
pip install playwright && python -m playwright install chromium
python tools/smoke.py "$PWD/dist/index.html"           # loads the game, reports errors
python tools/bot.py "$PWD/dist/index.html" 1 16000 engaged   # plays a full four-week term
python tools/polish.py                                  # settings, intro, offline (serve dist on :8765 first)
python tools/walk3d.py                                  # walks the 3D school to every room
python tools/play3d.py                                  # 3D talk, joystick, Leave 3D, Auto-walk, timer (desktop + phone)
```

## Android

Open `android/` in Android Studio (JDK 17, SDK 35). Run `node build.mjs` first so the latest game is in the app. Release signing: copy `android/keystore.properties.example` to `android/keystore.properties`.
