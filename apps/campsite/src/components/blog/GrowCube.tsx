import { Text } from "@jordanscamp/ds";
import type { ReactNode } from "react";

import { asset } from "../../utils/assetPath";
import { offsiteLinkProps } from "./offsiteLink";

import styles from "./GrowCube.module.css";

const GROW_CUBE_URL = "https://www.eyezmaze.com/game/grow_cube/index.html";

export function CubeShot({
  file,
  alt,
  className,
}: {
  file: string;
  alt: string;
  className: string;
}) {
  return (
    <img
      className={`${styles.cube} ${className}`}
      src={asset(`images/eyezmaze/states/${file}.webp`)}
      alt={alt}
      width={240}
      height={208}
      loading="lazy"
    />
  );
}

export function ItemTransition({
  item,
  className,
  arrowClassName,
}: {
  item: string;
  className: string;
  arrowClassName: string;
}) {
  return (
    <span className={className}>
      <Text variant="label" tone="muted" as="span">
        {item}
      </Text>
      <span className={`${styles.arrow} ${arrowClassName}`} aria-hidden="true">
        →
      </span>
    </span>
  );
}

/** A figure's caption, ending with the credit every GROW Cube screenshot owes. */
export function GrowCubeCaption({ children }: { children: ReactNode }) {
  return (
    <figcaption className={styles.caption}>
      {children} Screenshots from{" "}
      <a href={GROW_CUBE_URL} {...offsiteLinkProps(GROW_CUBE_URL)}>
        GROW Cube
      </a>{" "}
      by Eyezmaze.
    </figcaption>
  );
}
