export const isMailtoLink = (url: string) => url.startsWith("mailto:");

export const getLinkProps = (url: string) => {
  if (isMailtoLink(url)) return {};
  return { target: "_blank" as const, rel: "noreferrer" };
};
