import { ScoreLink, type ScoreViewProps } from "./ScoreLink";

export function GroupScoreList(props: ScoreViewProps) {
  const { groups } = props.dashboard;

  return (
    <div className="divide-y border text-sm">
      {groups.map((group) => {
        const average = group.average?.toFixed(2) ?? "—";
        return (
          <ScoreLink
            key={group.id}
            {...props}
            entry={group}
            subtitle={group.students.length + " 人 · 人均 " + average}
          />
        );
      })}
    </div>
  );
}
