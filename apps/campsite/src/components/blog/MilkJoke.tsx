import styles from "./MilkJoke.module.css";

export function MilkJoke() {
  return (
    <figure
      className={styles.strip}
      role="img"
      aria-label='A two-panel comic. A woman says: "Go to the shop and grab a carton of milk; if they have eggs, get six." A robot gives a thumbs up. It comes back with six cartons of milk, and the woman facepalms.'
    >
      <div className={styles.panel} aria-hidden="true">
        <span className={styles.speaker}>
          <span className={styles.bubble}>
            Go to the shop and grab a carton of milk; if they have eggs, get six.
          </span>
          🙋‍♀️
        </span>
        <span>🤖</span>
        <span>👍</span>
      </div>
      <div className={styles.panel} aria-hidden="true">
        <span>🤖</span>
        <span>🥛🥛🥛🥛🥛🥛</span>
        <span>🤦‍♀️</span>
      </div>
    </figure>
  );
}
