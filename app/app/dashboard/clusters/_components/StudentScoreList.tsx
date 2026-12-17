import { ScoreLink, type ScoreViewProps } from "./ScoreLink";

export function StudentScoreList(props: ScoreViewProps) {
  const { students } = props.dashboard;

  return (
    <div className="divide-y border text-sm">
      {students.map((student) => (
        <ScoreLink
          key={student.id}
          {...props}
          entry={student}
          subtitle={student.groups[0]?.name ?? "直属学生"}
        />
      ))}
    </div>
  );
}
