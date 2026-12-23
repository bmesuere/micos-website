export const POST_TYPES = ["blog", "newsletter", "poster", "movie", "publication", "presentation", "documentation", "press"] as const;

export type PostType = (typeof POST_TYPES)[number];

export const TYPE_COLORS: Record<PostType, string> = {
	blog: "#dff1e4",
	newsletter: "#f1ecdf",
	poster: "#fdf0ec",
	movie: "#dff1e4",
	publication: "#f1ecdf",
	presentation: "#fdf0ec",
	documentation: "#f5effa",
	press: "#ecebea",
};
