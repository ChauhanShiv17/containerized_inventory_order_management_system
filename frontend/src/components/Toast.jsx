export default function Toast({ message, variant }) {
  return (
    <div className={`toast ${variant === "danger" ? "toast-danger" : "toast-success"}`}>
      <span>{message}</span>
    </div>
  );
}
