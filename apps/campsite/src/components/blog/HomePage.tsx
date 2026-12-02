import { Card, Icon, Link, Tag, Text, Tile } from "@jordanscamp/ds";
import { Link as RouterLink } from "react-router-dom";

import { bookmarks } from "../../data/bookmarks";
import { personalWork, professionalWork, type WorkItem } from "../../data/work";
import { useDocumentId } from "../../prerender/renderTarget";
import { blogPaths } from "../../routing/blogPaths";
import { routes } from "../../routing/navigation";
import type { Bookmark } from "../../types/project";
import { asset } from "../../utils/assetPath";
import { CONTACT_ID } from "./ContactFooter";
import FeedPanel from "./FeedPanel";
import { offsiteLinkProps } from "./offsiteLink";

import shared from "./blog.module.css";
import styles from "./HomePage.module.css";

const CAT_SOURCE = "https://giphy.com/gifs/jinkx-gato-jinx-YfIqRqgD6HxsPTIwfg";

const FOOTNOTE_ID = "home-footnote";

const LEAVE_TITLE = "Leave CatOS for the campsite";

/* The greeting, in two halves because only the tail keeps the colour. Written
   once: the sweep renders the same words a second time, and two copies that
   disagree stop lining up. */
const GREETING_LEAD = "Hello, let's see if we can make your day ";
const GREETING_TAIL = "brighter.";

/**
 * The page CatNav opens on — who I am, what I've built, what I use, and the blog
 * feed down the right. The desktop behind it holds no content of its own, so
 * everything worth reading is reachable from here.
 */
export default function HomePage() {
  const contactAnchor = useDocumentId(CONTACT_ID);
  const footnoteId = useDocumentId(FOOTNOTE_ID);
  return (
    <div className={styles.home}>
      <div className={styles.homeMain}>
        <header className={styles.homeHeader}>
          <div className={styles.masthead}>
            <div className={styles.mastheadTitle}>
              <Text variant="title-1">
                {GREETING_LEAD}
                <span className={styles.brighter}>{GREETING_TAIL}</span>
              </Text>
              {/* Decorative: the moving copy of the heading above. Same words,
                  same type, exactly over it — see `.sweep`. Hidden from the
                  accessibility tree so the greeting is announced once, and not
                  a heading, so the outline still has one. */}
              <div className={styles.sweep} aria-hidden="true">
                <Text variant="title-1" as="div">
                  {GREETING_LEAD}
                  {GREETING_TAIL}
                </Text>
              </div>
            </div>

            <Mascot />
          </div>

          <Text>
            I'm Jordan. I love making people's lives easier and more fun. I also love solving
            complex problems with easy to follow systems.
          </Text>
          <div className={styles.paragraphGap}>
            <Text>
              If it sounds like we'd work well together,{" "}
              <Link href={`#${contactAnchor}`}>let me know</Link>
              <sup className={styles.footnoteRef}>
                <Link href={`#${footnoteId}`} aria-label="Footnote">
                  *
                </Link>
              </sup>
              .
            </Text>
          </div>
          <div className={styles.paragraphGap}>
            <Text>
              I write about whatever I've been fixated on lately. Sometimes it's code. Often it's
              fun things I've learned, or had to write down to make sure I understood. Topics
              include music, physics, and nostalgic Flash game mechanics that inspired me.
            </Text>
          </div>
          <div className={styles.footnote}>
            <Text variant="body-sm" tone="muted" id={footnoteId}>
              {/* Decorative: it ties the note to the marker above, which the link
                  already names for a screen reader. */}
              <span aria-hidden="true">*</span> or if you just fancy a break, <EscapeHatch /> and be
              immersed in the great outdoors.
            </Text>
          </div>
        </header>

        <section className={styles.homeSection}>
          <Text variant="title-3" as="h2">
            Things I'm working on
          </Text>
          <div className={styles.workGrid}>
            <WorkColumn heading="Personal" items={personalWork} />
            <WorkColumn heading="Professional" items={professionalWork} />
          </div>
          <footer className={styles.workMore}>
            <Link render={<RouterLink to={blogPaths.cv} />}>
              <Text variant="body-sm" as="span">
                <strong>See my full CV →</strong>
              </Text>
            </Link>
          </footer>
        </section>

        <section className={styles.homeSection}>
          <Text variant="title-3" as="h2">
            Things I think are cool
          </Text>
          <ul className={styles.toolGrid}>
            {bookmarks.map((bookmark) => (
              <ToolCard key={bookmark.label} bookmark={bookmark} />
            ))}
          </ul>
        </section>
      </div>

      <aside className={styles.homeFeed}>
        <FeedPanel />
      </aside>
    </div>
  );
}

