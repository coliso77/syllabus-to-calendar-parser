interface Props {
    isReady: boolean;
}

export default function ServerWaking({
  isReady,
}: Props) {
  return (
    <>
    {!isReady && (<p className="text-center py-8">🟡 Waking up server, please wait...</p>)}
    </>
  );
}