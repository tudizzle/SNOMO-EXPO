# Colorado snow-stake cameras

Route: /snow-stakes. Sources checked November 28, 2026.

The map contains 25 public snow-stake views at 22 named ski areas. Twenty-four feeds passed the initial availability check; Echo Mountain's official player was unavailable and its preview is clearly labeled with an official source link. The camera sources were extracted from official resort pages or their directly linked camera providers. Refreshing images use public snapshot endpoints; live video uses the resort's published player. No camera imagery is copied into this repository.

## Map and interaction

Each camera view has its own snowflake button. Hover or keyboard focus selects a preview in a separate panel to the right of the state. The selection remains visible while moving from a marker to the panel, until another camera is selected or Close/Escape dismisses it. The panel contains the camera feed and official resort link. At viewport widths of 1000px or less, the panel is placed below the map in normal document flow. It never overlays camera markers, including when zoomed. Clicking a snowflake on small screens scrolls the panel into view. Keyboard activation moves focus to its close button; Close or Escape restores focus to the selected snowflake. Search and region filters narrow the snowflakes on the map. Zoom controls enlarge the map, which can then be scrolled horizontally and vertically.

Locations in src/data/snow-stake-locations.ts are OpenStreetMap ski-area polygon bounding-box centers checked November 28, 2026. The per-resort feature URLs are retained there. These are approximate resort locations, not surveyed snow-stake camera coordinates. Multiple cameras at a resort share its coordinates. Nearby snowflakes are spaced apart in screen pixels with leader lines to the original location. The map notes this approximation and displays © OpenStreetMap contributors attribution under the ODbL 1.0 license.

The state outline and all 64 county outlines in src/data/colorado-geography.ts are from pinned us-atlas 3.0.1, derived from U.S. Census Bureau cartographic boundaries. The original ISC license is preserved in that file. Geometry is projected locally using a centered equirectangular projection with longitude corrected at 39° N. No map service, API key, or new runtime dependency is required.

## Feed behavior

- Image requests refresh every 60 seconds while auto-refresh is enabled and the page is visible. The upstream capture interval may be slower. No fetch time is represented as a capture time.
- The Refresh preview button reloads the active image or live player. Turning off auto-refresh pauses image requests; live players retain their native playback controls.
- Only the selected preview mounts media. Closing or changing the preview unmounts the previous feed. Offscreen previews and media in hidden tabs also unmount.
- Each preview retains its official source link independently of camera availability. Failed images show an unavailable message and retry on the next refresh.
- Images use object-fit: contain so rulers, time stamps, and attribution are not cropped.
- Streams and snapshots can change, go offline, or impose embedding restrictions. Playback is controlled by the provider.

## Sources

