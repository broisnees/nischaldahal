// Tells Bing and the other IndexNow engines which pages exist, right after a
// deploy, instead of waiting for a crawl. The key only proves the site is mine;
// it's public by design and served at /<key>.txt.
// Run after deploying: `bun run indexnow`.
const host = "nischal-dahal.com.np";
const key = "b59f70fa12ca493454622a8d5b08c29b";

const sitemap = await (await fetch(`https://${host}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, urlList }),
});
console.log(`indexnow: ${urlList.length} URLs, HTTP ${response.status}`);
if (!response.ok) process.exit(1);
