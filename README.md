# Disto Noir

[Enter the city](https://noguerasdesigns.github.io/disto-noir/)

First-person free exploration of a fictional neon city. The playable boundary is 1,609.344 metres on each side. Three.js draws nearby blocks from a deterministic 40 × 40 grid. The street network, alleys and plazas are open to explore. Buildings are exterior scenery.

Walk with WASD or the arrow keys. Hold Shift to sprint. Drag to look or click the scene to capture the mouse. M toggles capture, Escape releases it and P pauses. On touchscreens use the left stick and drag elsewhere to look. Optional rain ambience is synthesized with Web Audio.

Serve locally with `python3 -m http.server 8197` and visit http://localhost:8197. With Chrome installed run `npm ci && npm test` against the server. The crossing test checks all 78 internal street axes using the game collision code.

The illustrated title screen was generated with OpenAI image generation. Fonts are Anton and IBM Plex Mono. Dependency licenses are included.