| Resort | View | Official source | Preview |
| --- | --- | --- | --- |
| Arapahoe Basin | Snow stake | [Resort page](https://www.arapahoebasin.com/mountain-cams/) | [Snapshot](https://watch.hdrelay.io/api/public/poster/cam_arapahoe_basin_snow_stake_camera_1790623452872) |
| Aspen Highlands | Snow stake | [Resort page](https://www.aspensnowmass.com/four-mountains/aspen-highlands/mountain-cams/highlands-snow-stake) | [Snapshot](https://g3.ipcamlive.com/player/snapshot.php?alias=5fb419457d74f) |
| Aspen Mountain | Snow stake | [Resort page](https://www.aspensnowmass.com/four-mountains/aspen-mountain/mountain-cams/aspen-mountain-snow-stake) | [Snapshot](https://g1.ipcamlive.com/player/snapshot.php?alias=5c8193f8ba576) |
| Beaver Creek | Snow stake | [Resort page](https://www.beavercreek.com/the-mountain/mountain-conditions/mountain-cams.aspx) | [Snapshot](https://player.brownrice.com/snapshot/bcsnowstake2) |
| Breckenridge | Peak 8 snow stake | [Resort page](https://www.breckenridge.com/the-mountain/mountain-conditions/mountain-cams.aspx) | [Snapshot](https://cache.snow.com/Mtncams/BreckSnowStake.jpg) |
| Buttermilk | Snow stake | [Resort page](https://www.aspensnowmass.com/four-mountains/buttermilk/mountain-cams/buttermilk-snow-stake) | [Snapshot](https://g1.ipcamlive.com/player/snapshot.php?alias=613a4e47724d8) |
| Copper Mountain | Snow stake | [Resort page](https://www.coppercolorado.com/the-mountain/webcams/) | [Snapshot](https://img.hdrelay.com/frames/fb469125-f1f3-459f-aeb4-98cb674e395f/default/last.jpg) |
| Crested Butte | Official snow stake | [Resort page](https://www.skicb.com/the-mountain/mountain-conditions/mountain-cams.aspx) | [Snapshot](https://player.brownrice.com/snapshot/crestedbuttesnowstake) |
| Crested Butte | Pow Cam | [Resort page](https://www.skicb.com/the-mountain/mountain-conditions/mountain-cams.aspx) | [Snapshot](https://player.brownrice.com/snapshot/crestedbuttepow) |
| Echo Mountain | Snow stake | [Resort page](https://echomtn.com/mountain-conditions) | Unavailable: official player gFSvN0XiQlM has ended. Preview links to resort. |
| Eldora | Snow stake | [Resort page](https://www.eldora.com/the-mountain/current-conditions/webcams/) | [Snapshot](https://watch.hdrelay.io/api/public/poster/cam_eldora___snow_stake_1792456287972) |
| Keystone | North Peak snow stake | [Resort page](https://www.keystoneresort.com/the-mountain/mountain-conditions/mountain-cams.aspx) | [Snapshot](https://cache.snow.com/Mtncams/KeySnowStake.jpg) |
| Loveland | Snow stake | [Resort page](https://skiloveland.com/webcams/) | [Snapshot](https://cams.skiloveland.com/snowcam/snowcam.jpg) |
| Monarch Mountain | Powder Cam | [Resort page](https://skimonarch.com/conditions/cams/) | [Snapshot](https://webcam.io/webcams/z7Arw9/latest.jpg) |
| Monarch Mountain | Storm Cam | [Resort page](https://skimonarch.com/conditions/cams/) | [Snapshot](https://webcam.io/webcams/9RmqeM/latest.jpg) |
| Powderhorn | Snow stake | [Resort page](https://www.powderhorn.com/webcams/) | [Snapshot](https://b16.hdrelay.com/camera/635ff973ec60cc4e98eca6ec/snapshot) |
| Purgatory | Snow stake | [Resort page](https://www.purgatory.ski/mountain/weather-conditions-webcams/) | [Snapshot](https://player.brownrice.com/snapshot/purgatorysnowstake1) |
| Ski Cooper | Snow stake | [Resort page](https://www.skicooper.com/weather-webcams/) | [Player](https://skicooper.com:8443/stake/) |
| Snowmass | Snow stake | [Resort page](https://www.aspensnowmass.com/four-mountains/snowmass/mountain-cams/snow-stake-time-lapse) | [Snapshot](https://g1.ipcamlive.com/player/snapshot.php?alias=5c6d8ba5a8388) |
| Steamboat | Mid-mountain snow stake | [Resort page](https://www.steamboat.com/the-mountain/live-cams) | [Player](https://www.youtube.com/embed/lKc9xwndUK4?autoplay=1&mute=1) |
| Steamboat | Summit snow stake | [Resort page](https://www.steamboat.com/the-mountain/live-cams) | [Player](https://www.youtube.com/embed/Vz_BJ5NJOM0?autoplay=1&mute=1) |
| Sunlight Mountain | Snow stake | [Resort page](https://sunlightmtn.com/explore/mountain-status/) | [Snapshot](https://g1.ipcamlive.com/player/snapshot.php?alias=sunlightsnowstake) |
| Telluride | Prospect Basin Pow Cam | [Resort page](https://tellurideskiresort.com/webcams/) | [Snapshot](https://g1.ipcamlive.com/player/snapshot.php?alias=powcam) |
| Vail | Snow Stake Summit | [Resort page](https://www.vail.com/the-mountain/mountain-conditions/mountain-cams.aspx) | [Snapshot](https://player.brownrice.com/snapshot/vailsnowsummit) |
| Winter Park | Snow stake | [Resort page](https://www.winterparkresort.com/the-mountain/mountain-cams) | [Player](https://camstreamer.com/embed/mXhcYGDptt4PPiSEJVwxPNmUZjj1CNAjSkrBdj3s) |

## Verification and maintenance

Public image endpoints were checked for successful image responses. The Steamboat video IDs were checked against official channel/player metadata for live and embeddable status; the old summit video 8w4tZE2k7AE had ended, so the currently live Vz_BJ5NJOM0 is used. Winter Park's published Camstreamer URL is used to preserve its upstream redirect when YouTube IDs change. Echo's current player came from the official Snow Stake Cam section. Ski Cooper's official player uses HTTPS port 8443, which some visitor networks may block.

Copper uses last.jpg, its current frame; after.jpg is an archived pre-clear image and must not be substituted. Monarch's two latest.jpg endpoints come from its official webcam.io widgets. Powderhorn's third HDRelay player (635ff9a10993474e9481957b) maps to the snow-stake camera 635ff973ec60cc4e98eca6ec. Brownrice snapshots are the og:image endpoints on the resort-linked player pages. Aspen, Telluride, and Sunlight snapshots are public IPCamLive camera endpoints for the aliases in the official embeds.

Recheck source pages before replacing an expired or unavailable feed. YouTube video IDs and provider camera identifiers can change. Never substitute a scenic camera or a stock image for a snow stake.

## Coverage limits

A public snow-stake camera was not verified for Wolf Creek, Granby Ranch, Hesperus, Silverton, Kendall Mountain, or Howelsen Hill. Wolf Creek's official webcams directory lists base, summit, and lift-line views; Granby Ranch and Hesperus publish general mountain views. These areas are excluded rather than presenting a scenic camera as a stake. This is not proof that an unlisted camera does not exist. Add other resorts only after verifying an actual public snow-stake source.
