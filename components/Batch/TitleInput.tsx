import Card from "./Card";
import { btn, btnOutline, input } from "./styles";

interface Props {
  text: string;
  onChange: (v: string) => void;
  count: number;
  searching: boolean;
  progress: string; // e.g. "3/12"
  onFind: () => void;
  onStop: () => void;
}

export default function TitleInput({ text, onChange, count, searching, progress, onFind, onStop }: Props) {
  return (
    <Card>
      <textarea
        value={text}
        onChange={(e) => onChange(e.target.value)}
        rows={6}
        placeholder={"Frieren\nSpy x Family\nBocchi the Rock!"}
        className={`${input} resize-y`}
        aria-label="Anime titles, one per line"
      />
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-sm text-gray-500">
          {count} {count === 1 ? "title" : "titles"}
        </span>
        <div className="flex gap-2">
          {searching && (
            <button onClick={onStop} className={btnOutline}>
              Stop
            </button>
          )}
          <button onClick={onFind} disabled={!count || searching} className={btn}>
            {searching ? `Searching ${progress}` : "Find matches"}
          </button>
        </div>
      </div>
    </Card>
  );
}
