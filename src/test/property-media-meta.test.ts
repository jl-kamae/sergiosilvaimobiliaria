import { describe, expect, it } from "vitest";
import { extractMediaMeta, mergeMediaMeta, videoEmbedUrl } from "@/lib/property-media-meta";

describe("property media meta", () => {
  it("stores and extracts video/tour urls", () => {
    const merged = mergeMediaMeta(["Piscina"], {
      video_url: "https://www.youtube.com/watch?v=abc123",
      tour_url: "https://my.matterport.com/show/?m=xyz",
    });
    expect(extractMediaMeta(merged)).toEqual({
      video_url: "https://www.youtube.com/watch?v=abc123",
      tour_url: "https://my.matterport.com/show/?m=xyz",
    });
  });

  it("builds youtube embed urls", () => {
    expect(videoEmbedUrl("https://www.youtube.com/watch?v=abc123")).toBe(
      "https://www.youtube-nocookie.com/embed/abc123",
    );
  });
});
