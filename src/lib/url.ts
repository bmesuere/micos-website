const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** Turns "/nl/blog/" into a link that also works when the site lives in a subfolder. */
export const url = (path: string) => base + path;

const OWN_SITE = /^https?:\/\/(?:www\.)?micos\.ugent\.be(?=\/|$)/;

/** Rewrites full links to our own site to local ones. Leaves other links alone. */
export const localizeUrl = (href: string) => {
	if (!OWN_SITE.test(href)) return href;
	const [, path = "", suffix = ""] = /^([^?#]*)(.*)$/.exec(href.replace(OWN_SITE, "")) ?? [];
	return url(path.replace(/\/?$/, "/")) + suffix;
};
