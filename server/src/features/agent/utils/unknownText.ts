// Whether the agent wrote that something is not known, instead of leaving it out.
export function isUnknownText(value: string | null | undefined): boolean {
  return /^\s*(לא (צוין|מצוין|ידוע|נמסר|פורסם)|unknown|unspecified|not (specified|mentioned|named|known|stated)|n\/a)(?![\p{L}])/iu.test(
    value ?? "",
  );
}
