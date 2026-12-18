type ComponentPreviewProps = {
  name: string;
  children: React.ReactNode;
};

export function ComponentPreview({ name, children }: ComponentPreviewProps) {
  return (
    <section className="@container flex min-w-0 flex-col gap-3 border-t pt-4">
      <h2 className="font-mono text-sm text-muted-foreground">{name}</h2>
      {children}
    </section>
  );
}
