type SectionHeadingProps = { kicker: string; title: string; accent?: string };

export default function SectionHeading({ kicker, title, accent }: SectionHeadingProps) {
  return (
    <div className="max-w-4xl mb-12">
      <p className="font-mono text-primary text-xs uppercase tracking-widest mb-5">{kicker}</p>
      <h2 className="text-3xl md:text-5xl font-bold tracking-tight leading-tight">
        {title} {accent && <span className="text-muted-foreground">{accent}</span>}
      </h2>
    </div>
  );
}
