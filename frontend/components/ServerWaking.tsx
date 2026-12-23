interface Props {
    isReady: boolean;
}

export default function ServerWaking({
  isReady,
}: Props) {
  return (
    <p className="text-center">{isReady ? "" : "🟡 Waking up server..."}</p>
  );
}