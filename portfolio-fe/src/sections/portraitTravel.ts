export const portraitAssets = {
  front: "/osama-about-high-res.webp",
  side: "/osama-portrait-side-reference.webp",
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ease = (value: number) => {
  const progress = clamp(value);
  return progress * progress * (3 - 2 * progress);
};

export function connectPortraitTravel(story: HTMLElement, schedule: () => void) {
  const front = story.querySelector<HTMLImageElement>("[data-portrait-start]");
  const side = story.querySelector<HTMLImageElement>("[data-portrait-end]");
  const traveler = story.querySelector<HTMLElement>(".portrait-travel");
  const [frontFrame, sideFrame] = traveler?.querySelectorAll("img") ?? [];
  if (!front || !side || !traveler || !frontFrame || !sideFrame) return;

  let active = true;
  let ready = false;
  void Promise.all([frontFrame.decode(), sideFrame.decode()]).then(() => {
    if (!active) return;
    ready = true;
    schedule();
  }).catch(() => {
    // Both sections still have their static portraits if a transition frame fails to load.
  });

  return {
    paint() {
      if (!ready) return;
      const track = story.getBoundingClientRect();
      const start = front.getBoundingClientRect();
      const end = side.getBoundingClientRect();
      if (!start.width || !end.width) return;

      const landing = end.top - track.top + end.height / 2 - window.innerHeight * .56;
      const progress = clamp(-track.top / Math.max(1, landing));
      const state = progress <= 0 ? "front" : progress >= 1 ? "side" : "moving";
      if (story.dataset.portrait !== state) story.dataset.portrait = state;
      if (state !== "moving") return;

      const x = start.left - track.left + (end.left - start.left) * progress;
      const y = start.top - track.top + (end.top - start.top) * progress;
      const scale = 1 + (end.width / start.width - 1) * progress;
      const profile = ease((progress - .32) / .38);

      traveler.style.width = `${start.width}px`;
      traveler.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
      frontFrame.style.opacity = String(1 - profile);
      sideFrame.style.opacity = String(profile);
    },
    disconnect() {
      active = false;
      delete story.dataset.portrait;
    },
  };
}
