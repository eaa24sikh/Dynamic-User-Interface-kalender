import styles from "./Toggle.module.css";

// En tænd/sluk-knap. Det er en almindelig checkbox, der er stylet som en kontakt.
// Læg den inde i et <label> sammen med teksten, eller giv den en label.
// onChange (valgfri) bliver kaldt, når man trykker på den.
export default function Toggle({ name, defaultChecked, label, onChange }) {
  return (
    <span className={styles.toggle}>
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        aria-label={label}
        onChange={onChange}
      />
      <span className={styles.track} aria-hidden="true" />
    </span>
  );
}
