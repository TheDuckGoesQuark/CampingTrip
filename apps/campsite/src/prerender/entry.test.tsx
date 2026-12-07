import { existsSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { cv } from "../data/cv";
import { posts, published } from "../data/posts";
import { slugify } from "../data/slug";
import { blogPaths } from "../routing/blogPaths";
import { blogUrls, feedEntries, render, renderLanding } from "./entry";

function jsonLdOf(head: string) {
  const script = /<script type="application\/ld\+json">(.+?)<\/script>/.exec(head);
  if (!script) throw new Error("no JSON-LD in the head");
  return JSON.parse(script[1]);
}

describe("prerender entry", () => {
  it("renders every blog URL to a page with its own head", () => {
    for (const url of blogUrls()) {
      const page = render(url);
      expect(page, url).not.toBeNull();
      expect(page!.html, url).toContain('<main id="reader">');
      expect(page!.head, url).toContain(
        `<link rel="canonical" href="https://jordanscamp.site${url}" />`,
      );
      expect(page!.head, url).toMatch(/<title>.+<\/title>/);
    }
  });

  it("gives a post an article head with its standfirst as the description", () => {
    const page = render("/blog/posts/what-vibe-coding-actually-changed.html")!;
    expect(page.head).toContain('<meta property="og:type" content="article" />');
    expect(page.head).toContain(
      '<meta name="description" content="I expected to miss trawling the docs. Reader, I do not." />',
    );
    expect(page.head).toContain('"@type":"BlogPosting"');
    expect(page.head).toContain('"headline":"What vibe coding actually changed"');
  });

  it("gives the CV a profile head: a Person, and the PDF as an alternate form", () => {
    const page = render(blogPaths.cv)!;
    expect(page.head).toContain('<meta property="og:type" content="profile" />');
    expect(page.head).toContain('"@type":"ProfilePage"');
    expect(jsonLdOf(page.head).dateModified).toBe(`${cv.updated}T00:00:00Z`);
    expect(jsonLdOf(page.head).mainEntity).toMatchObject({ "@type": "Person", name: cv.name });
    expect(page.head).toContain(
      '<link rel="alternate" type="application/pdf" href="https://jordanscamp.site/cv.pdf" />',
    );
  });

  it("puts the whole CV in the static page, so the PDF and a crawler get all of it", () => {
    const { html } = render(blogPaths.cv)!;
    const host = document.createElement("div");
    host.innerHTML = html;
    const text = host.textContent ?? "";
    expect(text).toContain(cv.name);
    for (const role of cv.experience) {
      expect(text).toContain(role.org);
      for (const highlight of role.highlights) expect(text).toContain(highlight);
    }
    for (const project of cv.projects) {
      expect(text).toContain(project.name);
      for (const highlight of project.highlights) expect(text).toContain(highlight);
    }
    for (const entry of cv.education) expect(text).toContain(entry.institution);
    expect(html).toContain(`href="${blogPaths.cvPdf}"`);
  });

  it("points the campsite project at the tent, not at a reload of this site", () => {
    const { html } = render(blogPaths.project("jordanscamp-site"))!;
    expect(html).toContain('href="/"');
    expect(html).not.toContain('href="https://jordanscamp.site/"');
  });

  it("renders an island's fallback rather than its component", () => {
    const page = render("/blog/posts/what-vibe-coding-actually-changed.html")!;
    expect(page.html).toContain("a cat who turns it back off");
    expect(page.html).not.toContain("Do not press");
  });

  it("returns null for a path that names no page", () => {
    expect(render("/blog/posts/nothing-here.html")).toBeNull();
    expect(render("/blog")).toBeNull();
    expect(render("/blog/desk/bin")).toBeNull();
  });

  it("renders the landing page with links into the blog", () => {
    const page = renderLanding();
    expect(page.html).toContain('href="/blog/index.html"');
    expect(page.html).toContain('href="/blog/posts/index.html"');
    expect(page.html).toContain(`href="${blogPaths.cv}"`);
  });

  it("names its owner in the landing page's title and first heading", () => {
    const page = renderLanding();
    expect(page.head).toContain(`<title>${cv.name} · Jordan's Campsite</title>`);
    expect(page.html).toContain(`<h1>${cv.name}</h1>`);
  });

  it("describes the landing page as a site about the person the CV describes", () => {
    const graph = jsonLdOf(renderLanding().head)["@graph"];
    const node = (type: string) =>
      graph.find((entry: { "@type": string }) => entry["@type"] === type);
    const person = node("Person");
    expect(node("WebSite")).toMatchObject({ name: "Jordan's Campsite", alternateName: cv.name });
    expect(node("WebPage").mainEntity).toEqual({ "@id": person["@id"] });
    expect(person["@id"]).toBe(jsonLdOf(render(blogPaths.cv)!.head).mainEntity["@id"]);
  });

  it("gives every page a link-preview image that is a file in public", () => {
    const { head } = render(blogPaths.home)!;
    const image =
      /<meta property="og:image" content="https:\/\/jordanscamp\.site(\/[^"]+)" \/>/.exec(head);
    expect(image).not.toBeNull();
    // Vitest runs from the app's own directory.
    expect(existsSync(`public${image![1]}`)).toBe(true);
    expect(jsonLdOf(render(blogPaths.cv)!.head).mainEntity.image).toBe(
      `https://jordanscamp.site${image![1]}`,
    );
  });

  it("feeds every published post, newest first, with its body as HTML", () => {
    const entries = feedEntries();
    expect(entries.length).toBe(published.length);
    for (let i = 1; i < entries.length; i++) {
      expect(entries[i - 1].date >= entries[i].date).toBe(true);
    }
    for (const entry of entries) {
      expect(entry.html).toContain("<p>");
      expect(entry.path).toMatch(/^\/blog\/posts\/.+\.html$/);
    }
  });

  it("keeps drafts out of the feed", () => {
    const titles = feedEntries().map((entry) => entry.title);
    for (const draft of posts.filter((post) => post.draft)) {
      expect(titles).not.toContain(draft.title);
    }
  });

  const draft = posts.find((post) => post.draft);

  // Skipped while every post is published: there is nothing to preview.
  it.skipIf(!draft)("still renders a draft when asked for it directly", () => {
    const page = render(`/blog/posts/${slugify(draft!.title)}.html`);
    expect(page).not.toBeNull();
  });
});
