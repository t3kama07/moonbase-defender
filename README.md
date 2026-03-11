# Moonbase Defender

Moonbase Defender is a browser-based 3D first-person action game built with Three.js.  
You defend lunar zones, activate crystal power cores, survive enemy waves, and escape using the space taxi.

## Highlights

- First-person shooter gameplay with weapon switching
- Multiple moon zones with unique terrain textures
- Enemies, airships, turret defenses, and health pickups
- Crystal activation objective and end-game escape sequence
- Difficulty modes: `Easy`, `Normal`, `Hard`
- Minimap and HUD (health, prompts, weapon indicator)
- Asset preloading/caching for faster load and spawn performance

## Tech Stack

- HTML5
- CSS3
- JavaScript (ES modules)
- [Three.js](https://threejs.org/) via import maps

## Project Structure

```text
moonbase defender/
|-- index.html          # Main menu and difficulty selection
|-- game.html           # Game scene page
|-- main.js             # Game bootstrap + loop
|-- player.js           # Player, shooting, weapon handling, taxi sequence
|-- enemies.js          # Enemy/airship spawn and combat logic
|-- map.js              # Zone, crystal, turret, and rock setup
|-- controls.js         # Movement and collision controls
|-- minimap.js          # Minimap rendering
|-- ui.js               # HUD and prompts
|-- assets.js           # Shared model/texture preload + clone cache
|-- styles/
|   |-- index.css       # Menu styles
|   `-- game.css        # In-game HUD styles
`-- assets/             # Models, textures, sounds, video
```

## How to Run Locally

Because this project uses ES modules, run it from a local server (do not open with `file://`).

### Option 1: Python

```bash
python -m http.server 8080
```

### Option 2: Node

```bash
npx serve .
```

Then open:

```text
http://localhost:8080/index.html
```

## Controls

- `W A S D` - Move
- `Mouse` - Look around
- `Left Click` - Shoot
- `Space` - Jump
- `E` - Interact (activate crystals / enter taxi)
- `1` / `2` - Switch weapons

## Gameplay Objective

1. Start from the main menu and choose difficulty.
2. Explore zones and activate all crystals.
3. Survive enemy and turret attacks.
4. Enter the landed taxi when prompted.
5. Escape to complete the mission.

## Difficulty

`game.html` accepts a query parameter:

```text
game.html?difficulty=Easy
game.html?difficulty=Normal
game.html?difficulty=Hard
```

## Troubleshooting

- If nothing loads, make sure you are running a local HTTP server.
- If audio does not start immediately, click once in the page to satisfy browser autoplay policy.
- If controls do not capture the mouse, click the game canvas to lock pointer.

## Notes

This project was developed as a university game project and is suitable for further expansion (save system, wave manager, boss fights, better AI/pathfinding, and UI polish).
