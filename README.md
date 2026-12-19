# Disto Noir

[Play The Midnight Negative](https://noguerasdesigns.github.io/disto-noir/)

A short point-and-click detective game. Pan the alley on narrow screens, inspect five markers and open the notebook to question witnesses. Match a statement to contradictory evidence. Progress saves in the current browser. Sound is optional.

Run locally with `python3 -m http.server 8197` and visit http://localhost:8197. With Chrome installed, run `npm ci && npm test` against the running server.

The illustrated alley was generated for this game with OpenAI image generation. Three.js renders the rain in 3D over the illustration. Web Audio synthesizes the ambience. Fonts are Anton and IBM Plex Mono. Dependency licenses are included.

## PC controls

The default desktop view is first person. Use WASD or the arrow keys to walk. Drag to look, or press M for captured mouse look. Escape releases the cursor. R centers the view toward the hotel. E inspects the nearest clue and N opens the notebook. With the cursor free, click the pavement to walk or click a marker to approach and inspect it. In captured mode click near an object to inspect it. Switch to Illustrated view for the original point-and-click layout. Touch devices start there.

Run `node pc-test.cjs` for the first-person Chrome playthrough.
