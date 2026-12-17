import type { PrismTheme } from "prism-react-renderer";
import { CodeBlock } from "react-code-block";

import styles from "./Code.module.css";

/* A prism-react-renderer theme is applied as inline styles, which beat the brand
   classes in Code.module.css. An empty one leaves the token class names as the
   only styling. */
const UNSTYLED: PrismTheme = { plain: {}, styles: [] };

type Mark = "added" | "removed" | undefined;

/** Splits a unified diff's `+`, `-` and space markers from the code, which is highlighted without them. */
function parseDiff(diff: string): { code: string; marks: Mark[] } {
  const lines = diff.split("\n");
  const marks = lines.map(
    (line): Mark => (line.startsWith("+") ? "added" : line.startsWith("-") ? "removed" : undefined),
  );
  return { code: lines.map((line) => line.slice(1)).join("\n"), marks };
}

export default function Code({
  code,
  language = "tsx",
  diff = false,
}: {
  code: string;
  language?: string;
  /** Read `code` as a unified diff, and mark its added and removed lines. */
  diff?: boolean;
}) {
  const parsed = diff ? parseDiff(code) : { code, marks: [] };
  const mark = (lineNumber: number) => {
    const kind = parsed.marks[lineNumber - 1];
    return kind && styles[kind];
  };
  return (
    <CodeBlock code={parsed.code} language={language} theme={UNSTYLED}>
      <CodeBlock.Code as="pre" className={styles.code}>
        {({ lineNumber }) => (
          <CodeBlock.LineContent
            as="span"
            className={[styles.line, mark(lineNumber)].filter(Boolean).join(" ")}
          >
            {/* The default renders a second span inside every token. */}
            <CodeBlock.Token>{({ children }) => children}</CodeBlock.Token>
          </CodeBlock.LineContent>
        )}
      </CodeBlock.Code>
    </CodeBlock>
  );
}
