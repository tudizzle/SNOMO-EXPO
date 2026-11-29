import { SiteHeader } from "@/components/site-header";
import { Container } from "@/components/ui/Container";
import { createPageMetadata } from "@/lib/seo";
import { SnowStakePanorama } from "./snow-stake-panorama";
import { SnowStakeTopoMap } from "./snow-stake-topo-map";
import styles from "./snow-stakes.module.css";

export const metadata = createPageMetadata({
  title: "Colorado Snow Stake Cams | Colorado Snomo Expo",
  description:
    "Explore Colorado snow-stake cameras along a south-to-north mountain skyline or on a topographic map of the Rockies. Choose a resort for a current camera preview.",
  path: "/snow-stakes",
});

export default function SnowStakesPage() {
  return (
    <main className={styles.page}>
      <SiteHeader />
      <Container width="wide">
        <header className={styles.heading}>
          <p className="ui-eyebrow">Eyes on the mountains</p>
          <h1>Colorado Snow Stake Cams</h1>
          <p className={styles.intro}>
            Follow the Rockies from south to north. Choose a snowflake to check the snow.
          </p>
        </header>
        <SnowStakePanorama />
        <SnowStakeTopoMap />
        <details className={styles.notes}>
          <summary>About these cameras</summary>
          <p>
            Cameras are provided by the resorts and their camera partners. Some
            are live video; others are periodically updated images.
            Images refresh here every minute, but each resort controls when its
            camera captures a new frame. Check the timestamp in the camera view.
          </p>
          <p>
            Stakes are cleared at different times, so depths aren’t directly
            comparable between resorts. Feeds may be dark, offline, or unavailable
            seasonally. If a preview doesn’t play, use its resort camera link.
            Only public snow-stake views are included; some ski areas don’t publish one.
          </p>
          <p>Resort positions and skyline ordering use approximate coordinates from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>. The silhouette is an illustration, not a measured terrain profile. Map markers show resort proximity rather than exact snow-stake locations.</p>
        </details>
      </Container>
    </main>
  );
}
