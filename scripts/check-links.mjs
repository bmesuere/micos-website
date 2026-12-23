/**
 * Checks the built site: every link, image and script that points to our own
 * site must exist. Run it after `npm run build`, with the same SITE_URL and
 * BASE_PATH.
 */
import { existsSync, globSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const DIST = "dist";
const origin = new URL(process.env.SITE_URL || "https://micos.ugent.be").origin;
const base = (process.env.BASE_PATH || "").replace(/\/$/, "");

const exists = (path) => {
	const file = join(DIST, decodeURIComponent(path));
	return existsSync(file) && (statSync(file).isFile() || existsSync(join(file, "index.html")));
};

const pages = globSync(`${DIST}/**/*.html`);
if (pages.length === 0) {
	console.error(`No pages found in ${DIST}/. Run "npm run build" first.`);
	process.exit(1);
}

let checked = 0;
const problems = new Set();
for (const page of pages) {
	const pageUrl = new URL(page.slice(DIST.length).replace(/index\.html$/, ""), origin);
	pageUrl.pathname = base + pageUrl.pathname;

	for (const [, name, value] of readFileSync(page, "utf8").matchAll(/\s(href|src|srcset|content)="([^"]+)"/g)) {
		// Of all meta tags, only those with a full address (such as og:image) are links.
		if (name === "content" && !value.startsWith("http")) continue;
		const links = name === "srcset" ? value.split(/,\s+/).map((part) => part.trim().split(" ")[0]) : [value];

		for (const link of links) {
			const address = link.replaceAll("&amp;", "&").replaceAll("&#38;", "&");
			if (!URL.canParse(address, pageUrl)) {
				problems.add(`${page}: "${link}" is not a valid address`);
				continue;
			}
			const target = new URL(address, pageUrl);
			if (target.origin !== origin) continue;
			checked++;
			if (!target.pathname.startsWith(`${base}/`) || !exists(target.pathname.slice(base.length))) {
				problems.add(`${page}: "${link}" does not exist`);
			}
		}
	}
}

for (const problem of problems) {
	console.error(process.env.GITHUB_ACTIONS ? `::error::${problem}` : problem);
}
console.log(`${checked} links on ${pages.length} pages checked, ${problems.size} broken.`);
process.exit(problems.size > 0 ? 1 : 0);
