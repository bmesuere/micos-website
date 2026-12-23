import { getImage } from "astro:assets";
import type { Element, ElementContent, Root } from "hast";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { SKIP, visit } from "unist-util-visit";
import { findPostImage, type Post } from "./posts";
import { localizeUrl } from "./url";

const YOUTUBE = /^https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/)([\w-]{11})/;
const MAX_IMAGE_WIDTH = 1600;

const iframe = (src: string, title: string, className: string): Element => ({
	type: "element",
	tagName: "iframe",
	properties: { src, title, className: [className], loading: "lazy", allowFullScreen: true },
	children: [],
});

const textOf = (node: ElementContent): string =>
	node.type === "text" ? node.value : node.type === "element" ? node.children.map(textOf).join("") : "";

const getPostImage = (src: string, post: Post) => {
	const image = findPostImage(post.slug, decodeURIComponent(src.replace(/^\.\//, "")));
	if (!image) {
		throw new Error(`posts/${post.slug}/${post.lang}.md uses the image "${src}", but that file is not in posts/${post.slug}/`);
	}
	return image;
};

/** Uses an optimised copy of an image that is in the folder of the post. */
const optimiseImage = async (node: Element, post: Post) => {
	const props = node.properties;
	const src = String(props.src ?? "");
	if (/^(https?:|data:)/.test(src)) return;

	const image = getPostImage(src, post);

	// "300", "300px" and 300 are fixed widths; anything else (such as "50%") is left to the browser.
	const fixedWidth = /^\d+(px)?$/.test(String(props.width ?? "")) ? parseInt(String(props.width)) : undefined;
	const fileWidth = Math.min(image.width, fixedWidth ? fixedWidth * 2 : MAX_IMAGE_WIDTH);
	props.src = (await getImage({ src: image, width: fileWidth, format: "webp" })).src;
	if (fixedWidth || props.width === undefined) {
		props.width = fixedWidth ?? fileWidth;
		props.height = Math.round((Number(props.width) * image.height) / image.width);
	}
};

const rehypePost = (post: Post) => async (tree: Root) => {
	const images: Element[] = [];

	visit(tree, "element", (node, index, parent) => {
		const props = node.properties;
		switch (node.tagName) {
			case "h1":
			case "h2":
			case "h3":
				// Headings always follow the style of the site.
				delete props.style;
				break;
			case "img":
				props.loading = "lazy";
				props.alt ??= "";
				images.push(node);
				break;
			case "table":
				if (!parent || index === undefined) break;
				parent.children[index] = { type: "element", tagName: "div", properties: { className: ["table"] }, children: [node] };
				return [SKIP, index + 1];
			case "a": {
				const href = String(props.href ?? "");
				const video = YOUTUBE.exec(textOf(node).trim());
				if (parent && index !== undefined && video) {
					parent.children[index] = iframe(`https://www.youtube-nocookie.com/embed/${video[1]}`, "YouTube", "video");
				} else if (parent && index !== undefined && href.endsWith(".pdf")) {
					parent.children[index] = iframe(href, textOf(node), "pdf");
				} else {
					delete props.style;
					// A link to an image next to the post opens the full-size version.
					const isLocalImage = !/^(\w+:|\/|#)/.test(href) && /\.(jpe?g|png|gif|webp)$/i.test(href);
					props.href = isLocalImage ? getPostImage(href, post).src : localizeUrl(href);
				}
			}
		}
	});

	await Promise.all(images.map((image) => optimiseImage(image, post)));
};

export const renderPost = async (post: Post) => {
	const html = await unified()
		.use(remarkParse)
		.use(remarkGfm)
		.use(remarkRehype, { allowDangerousHtml: true })
		.use(rehypeRaw)
		.use(() => rehypePost(post))
		.use(rehypeStringify)
		.process(post.body);
	return String(html);
};
