export default function SlotButton({ time, disabled, selected, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={`slot-btn ${selected ? "selected" : ""} ${
        disabled ? "disabled" : ""
      }`}
    >
      {time}
    </button>
  );
}
