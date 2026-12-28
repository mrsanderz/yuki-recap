# Credits

The [MIT licence](LICENSE) covers the code only. What is listed here keeps its own licence, also where it is packed into `art.js`, `pixel.js`, `pixel-tc.js`, `pixel-jp.js`, `terrain.js`, `resorts.js` and `japan.js`.

## Riders on the cards

The four riders are illustrations reworked from photos published under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), found through the [Open Images Dataset](https://storage.googleapis.com/openimages/web/index.html). Changes made: background, brand names and small details removed, enlarged, smoothed, tones flattened, colours shifted. The photographers and the people in the photos have nothing to do with this project and do not endorse it.

| Picture | Photo | Photographer |
|---|---|---|
| Skier, cover | [Downhill](https://www.flickr.com/photos/fortcarson/10875572806) | Fort Carson |
| Skier, top speed | [Gliding On Thin Air](https://www.flickr.com/photos/dolfindans/95964348) | Brian Robinson |
| Snowboarder, cover | [Tim in half pipe](https://www.flickr.com/photos/aribakker/537969144) | Ari Bakker |
| Snowboarder, top speed | [Snow sports](https://www.flickr.com/photos/bortescristian/6859284833) | Cristian Bortes |

The pixel riders (`tools/pixel/art`) were made with an image generator (Google Gemini) for this project and cut out by `tools/pixel/take.py`. The other pixel pictures are drawn by `tools/pixel/scenes.py`.

## Landscapes and gear

Rendered for this project in Blender; the scripts are in `tools/art`. Mt. Fuji, the Hakuba range, the relief of Japan and the mountains under your tracks (`terrain.js`) use elevation data from [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/), which combines public sources listed in its [attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

## Data and fonts

- Ski area locations: © OpenStreetMap contributors, ODbL, via Overture Maps (`resorts.js`, and the names and positions in `terrain.js`)
- Prefecture outlines: Natural Earth, public domain
- Fonts: Anton, Noto Sans TC, Noto Sans JP, SIL Open Font License
- Pixel font: [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font) 12px by TakWolf, with parts from Ark Pixel, Cubic 11 and Galmuri, SIL Open Font License; a selection of its characters is in `pixel-tc.js` and `pixel-jp.js`, all licences in [fonts/pixel-OFL.txt](fonts/pixel-OFL.txt)
