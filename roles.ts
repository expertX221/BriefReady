// Classify the local noun phrase, not every amount or date in the sentence.
export function expense(pre: string, tail: string) {
  const left = pre
    .slice(-90)
    .split(/\b(?:and|plus|excluding|including|except|outside|minus)\b|[,;]/i)
    .pop()!
    .trim();
  const right = tail
    .slice(0, 90)
    .split(/\b(?:and|plus|excluding|including|except|outside|minus)\b|[,;]/i)[0]
    .trim();
  const item =
    /\b(?:invoice|bill|payment|instal+ment|deposit|subscription|retainer|fee[s]?|surcharge|licen[cs]e|photograph(?:er|y)|hosting|third.party|vendor|tax(?:es)?|ad spend)\b/i;
  const total =
    /\b(?:project budget|budget|cap|limit|ceiling|total price|overall cost)\b/i;
  if (total.test(left) && !item.test(left.split(total).pop()!)) return false;
  if (
    /^(?:is |as )?(?:the |our )?(?:total |overall )?(?:project )?(?:budget|cap|ceiling)\b/i.test(
      right,
    )
  )
    return false;
  return (
    item.test(left) ||
    /^(?:(?:is |was )?(?:a |the |our )?(?:separate |additional |monthly |annual |one.off )?(?:invoice|fee|bill|deposit|instal+ment|subscription|retainer|payment|surcharge|tax|(?:photograph(?:er|y)|hosting|design|gateway|vendor|licen[cs]e) (?:bill|invoice|cost|fee))\b|(?:is )?(?:for|to cover) (?:the |our )?(?:photograph\w+|hosting|fees?|tax|licen[cs]e|advertising)\b)/i.test(
      right,
    )
  );
}
export function supportTerm(pre: string, q: string, tail: string) {
  if (!/\b(?:days?|weeks?|months?|years?)$/i.test(q)) return false;
  return (
    /\b(?:maintenance|support|warranty|aftercare|bug fixes|updates)(?: (?:is |are )?(?:included|provided|available|covered|valid|free|lasts?|runs?|period|term))?(?: (?:for|of|up to|for up to))?[:\s-]*$/i.test(
      pre,
    ) ||
    /^\s+(?:of\s+)?(?:(?:post.launch|technical|free|ongoing|included)\s+)*(?:maintenance|support|warranty|aftercare|bug fixes)\b/i.test(
      tail,
    )
  );
}
