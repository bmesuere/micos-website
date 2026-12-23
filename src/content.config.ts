import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { POST_TYPES } from "./lib/post-types";

const date = z.preprocess(
	// Without quotes, YAML turns a date into a Date object.
	(value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value),
	z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must look like 2026-12-03"),
);

const files = glob({
	base: "./posts",
	pattern: "*/{nl,en,fr}.md",
	// Keep the folder name as is: it is part of the public URL.
	generateId: ({ entry }) => entry.replace(/\.md$/, ""),
});

const posts = defineCollection({
	loader: {
		...files,
		// Astro also renders each post, but we do that ourselves in lib/markdown.ts.
		// Drop its result: its error for a missing photo does not name the post.
		load: ({ store, ...context }) =>
			files.load({
				...context,
				store: { ...store, set: (entry) => store.set({ ...entry, rendered: undefined, assetImports: undefined }) },
			}),
	},
	schema: z.object({
		title: z.string().trim().min(1),
		description: z.string().trim(),
		date,
		type: z.enum(POST_TYPES),
	}),
});

export const collections = { posts };