/**
 * The way out, named after whichever control the visitor actually has: a laptop
 * has an Esc key, a phone has the menu bar's button. Swapped on `pointer`, not
 * on width — a narrow window on a desktop still has a keyboard — and in CSS
 * rather than from `isMobile`, because this page is prerendered and a JS answer
 * would ship the wrong branch in the static HTML.
 *
 * Both are the same link, since Esc and Touch grass both end at the campsite.
 */
function EscapeHatch() {
  return (
    <>
      <span className={styles.ifKeyboard}>
        hit{" "}
        <RouterLink to={routes.tent} className={styles.keyLink} title={LEAVE_TITLE}>
          <kbd className={styles.key}>Esc</kbd>
        </RouterLink>{" "}
        a few times
      </span>
      <span className={styles.ifTouch}>
        tap{" "}
        <RouterLink to={routes.tent} className={styles.keyLink} title={LEAVE_TITLE}>
          <span className={styles.key}>
            <Icon name="door-arrow" size="sm" /> Touch grass
          </span>
        </RouterLink>
      </span>
    </>
  );
}

/**
 * Art that happens to look a lot like Smittens rather than a picture of him, so
 * the credit is load-bearing. Reduced motion gets a different file, not a rule:
 * CSS cannot pause a GIF.
 */
function Mascot() {
  return (
    <figure className={styles.mascot}>
      <picture>
        <source
          srcSet={asset("images/pixel-cat-still.webp")}
          media="(prefers-reduced-motion: reduce)"
        />
        <img
          className={styles.mascotFrame}
          src={asset("images/pixel-cat.gif")}
          alt="A pixel-art tuxedo cat, sitting upright and flicking its tail"
          width={128}
          height={128}
        />
      </picture>
      <figcaption>
        <Text variant="label" tone="muted" as="span">
          cat by{" "}
          <Link href={CAT_SOURCE} target="_blank" rel="noopener noreferrer">
            @victorbasso
          </Link>
        </Text>
      </figcaption>
    </figure>
  );
}

/** One of the two stacks. Its own heading, so the column is announced as a group. */
function WorkColumn({ heading, items }: { heading: string; items: WorkItem[] }) {
  return (
    <div className={styles.workColumn}>
      <Text variant="title-4" as="h3">
        {heading}
      </Text>
      <ul className={styles.sectionBody}>
        {items.map((item) => (
          <WorkRow key={item.title} item={item} />
        ))}
      </ul>
    </div>
  );
}

function useWorkHref({ to, anchor }: WorkItem): string {
  const id = useDocumentId(anchor ?? "");
  return anchor ? `${to}#${id}` : to;
}

function WorkRow({ item }: { item: WorkItem }) {
  const href = useWorkHref(item);
  return (
    <li>
      <Card render={<RouterLink to={href} />} padding="sm">
        <div className={styles.row}>
          <Tile
            label={item.title}
            color={item.color}
            size="md"
            icon={item.icon && asset(item.icon)}
            glyph={item.glyph}
          />
          <div className={styles.rowBody}>
            <Text variant="title-4" as="h4">
              {item.title}
            </Text>
            {item.tags.length > 0 && (
              <ul className={shared.rowTags}>
                {item.tags.map((tag) => (
                  <li key={tag}>
                    <Tag>{tag}</Tag>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Card>
    </li>
  );
}

function ToolCard({ bookmark }: { bookmark: Bookmark }) {
  const { link, hint } = bookmark;
  const anchor = link.startsWith("/") ? (
    <RouterLink to={link} title={hint} />
  ) : (
    <a href={link} title={hint} {...offsiteLinkProps(link)} />
  );
  return (
    <li>
      <Card render={anchor} tone="sunken" padding="sm">
        <div className={styles.toolCard}>
          <Tile
            label={bookmark.label}
            color={bookmark.color}
            size="sm"
            icon={asset(bookmark.icon)}
          />
          <Text variant="body-sm" as="span">
            <strong>{bookmark.label}</strong>
          </Text>
        </div>
      </Card>
    </li>
  );
}
