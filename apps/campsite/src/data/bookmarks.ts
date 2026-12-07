import { blogPaths } from "../routing/blogPaths";
import type { Bookmark } from "../types/project";
import { growAndSystems } from "./posts/growAndSystems";
import { slugify } from "./slug";

export const bookmarks: Bookmark[] = [
  {
    icon: "images/bookmarks/mynoise.webp",
    label: "myNoise",
    link: "https://mynoise.net/NoiseMachines/campingRainNoiseGenerator.php",
    hint: "A curated sound generation site that's helped me get fixated on things since 2010. Linking straight to the rain on a tent sound, but there's a whole library from coffee shop to binaural beats.",
    color: "#e8762b",
  },
  {
    icon: "images/bookmarks/eyezmaze.png",
    label: "Eyezmaze",
    link: blogPaths.post(slugify(growAndSystems.title)),
    color: "#4a9c2e",
  },
];
