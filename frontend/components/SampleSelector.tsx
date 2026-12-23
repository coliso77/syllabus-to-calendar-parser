interface Props {
  onClick: () => void;
  serverReady: boolean;
}

export default function SampleSelector({
  onClick,
  serverReady,
}: Props) {
  return (
    <form
      onSubmit={(e) => {
        if (serverReady) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <button
      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Use Sample Syllabus
      </button>
    </form>
  );
};