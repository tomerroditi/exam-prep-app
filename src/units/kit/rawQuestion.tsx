import type { ReactNode } from "react";
import { Html } from "../../components/ui";
import type { Question } from "./types";

/**
 * A question the way the author's own generators build it, in her single-page apps: the head,
 * the body and the explanation are HTML strings (trusted repo content).
 */
export interface AuthorQuestion {
  topic?: string;
  head: string;
  body: string;
  opts: string[];
  ans: string;
  after: string;
  /** One column of options. */
  one?: boolean;
  /** Big single letters. */
  letters?: boolean;
}

/** Turns one of the author's questions into the kit's: the head (when it has markup) and the body are rendered as trusted HTML. */
export function fromAuthor<T extends AuthorQuestion>(q: T, topic: string, label?: (opt: string) => ReactNode): Question & Omit<T, keyof AuthorQuestion> {
  const { topic: own, head, body, opts, ans, after, one, letters, ...rest } = q;
  return {
    ...rest,
    topic: own ?? topic,
    key: `${head}|${body}|${ans}`,
    head,
    // Her heads are HTML at times (a highlighted root, a word kept on one line).
    headHtml: head.includes("<"),
    body: body ? <Html html={body} /> : <div style={{ blockSize: 12 }} />,
    opts,
    ans,
    after,
    optsClass: letters ? "letters" : one ? "lines" : undefined,
    optLabel: label,
  };
}
