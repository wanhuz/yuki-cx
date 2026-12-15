import Card from "./Card";
import { btn, input } from "./styles";

interface Props {
  text: string;
  dirty: boolean;
  edit: (v: string) => void;
  save: () => void;
}

export default function SubgroupsCard({ text, dirty, edit, save }: Props) {
  return (
    <Card>
      <details open>
        <summary className="cursor-pointer font-semibold">Subgroup priority</summary>
        <p className="mt-2 text-xs text-gray-500">
          One per line. Higher is better. Only these groups are downloaded.
        </p>
        <textarea
          value={text}
          onChange={(e) => edit(e.target.value)}
          rows={6}
          className={`${input} mt-2 font-mono`}
          aria-label="Subgroup priority list"
        />
        {dirty && (
          <button onClick={save} className={`${btn} ml-auto mt-2 block`}>
            Save subgroups
          </button>
        )}
      </details>
    </Card>
  );
}
