export type SnowStakeCamera = {
  id: string;
  resort: string;
  name: string;
  region: string;
  sourceUrl: string;
  previewLabel: string;
  preview: { kind: "image" | "embed" | "unavailable"; src: string };
  note?: string;
};

// Public resort sources checked 2026-11-28; Wolf Creek added 2026-11-29.
// See docs/SNOW_STAKE_CAMERAS.md for provenance and coverage limits.
export const snowStakeCameras: SnowStakeCamera[] = [
  {
    id: "arapahoe-basin", resort: "Arapahoe Basin", name: "Snow stake", region: "Summit County",
    sourceUrl: "https://www.arapahoebasin.com/mountain-cams/",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://watch.hdrelay.io/api/public/poster/cam_arapahoe_basin_snow_stake_camera_1790623452872" },
  },
  {
    id: "aspen-highlands", resort: "Aspen Highlands", name: "Snow stake", region: "Central Mountains",
    sourceUrl: "https://www.aspensnowmass.com/four-mountains/aspen-highlands/mountain-cams/highlands-snow-stake",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://g3.ipcamlive.com/player/snapshot.php?alias=5fb419457d74f" },
  },
  {
    id: "aspen-mountain", resort: "Aspen Mountain", name: "Snow stake", region: "Central Mountains",
    sourceUrl: "https://www.aspensnowmass.com/four-mountains/aspen-mountain/mountain-cams/aspen-mountain-snow-stake",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://g1.ipcamlive.com/player/snapshot.php?alias=5c8193f8ba576" },
  },
  {
    id: "beaver-creek", resort: "Beaver Creek", name: "Snow stake", region: "Central Mountains",
    sourceUrl: "https://www.beavercreek.com/the-mountain/mountain-conditions/mountain-cams.aspx",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://player.brownrice.com/snapshot/bcsnowstake2" },
  },
  {
    id: "breckenridge", resort: "Breckenridge", name: "Peak 8 snow stake", region: "Summit County",
    sourceUrl: "https://www.breckenridge.com/the-mountain/mountain-conditions/mountain-cams.aspx",
    previewLabel: "Camera image · resort updates every 5 minutes",
    preview: { kind: "image", src: "https://cache.snow.com/Mtncams/BreckSnowStake.jpg" },
  },
  {
    id: "buttermilk", resort: "Buttermilk", name: "Snow stake", region: "Central Mountains",
    sourceUrl: "https://www.aspensnowmass.com/four-mountains/buttermilk/mountain-cams/buttermilk-snow-stake",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://g1.ipcamlive.com/player/snapshot.php?alias=613a4e47724d8" },
  },
  {
    id: "copper-mountain", resort: "Copper Mountain", name: "Snow stake", region: "Summit County",
    sourceUrl: "https://www.coppercolorado.com/the-mountain/webcams/",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://img.hdrelay.com/frames/fb469125-f1f3-459f-aeb4-98cb674e395f/default/last.jpg" },
  },
  {
    id: "crested-butte-official", resort: "Crested Butte", name: "Official snow stake", region: "Central Mountains",
    sourceUrl: "https://www.skicb.com/the-mountain/mountain-conditions/mountain-cams.aspx",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://player.brownrice.com/snapshot/crestedbuttesnowstake" },
    note: "Cleared daily at 5:45 AM Mountain Time.",
  },
  {
    id: "crested-butte-pow", resort: "Crested Butte", name: "Pow Cam", region: "Central Mountains",
    sourceUrl: "https://www.skicb.com/the-mountain/mountain-conditions/mountain-cams.aspx",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://player.brownrice.com/snapshot/crestedbuttepow" },
    note: "Cleared daily at 4 PM Mountain Time.",
  },
  {
    id: "echo-mountain", resort: "Echo Mountain", name: "Snow stake", region: "Front Range",
    sourceUrl: "https://echomtn.com/mountain-conditions",
    previewLabel: "Resort feed currently unavailable",
    preview: { kind: "unavailable", src: "https://www.youtube.com/embed/gFSvN0XiQlM" },
    note: "The resort’s published player was offline when checked. Visit the resort for updates.",
  },
  {
    id: "eldora", resort: "Eldora", name: "Snow stake", region: "Front Range",
    sourceUrl: "https://www.eldora.com/the-mountain/current-conditions/webcams/",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://watch.hdrelay.io/api/public/poster/cam_eldora___snow_stake_1792456287972" },
  },
  {
    id: "keystone", resort: "Keystone", name: "North Peak snow stake", region: "Summit County",
    sourceUrl: "https://www.keystoneresort.com/the-mountain/mountain-conditions/mountain-cams.aspx",
    previewLabel: "Camera image · resort updates every 5 minutes",
    preview: { kind: "image", src: "https://cache.snow.com/Mtncams/KeySnowStake.jpg" },
  },
  {
    id: "loveland", resort: "Loveland", name: "Snow stake", region: "Front Range",
    sourceUrl: "https://skiloveland.com/webcams/",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://cams.skiloveland.com/snowcam/snowcam.jpg" },
  },
  {
    id: "monarch-powder", resort: "Monarch Mountain", name: "Powder Cam", region: "Central Mountains",
    sourceUrl: "https://skimonarch.com/conditions/cams/",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://webcam.io/webcams/z7Arw9/latest.jpg" },
    note: "Cleared daily at 5:30 AM Mountain Time.",
  },
  {
    id: "monarch-storm", resort: "Monarch Mountain", name: "Storm Cam", region: "Central Mountains",
    sourceUrl: "https://skimonarch.com/conditions/cams/",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://webcam.io/webcams/9RmqeM/latest.jpg" },
    note: "Cleared after each storm.",
  },
  {
    id: "powderhorn", resort: "Powderhorn", name: "Snow stake", region: "Western Slope",
    sourceUrl: "https://www.powderhorn.com/webcams/",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://b16.hdrelay.com/camera/635ff973ec60cc4e98eca6ec/snapshot" },
  },
  {
    id: "purgatory", resort: "Purgatory", name: "Snow stake", region: "Southwest",
    sourceUrl: "https://www.purgatory.ski/mountain/weather-conditions-webcams/",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://player.brownrice.com/snapshot/purgatorysnowstake1" },
    note: "Unofficial stake; the resort measures reported snowfall elsewhere.",
  },
  {
    id: "ski-cooper", resort: "Ski Cooper", name: "Snow stake", region: "Central Mountains",
    sourceUrl: "https://www.skicooper.com/weather-webcams/",
    previewLabel: "Live camera player",
    preview: { kind: "embed", src: "https://skicooper.com:8443/stake/" },
  },
  {
    id: "snowmass", resort: "Snowmass", name: "Snow stake", region: "Central Mountains",
    sourceUrl: "https://www.aspensnowmass.com/four-mountains/snowmass/mountain-cams/snow-stake-time-lapse",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://g1.ipcamlive.com/player/snapshot.php?alias=5c6d8ba5a8388" },
    note: "24-hour shelf cleared at 4 PM Mountain Time; storm shelf resets separately.",
  },
  {
    id: "steamboat-summit", resort: "Steamboat", name: "Summit snow stake", region: "Northern Mountains",
    sourceUrl: "https://www.steamboat.com/the-mountain/live-cams",
    previewLabel: "Live camera player",
    preview: { kind: "embed", src: "https://www.youtube.com/embed/Vz_BJ5NJOM0?autoplay=1&mute=1" },
  },
  {
    id: "sunlight", resort: "Sunlight Mountain", name: "Snow stake", region: "Western Slope",
    sourceUrl: "https://sunlightmtn.com/explore/mountain-status/",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://g1.ipcamlive.com/player/snapshot.php?alias=sunlightsnowstake" },
    note: "Right shelf: 24 hours, cleared at 4 PM Mountain Time. Left shelf: storm total.",
  },
  {
    id: "telluride", resort: "Telluride", name: "Prospect Basin Pow Cam", region: "Southwest",
    sourceUrl: "https://tellurideskiresort.com/webcams/",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://g1.ipcamlive.com/player/snapshot.php?alias=powcam" },
  },
  {
    id: "vail", resort: "Vail", name: "Snow Stake Summit", region: "Central Mountains",
    sourceUrl: "https://www.vail.com/the-mountain/mountain-conditions/mountain-cams.aspx",
    previewLabel: "Camera image · refreshes every minute",
    preview: { kind: "image", src: "https://player.brownrice.com/snapshot/vailsnowsummit" },
  },
  {
    id: "winter-park", resort: "Winter Park", name: "Snow stake", region: "Northern Mountains",
    sourceUrl: "https://www.winterparkresort.com/the-mountain/mountain-cams",
    previewLabel: "Live camera player",
    preview: { kind: "embed", src: "https://camstreamer.com/embed/mXhcYGDptt4PPiSEJVwxPNmUZjj1CNAjSkrBdj3s" },
  },
  {
    id: "wolf-creek-base", resort: "Wolf Creek", name: "Base area webcam", region: "Southwest",
    sourceUrl: "https://wolfcreekski.com/webcams/",
    previewLabel: "Live camera player",
    preview: { kind: "embed", src: "https://player.brownrice.com/embed/wolfcreektreasure" },
    note: "Looks west across the base area from the bottom of Treasure Stoke.",
  },
];
