import { ScoreLink, type ScoreViewProps } from "./ScoreLink";

export function GroupedScores(props: ScoreViewProps) {
  const { groups, directStudents } = props.dashboard;

  return (
    <div className="grid items-start gap-3 @min-[1100px]:grid-cols-2">
      {groups.map((group) => (
        <div key={group.id} className="min-w-0 border text-sm">
          <ScoreLink {...props} entry={group} />
          <div className="border-t">
            {group.students.map((student) => (
              <ScoreLink key={student.id} {...props} entry={student} />
            ))}
            {!group.students.length && <p className="p-3 text-xs text-muted-foreground">暂无组员</p>}
          </div>
        </div>
      ))}
      {directStudents.map((student) => (
        <div key={student.id} className="min-w-0 border text-sm">
          <ScoreLink {...props} entry={student} />
        </div>
      ))}
    </div>
  );
}
