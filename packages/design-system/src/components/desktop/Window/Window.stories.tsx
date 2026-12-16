import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { Text } from "../../Text";
import { Window } from "./Window";

const meta: Meta<typeof Window> = {
  title: "Desktop/Window",
  component: Window,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div style={{ position: "relative", height: 560, background: "var(--brand-bg)" }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Window>;

const lorem = Array.from({ length: 20 }, (_, i) => `Scrollable paragraph ${i + 1}. `).join("");

/** Bare frame — a title bar and a page, no browser chrome. */
export const Default: Story = {
  render: () => (
    <Window>
      <Window.TitleBar title="Camping Trip" onClose={() => {}} />
      <Window.Body>
        <Text>A boxy desktop window floating over the desktop.</Text>
      </Window.Body>
    </Window>
  ),
};

/** Every subpart at once: lights, tab strip, address bar, bookmarks, scrolling page. */
export const AllVariants: Story = {
  render: () => (
    <Window>
      <Window.TitleBar title="Music Production — CatNav" onClose={() => {}} />
      <Window.Tabs>
        <Window.Tab
          label="Music Production"
          icon="🎸"
          active
          onSelect={() => {}}
          onClose={() => {}}
        />
        <Window.Tab label="CatMap" icon="🗺️" onSelect={() => {}} onClose={() => {}} />
        <Window.Tab
          label="A tab with a very long title indeed"
          icon="📄"
          onSelect={() => {}}
          onClose={() => {}}
        />
        <Window.NewTab onClick={() => {}} />
      </Window.Tabs>
      <Window.AddressBar
        url="https://jordanscamp.site/blog/projects/music-production.html"
        onBack={() => {}}
        onReload={() => {}}
      />
      <Window.Bookmarks>
        <Window.Bookmark label="Home Page" icon="🏠" href="#" />
        <Window.Bookmark label="Music Production" icon="🎸" href="#" current />
        <Window.Bookmark label="CatMap" icon="🗺️" href="#" />
      </Window.Bookmarks>
      <Window.Body>
        <Text>{lorem}</Text>
      </Window.Body>
    </Window>
  ),
};

/** Inert chrome — a handler-less light or arrow renders unfocusable/disabled. */
export const InertControls: Story = {
  render: () => (
    <Window>
      <Window.TitleBar title="Read-only chrome" />
      <Window.AddressBar url="https://jordanscamp.site/blog" />
      <Window.Body>
        <Text>
          The traffic lights render as decoration and the arrows as disabled, so nothing announces
          itself as a control that does nothing.
        </Text>
      </Window.Body>
    </Window>
  ),
};

/** Switching tabs and closing them, to prove the strip wiring. */
export const Interactive: Story = {
  render: function Render() {
    const [tabs, setTabs] = useState(["CatMaps", "Music Production", "Camping Trip"]);
    const [active, setActive] = useState("CatMaps");
    return (
      <Window>
        <Window.TitleBar title={`${active} — CatNav`} onClose={() => {}} />
        <Window.Tabs>
          {tabs.map((t) => (
            <Window.Tab
              key={t}
              label={t}
              icon="🐱"
              active={t === active}
              onSelect={() => setActive(t)}
              onClose={() => {
                const remaining = tabs.filter((x) => x !== t);
                setTabs(remaining);
                if (t === active && remaining[0]) setActive(remaining[0]);
              }}
            />
          ))}
        </Window.Tabs>
        <Window.AddressBar url={`https://jordanscamp.site/blog/${active.toLowerCase()}`} />
        <Window.Body>
          <Text>Showing: {active}</Text>
        </Window.Body>
      </Window>
    );
  },
};

/**
 * The same frame as a browser, minus the tab strip and address bar and plus a
 * toolbar and status bar. Which subparts a caller picks is what makes a window
 * a viewer rather than a browser.
 */
export const ImageViewer: Story = {
  render: () => (
    <Window size="md">
      <Window.TitleBar title="smittens_047.jpg — Preview" onClose={() => {}} />
      <Window.Toolbar>
        <Window.ToolButton label="Zoom out" icon="minus" onClick={() => {}} />
        <Window.ToolButton label="Zoom in" icon="plus" onClick={() => {}} />
        <Window.Separator />
        <Window.ToolButton label="Previous" icon="chevron-left" onClick={() => {}} />
        <Window.ToolButton label="Next" icon="chevron-right" onClick={() => {}} />
      </Window.Toolbar>
      <Window.Body inset>
        <Text>The object on display sits in an inset well.</Text>
      </Window.Body>
      <Window.StatusBar>2048 × 1365 · 1.4 MB · 100%</Window.StatusBar>
    </Window>
  ),
};

/** The smallest frame, for a utility window like a plain-text note. */
export const TextViewer: Story = {
  render: () => (
    <Window size="sm">
      <Window.TitleBar title="notes.txt" onClose={() => {}} />
      <Window.Toolbar>
        <Text variant="label" tone="muted">
          Plain text
        </Text>
      </Window.Toolbar>
      <Window.Body>
        <Text variant="body-sm">buy oat milk</Text>
      </Window.Body>
    </Window>
  ),
};

/**
 * The frame owns its geometry: drag the title bar to move it, the corner to
 * resize it, double-click the title bar or press the green light to maximise,
 * and the amber light to roll it up into its own title bar.
 */
export const Geometry: Story = {
  render: () => (
    <Window size="md">
      <Window.TitleBar title="Drag me, or my corner" onClose={() => {}} />
      <Window.Body>
        <Text>
          The amber and green lights are ordinary buttons, so every state this window can be in is
          reachable without a pointer.
        </Text>
      </Window.Body>
      <Window.StatusBar>Try a double-click on the title bar.</Window.StatusBar>
    </Window>
  ),
};

/** Opens rolled up, to show the state a caller can start a window in. */
export const Shaded: Story = {
  render: () => (
    <Window size="md" defaultDisplay="shaded">
      <Window.TitleBar title="Rolled up — press amber to unroll" onClose={() => {}} />
      <Window.Body>
        <Text>Hidden until the amber light is pressed.</Text>
      </Window.Body>
    </Window>
  ),
};

/**
 * Two frames sharing a desktop. `stackOrder` decides which covers which, so a
 * press raises a window without its node moving in the DOM — a moved node drops
 * the click or the drag that asked for the raise.
 */
export const Stacked: Story = {
  render: () => {
    const [front, setFront] = useState("Behind");
    const order = (name: string) => (front === name ? 1 : 0);

    return (
      <>
        {["Behind", "In front"].map((name, index) => (
          <Window
            key={name}
            size="sm"
            cascade={index}
            stackOrder={order(name)}
            onFocus={() => setFront(name)}
          >
            <Window.TitleBar title={name} onClose={() => {}} />
            <Window.Body>
              <Text>Press either frame to bring it forward.</Text>
            </Window.Body>
          </Window>
        ))}
      </>
    );
  },
};

/**
 * The page's own scrollbar: a dithered track, a bevelled thumb and an arrow end
 * cap at each end, so the bar belongs to the frame rather than to the browser.
 * Firefox has no scrollbar pseudo-elements to style, so it draws a flat bar in
 * the same palette — check this story in both engines.
 */
export const Scrolling: Story = {
  render: () => (
    <Window size="md">
      <Window.TitleBar title="A page taller than its frame" onClose={() => {}} />
      <Window.Body>
        {Array.from({ length: 6 }, (_, i) => (
          <Text key={i}>{lorem}</Text>
        ))}
      </Window.Body>
      <Window.StatusBar>Drag the thumb, or press an end cap.</Window.StatusBar>
    </Window>
  ),
};

/**
 * In the flow of a page: a window as a picture of one. No layer, no gestures,
 * the amber and green lights inert, the parent's width and the content's
 * height. The decorator's fixed-height desktop is replaced by a reading column.
 */
export const Inline: Story = {
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 640, margin: "0 auto", display: "grid", gap: 16 }}>
        <Text>A paragraph of the page the window sits in.</Text>
        <Story />
        <Text>And the paragraph after it.</Text>
      </div>
    ),
  ],
  render: () => (
    <Window inline>
      <Window.TitleBar title="MouseMail" />
      <Window.Body>
        <Text>The message, as it arrived.</Text>
      </Window.Body>
      <Window.StatusBar>
        <Text variant="label" tone="muted" as="span">
          Received
        </Text>
      </Window.StatusBar>
    </Window>
  ),
};
