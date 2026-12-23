interface Props {
    isReady: boolean;
}

export default function ServerWaking({
  isReady,
}: Props) {
  return (
    <p className="text-center py-8">{isReady ? "" : "🟡 Waking up server..."}</p>
  );
}