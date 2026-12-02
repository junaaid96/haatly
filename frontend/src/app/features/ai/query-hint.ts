/** Client-side mirror of the backend's budget extraction ("under $500" → 500). */
export const QueryParserHint = {
  budget(text: string): number | null {
    const m = /(?:under|below|less than|max|budget(?: of)?|within|<)\s*\$?\s*(\d+(?:\.\d+)?)/i.exec(text) ?? /\$\s*(\d+(?:\.\d+)?)/.exec(text);
    return m ? Number(m[1]) : null;
  },
};
