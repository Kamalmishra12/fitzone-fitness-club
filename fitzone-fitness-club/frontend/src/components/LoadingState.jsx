export default function LoadingState({ label = 'Loading...' }) {
  return (
    <div className="spinner-center" role="status">
      <div className="spinner" />
      <span>{label}</span>
    </div>
  );
}
