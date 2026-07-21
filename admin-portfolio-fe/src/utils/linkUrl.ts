export const isMailtoLink = (url: string) => url.startsWith("mailto:");

export const getLinkProps = (url: string) => {
  if (isMailtoLink(url)) return {};
  return { target: "_blank" as const, rel: "noreferrer" };
};

export const linkUrlValidator = (_: unknown, value: string) => {
  if (!value) return Promise.reject(new Error("URL is required"));
  if (value.startsWith("mailto:") || /^https?:\/\//.test(value)) {
    return Promise.resolve();
  }
  return Promise.reject(new Error("URL must start with https:// or mailto:"));
};
