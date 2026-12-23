interface Props {
  onClick: () => void;
}

export default function SampleSelector({
  onClick,
}: Props) {
  return (
    <form
    onSubmit={(e) => {
        e.preventDefault();
        onClick();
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