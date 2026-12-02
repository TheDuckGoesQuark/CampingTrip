import { Island } from "../../components/blog/Island";
import { offsiteLinkProps } from "../../components/blog/offsiteLink";
import { FALLBACK } from "../../components/camp/strings";
import type { Post } from "../../types/post";
import { asset } from "../../utils/assetPath";

const EYEZMAZE_URL = "https://www.eyezmaze.com/";

const loadCampGame = () => import("../../components/camp/CampGame");

export const growAndSystems: Post = {
  title: "GROW, and the games that taught me systems",
  date: "2026-12-02",
  standfirst: "A windmill does nothing until you add a river three clicks later.",
  tags: ["creative", "art", "fun"],
  body: (
    <>
      <figure className="grow-banner">
        <img
          src={asset("images/eyezmaze/grow-cube.webp")}
          alt="GROW Cube four turns in: a brick cube with a pipe, a pond and a tiny figure on it, above a grid of item panels numbered in the order they were clicked."
          width={460}
          height={540}
        />
        <img
          className="grow-banner-logo"
          src={asset("images/bookmarks/eyezmaze.png")}
          alt="The Eyezmaze logo"
          width={152}
          height={152}
        />
        <img
          src={asset("images/eyezmaze/grow-rpg.webp")}
          alt="GROW RPG four turns in: a small knight stands beneath a green planet growing a forest, water and a tower, with a demon waiting on top."
          width={480}
          height={628}
        />
        <figcaption>
          GROW Cube and GROW RPG, from{" "}
          <a href={EYEZMAZE_URL} {...offsiteLinkProps(EYEZMAZE_URL)}>
            eyezmaze.com
          </a>
          .
        </figcaption>
      </figure>
      <p>
        There is no tutorial. No score. You click items onto a scene one at a time and the order is
        everything, because each one interacts with what came before it. Place a windmill early and
        nothing happens. Add a river three clicks later and suddenly it's pumping water uphill and
        the whole landscape reorganises around it.
      </p>
      <p>
        GROW games are tiny Flash puzzles from Japanese developer On (
        <a href={EYEZMAZE_URL} {...offsiteLinkProps(EYEZMAZE_URL)}>
          Eyezmaze
        </a>
        ) where you click items one at a time onto a scene: a world, a tower, a valley. Each item
        interacts with the others, evolving and levelling up depending on what came before it. Just
        a quiet, charming world that rewards curiosity and punishes nothing. You just try again.
      </p>
      <p>
        I have thought about that feedback loop more or less constantly since I was a teenager, and
        I only recently worked out why: it is the cleanest lesson in systems thinking I have ever
        been handed, and it arrived wrapped in something with absolutely no stakes.
      </p>
      <p>
        The GROW games were made by a single person: On Nakayama, who has been quietly making these
        tiny worlds since the early 2000s. In 2019 he crowdfunded his own heart surgery, survived
        it, and kept making games.
      </p>
      <p>The game that taught me things connect.</p>
      <Island
        load={loadCampGame}
        fallback={
          <p>
            <em>{FALLBACK}</em>
          </p>
        }
      />
    </>
  ),
};
