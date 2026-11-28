// Turns a pasted link into something we can safely show.
// Accepts: a YouTube link, or a direct https link to an .mp4 / .webm file.
export function toVideo(url) {
  try {
    const u = new URL(String(url).trim());
    if (u.protocol !== "https:") return null;

    const host = u.hostname.replace(/^www\./, "");
    let id = null;

    if (host === "youtu.be") {
      id = u.pathname.slice(1);
    } else if (host === "youtube.com" || host === "m.youtube.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v");
      else if (u.pathname.startsWith("/embed/") || u.pathname.startsWith("/shorts/")) id = u.pathname.split("/")[2];
    }

    if (id && /^[\w-]{11}$/.test(id)) {
      return { type: "youtube", src: "https://www.youtube-nocookie.com/embed/" + id };
    }
    if (/\.(mp4|webm)$/i.test(u.pathname)) {
      return { type: "file", src: u.href };
    }
  } catch (e) {}
  return null;
}
