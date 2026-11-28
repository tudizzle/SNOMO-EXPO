import { COLORADO_MAP_HEIGHT, COLORADO_MAP_WIDTH, projectColoradoCoordinates } from "@/data/colorado-geography";
import { snowStakeLocations } from "@/data/snow-stake-locations";
import type { SnowStakeCamera } from "@/data/snow-stake-cameras";

/** Spread nearby cameras in screen space, retaining a leader to the resort. */
export function layoutCameraMarkers(cameras: SnowStakeCamera[], width: number, height: number) {
  const placed: { x: number; y: number }[] = [];
  const spacing = 38;
  return cameras.map((camera) => {
    const location = snowStakeLocations[camera.resort];
    const projected = projectColoradoCoordinates(location.longitude, location.latitude);
    const anchorX = projected.x / COLORADO_MAP_WIDTH * width;
    const anchorY = projected.y / COLORADO_MAP_HEIGHT * height;
    let position = { x: anchorX, y: anchorY };
    search: for (let radius = 0; radius <= 240; radius += 12) {
      const steps = radius === 0 ? 1 : Math.ceil(2 * Math.PI * radius / 12);
      for (let step = 0; step < steps; step++) {
        const angle = step / steps * 2 * Math.PI - Math.PI / 2;
        const x = anchorX + Math.cos(angle) * radius;
        const y = anchorY + Math.sin(angle) * radius;
        if (x < 20 || y < 20 || x > width - 20 || y > height - 20) continue;
        if (placed.every((other) => Math.hypot(x - other.x, y - other.y) >= spacing)) {
          position = { x, y };
          break search;
        }
      }
    }
    placed.push(position);
    return { camera, anchorX, anchorY, ...position };
  });
}
