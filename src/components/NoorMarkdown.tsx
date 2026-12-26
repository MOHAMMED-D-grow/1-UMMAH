import React from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

const ARABIC_RUN_REGEX =
  /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\uFD3E\uFD3F][\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u200C\u200D\u064B-\u065F\u0670\uFD3E\uFD3F\s،؛؟«»\-]*[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u064B-\u065F\u0670\uFD3E\uFD3F،؛؟«»]|[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\uFD3E\uFD3F])/g;

const ARABIC_TEST_REGEX =
  /^[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\uFD3E\uFD3F]/;

function wrapArabicSegments(children: React.ReactNode): React.ReactNode {
  return React.Children.map(children, (child) => {
    if (typeof child !== 'string') {
      return child;
    }
    const parts = child.split(ARABIC_RUN_REGEX);
    if (parts.length <= 1) {
      return ARABIC_TEST_REGEX.test(child) ? (
        <bdi dir="rtl" className="font-arabic text-[1.12em]">
          {child}
        </bdi>
      ) : (
        child
      );
    }
    return parts.map((part, idx) => {
      if (!part) return null;
      if (ARABIC_TEST_REGEX.test(part)) {
        return (
          <bdi key={idx} dir="rtl" className="font-arabic text-[1.12em]">
            {part}
          </bdi>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  });
}

const MARKDOWN_COMPONENTS: Components = {
  h1: ({ children }) => (
    <h1
      dir="auto"
      className="font-display text-xl sm:text-2xl font-semibold text-[#064E3B] dark:text-[#C6A45C] mt-4 mb-2 first:mt-0 leading-snug"
    >
      {wrapArabicSegments(children)}
    </h1>
  ),
  h2: ({ children }) => (
    <h2
      dir="auto"
      className="font-display text-lg sm:text-xl font-semibold text-[#064E3B] dark:text-[#C6A45C] mt-4 mb-2 first:mt-0 leading-snug"
    >
      {wrapArabicSegments(children)}
    </h2>
  ),
  h3: ({ children }) => (
    <h3
      dir="auto"
      className="text-base font-semibold text-[#064E3B] dark:text-[#F8F5EC] mt-3.5 mb-1.5 first:mt-0 leading-snug"
    >
      {wrapArabicSegments(children)}
    </h3>
  ),
  h4: ({ children }) => (
    <h4
      dir="auto"
      className="text-sm font-semibold text-[#064E3B] dark:text-[#C6A45C] mt-3 mb-1 first:mt-0"
    >
      {wrapArabicSegments(children)}
    </h4>
  ),
  h5: ({ children }) => (
    <h5
      dir="auto"
      className="text-sm font-semibold text-[#064E3B] dark:text-[#C6A45C] mt-2.5 mb-1 first:mt-0"
    >
      {wrapArabicSegments(children)}
    </h5>
  ),
  h6: ({ children }) => (
    <h6
      dir="auto"
      className="text-xs font-semibold uppercase tracking-wide text-[#2D473F] dark:text-[#C6A45C] mt-2.5 mb-1 first:mt-0"
    >
      {wrapArabicSegments(children)}
    </h6>
  ),
  p: ({ children }) => (
    <p
      dir="auto"
      className="text-sm leading-relaxed text-[#011F1A] dark:text-[#F8F5EC] my-2.5 first:mt-0 last:mb-0"
    >
      {wrapArabicSegments(children)}
    </p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-[#011F1A] dark:text-[#FFFFFF]">
      {wrapArabicSegments(children)}
    </strong>
  ),
  em: ({ children }) => (
    <em className="italic text-[#2D473F] dark:text-[#E5DFCE]">
      {wrapArabicSegments(children)}
    </em>
  ),
  ul: ({ children }) => (
    <ul
      dir="auto"
      className="list-disc ps-5 my-2.5 space-y-1.5 text-sm leading-relaxed text-[#011F1A] dark:text-[#F8F5EC] marker:text-[#C6A45C]"
    >
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol
      dir="auto"
      className="list-decimal ps-5 my-2.5 space-y-1.5 text-sm leading-relaxed text-[#011F1A] dark:text-[#F8F5EC] marker:text-[#C6A45C] marker:font-semibold"
    >
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li dir="auto" className="leading-relaxed [&>p]:my-1">
      {wrapArabicSegments(children)}
    </li>
  ),
  blockquote: ({ children }) => (
    <blockquote
      dir="auto"
      className="my-3 border-s-[3px] border-[#C6A45C] bg-[#FFFFFF]/75 dark:bg-[#022C22]/80 rounded-e-xl px-4 py-2.5 text-sm italic text-[#2D473F] dark:text-[#E5DFCE] [&>p]:my-1.5 [&>p]:italic"
    >
      {wrapArabicSegments(children)}
    </blockquote>
  ),
  hr: () => (
    <hr className="my-4 border-0 border-t border-[#064E3B]/15 dark:border-[#C6A45C]/25" />
  ),
  pre: ({ children }) => (
    <pre className="my-3 overflow-x-auto rounded-xl bg-[#011F1A] text-[#F8F5EC] border border-[#C6A45C]/25 p-3.5 text-xs leading-relaxed font-mono-tabular [&>code]:bg-transparent [&>code]:p-0 [&>code]:border-0 [&>code]:text-inherit">
      {children}
    </pre>
  ),
  code: ({ children }) => (
    <code className="px-1.5 py-0.5 rounded-md bg-[#064E3B]/10 dark:bg-[#C6A45C]/15 text-[#064E3B] dark:text-[#F3DFB0] border border-[#064E3B]/15 dark:border-[#C6A45C]/25 font-mono-tabular text-[0.85em]">
      {children}
    </code>
  ),
  a: ({ href, children }) =>
    href ? (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#064E3B] dark:text-[#C6A45C] underline underline-offset-2 decoration-[#C6A45C]/60 hover:decoration-[#C6A45C]"
      >
        {wrapArabicSegments(children)}
      </a>
    ) : (
      <span>{wrapArabicSegments(children)}</span>
    ),
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto rounded-xl border border-[#064E3B]/15 dark:border-[#C6A45C]/25">
      <table className="w-full border-collapse text-start text-xs sm:text-sm">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-[#064E3B]/8 dark:bg-[#022C22] text-[#064E3B] dark:text-[#C6A45C]">
      {children}
    </thead>
  ),
  tbody: ({ children }) => (
    <tbody className="divide-y divide-[#064E3B]/10 dark:divide-[#C6A45C]/15">
      {children}
    </tbody>
  ),
  tr: ({ children }) => (
    <tr className="border-b border-[#064E3B]/10 dark:border-[#C6A45C]/15 last:border-b-0">
      {children}
    </tr>
  ),
  th: ({ children }) => (
    <th dir="auto" className="px-3 py-2 font-semibold whitespace-nowrap">
      {wrapArabicSegments(children)}
    </th>
  ),
  td: ({ children }) => (
    <td dir="auto" className="px-3 py-2 align-top leading-relaxed text-[#011F1A] dark:text-[#F8F5EC]">
      {wrapArabicSegments(children)}
    </td>
  ),
};

interface NoorMarkdownProps {
  content: string;
}

export function NoorMarkdown({ content }: NoorMarkdownProps) {
  return (
    <div className="noor-markdown space-y-1 break-words">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
