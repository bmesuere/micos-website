import type { ImageMetadata } from "astro";
import { type CollectionEntry, getCollection } from "astro:content";
import { LANGUAGES, type Lang } from "./i18n";

const images = import.meta.glob<{ default: ImageMetadata }>("/posts/*/*.{jpg,jpeg,png,gif,webp}", { eager: true });

export interface Post {
	slug: string;
	lang: Lang;
	data: CollectionEntry<"posts">["data"];
	body: string;
	banner?: ImageMetadata;
	readingTime: number;
}

export const findPostImage = (slug: string, file: string) => images[`/posts/${slug}/${file}`]?.default;

const findBanner = (slug: string) => {
	const path = Object.keys(images).find((path) => path.startsWith(`/posts/${slug}/banner.`));
	return path ? images[path].default : undefined;
};

/** Minutes at 275 words per minute, plus 12 seconds for the first image, 11 for the second, ... */
const getReadingTime = (body: string) => {
	const text = body.replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, " ");
	const words = text.split(/\s+/).filter((word) => /\p{L}|\p{N}/u.test(word)).length;
	const imageCount = (body.match(/<img|!\[/g) ?? []).length;
	const imageSeconds = Array.from({ length: imageCount }, (_, i) => Math.max(12 - i, 3)).reduce((a, b) => a + b, 0);
	return Math.max(1, Math.ceil((words / 275) + imageSeconds / 60));
};

/** All posts, newest first. */
export const getPosts = async (): Promise<Post[]> => {
	const entries = await getCollection("posts");
	return entries
		.map((entry) => {
			const [slug, lang] = entry.id.split("/") as [string, Lang];
			const body = entry.body ?? "";
			return { slug, lang, data: entry.data, body, banner: findBanner(slug), readingTime: getReadingTime(body) };
		})
		.sort((a, b) => b.data.date.localeCompare(a.data.date) || a.slug.localeCompare(b.slug));
};

export const getPostLanguages = (posts: Post[], slug: string) =>
	LANGUAGES.filter((lang) => posts.some((post) => post.slug === slug && post.lang === lang));
