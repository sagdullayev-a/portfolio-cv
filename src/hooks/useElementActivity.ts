import { RefObject, useEffect, useState } from "react";

// A hidden tab or an offscreen scene must not keep a renderer running.
export default function useElementActivity(ref: RefObject<HTMLElement | null>, enabled = true) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element) {
      setActive(false);
      return;
    }
    let intersecting = false;
    const update = () => setActive(intersecting && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting && entry.intersectionRatio >= 0.01;
      update();
    }, { threshold: 0.01 });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref, enabled]);
  return enabled && active;
}
