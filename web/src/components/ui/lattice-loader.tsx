// React Bits LatticeLoader, adapted from its 3 × 3 orbit preset.
// https://reactbits.dev/r/LatticeLoader-TS-TW.json (license in web/licenses/react-bits.md)
import styles from './lattice-loader.module.css';

const orbit = [0, 1, 2, 7, null, 3, 6, 5, 4];

export function LatticeStatus({ pending, message }: { pending: boolean; message: string }) {
  return (
    <p role="status" aria-atomic="true">
      {pending && (
        <span className={styles.grid} aria-hidden="true">
          {orbit.map((step, index) => (
            <span key={index} style={step === null ? { visibility: 'hidden' } : { animationDelay: `${step * 108}ms` }} />
          ))}
        </span>
      )}
      {message}
    </p>
  );
}
