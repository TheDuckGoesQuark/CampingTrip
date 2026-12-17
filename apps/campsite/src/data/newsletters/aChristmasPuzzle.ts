import type { Issue } from "../../types/newsletter";
import { growAndSystems } from "../posts/growAndSystems";

export const aChristmasPuzzle: Issue = {
  subject: "A Christmas puzzle, exhaustively verified",
  date: "2026-12-17",
  draft: true,
  note: [
    "Hello again! I promised you'd hear from me the next time I had a thought worth your time. It took a Flash game from my childhood to get there.",
    "This one starts with GROW Cube and a rainy Scottish summer, and ends with the TypeScript compiler checking every world a game can reach. In between is how I keep AI from adding unintended features: define the states, constrain the moves, and prove the bad ones can't happen.",
    "There's a Christmas bonus at the bottom too: a camping puzzle with exactly one best order. Have fun, and happy holidays!",
  ],
  posts: [growAndSystems],
};
