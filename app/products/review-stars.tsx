import styles from "./reviews.module.css"

const star = "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"

/** Read-only star rating. The visual stars are hidden from assistive technology; the label carries the value. */
export default function ReviewStars({ rating, size = 16, label }: { rating: number; size?: number; label?: string }) {
  const value = Math.max(0, Math.min(5, rating))
  return <span className={styles.stars} role="img" aria-label={label ?? `${value.toFixed(1).replace(/\.0$/, "")} out of 5 stars`} style={{ height: size }}>
    {[0, 1, 2, 3, 4].map(index => {
      const fill = Math.max(0, Math.min(1, value - index))
      return <svg key={index} aria-hidden="true" viewBox="0 0 24 24" width={size} height={size}>
        <path d={star} className={styles.starEmpty}/>
        {fill > 0 && <path d={star} className={styles.starFull} style={fill < 1 ? { clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)` } : undefined}/>}
      </svg>
    })}
  </span>
}
