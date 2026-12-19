# Disto Noir

[Explore the city](https://noguerasdesigns.github.io/disto-noir/)

A first-person, one-square-mile noir city built with Three.js. Walk with WASD or arrows. Hold Shift to sprint. Drag to look or click to capture the pointer. M toggles mouse capture. P pauses. Touch controls use the left stick and drag. The top-right minimap stays north-up and rotates its cyan arrow with the camera.

The 1,609.344 m square world uses a deterministic 40 × 40 grid of blocks. The engine assembles dry streets, raised sidewalks, recessed retail bays, towers, trees, vehicles and pedestrians from 3D geometry. Most buildings are exterior scenery. Scallywag Nights venues have walk-through interiors and stationary characters. There are no missions or dialogue. The menu renders the same scene as gameplay. The earlier illustrated title image is retained as project artwork.

Serve locally with `python3 -m http.server 8197` and visit http://localhost:8197. After `npm ci`, run `npm test` with Chrome installed and the server running. Tests cover 78 street crossings, controls and minimap movement. Three.js, Anton and IBM Plex Mono licenses are included.

The neon edition uses [Poly Haven materials and panoramic photography](materials/README.md) on 3D surfaces and behind individual window bays. The distant skyline uses an illustrated environment dome. Approaching a building reveals modeled trim, railings, canopies, drainage pipes and ventilation. Ordinary shop windows use a visual depth effect. Rain and ground reflections remain off.

## Scallywag Nights crossover

Ocho Nights and Club Space sit opposite each other on the first block north of spawn. Scallywag Social Club is one block south. Walk through a venue’s lit doorway to enter. Walk back through the same doorway to return to the street. Enable sound with the speaker icon to hear the club music.

The clubs are Disto Noir adaptations. Businesses use the Scallywag Nights furniture catalog and layouts. Nine original Scallywag Nights character meshes appear across the three clubs in their existing poses. Club audio uses a browser port of the Scallywag Nights generated house music system. Recorded playlist tracks were unavailable in the source branches checked.

Source assets from [Scallywag Nights](https://github.com/noguerasdesigns/scallywag-nights/tree/threejs). The bundled Three.js GLTF loader and Meshopt decoder ship with their upstream licenses.
