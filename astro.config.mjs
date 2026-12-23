import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// The deploy workflow sets SITE_URL and BASE_PATH, so the site works both on
// <owner>.github.io/<repo>/ and on its own domain.
export default defineConfig({
	site: process.env.SITE_URL || "https://micos.ugent.be",
	base: process.env.BASE_PATH || "/",
	vite: { plugins: [tailwindcss()] },
	integrations: [
		// Leave out the pages that only redirect to a language.
		sitemap({ filter: (page) => /\/(nl|en|fr)\//.test(page) }),
	],
});
