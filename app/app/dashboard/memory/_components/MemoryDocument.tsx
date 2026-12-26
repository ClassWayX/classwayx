import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function MemoryDocument({ content }: { content: string }) {
  return (
    <article className="space-y-4 min-h-8 pr-11 leading-7 wrap-anywhere
      [&_h1]:text-xl [&_h2]:text-lg [&_:is(h1,h2,h3,h4,h5,h6)]:font-semibold
      [&_ul]:list-disc [&_ol]:list-decimal [&_:is(ul,ol)]:pl-6
      [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground
      [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-background [&_pre]:p-3
      [&_code]:text-sm [&_a]:underline [&_th]:bg-background
      [&_:is(th,td)]:border [&_:is(th,td)]:px-3 [&_:is(th,td)]:py-1">
      <Markdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        components={{
          img: ({ alt }) => alt,
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">{children}</table>
            </div>
          ),
        }}
      >
        {content}
      </Markdown>
    </article>
  );
}
