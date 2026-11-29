import { snowStakeCameras, type SnowStakeCamera } from "./snow-stake-cameras";
import { snowStakeLocations } from "./snow-stake-locations";

export type SnowStakeResort = {
  name: string;
  latitude: number;
  longitude: number;
  cameras: SnowStakeCamera[];
};

/** Approximate resort positions; latitude also gives the skyline's south–north order. */
export const snowStakeResorts: SnowStakeResort[] = [...new Set(snowStakeCameras.map((camera) => camera.resort))]
  .sort((a, b) => snowStakeLocations[a].latitude - snowStakeLocations[b].latitude || a.localeCompare(b))
  .map((name) => ({
    name,
    latitude: snowStakeLocations[name].latitude,
    longitude: snowStakeLocations[name].longitude,
    cameras: snowStakeCameras.filter((camera) => camera.resort === name),
  }));
