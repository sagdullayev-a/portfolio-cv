import { useEffect, useState } from "react";

export default function HeroArtwork({ live }: { live: boolean }) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!live) setLoaded(false);
  }, [live]);
  return <>
    <img src="/assets/hero-poster.webp" alt="" width="1440" height="900"
      className="absolute inset-0 w-full h-full object-cover" fetchPriority="high"
      style={{ opacity: live && loaded ? 0 : 1 }} />
    {live && <iframe
      src="https://my.spline.design/interactiveaiwebsite-Khl7eAw5ScnSq53JnqIW0APA/"
      title="Interactive 3D Hero Scene" width="100%" height="100%"
      className="absolute inset-0 w-full h-full border-none bg-transparent transition-opacity duration-500"
      style={{ opacity: loaded ? 1 : 0 }} allow="autoplay; fullscreen"
      onLoad={() => setLoaded(true)}
    />}
  </>;
}
