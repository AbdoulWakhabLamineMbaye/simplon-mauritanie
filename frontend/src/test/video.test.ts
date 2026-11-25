import { describe, expect, it } from "vitest";

import { videoSource } from "@/lib/video";

describe("videoSource", () => {
  it.each([
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtube.com/watch?feature=share&v=dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ",
    "https://www.youtube.com/shorts/dQw4w9WgXcQ",
    "https://www.youtube.com/embed/dQw4w9WgXcQ",
  ])("intègre la vidéo YouTube %s sans cookie", (url) => {
    expect(videoSource(url)).toEqual({
      type: "embed",
      src: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0",
    });
  });

  it("intègre une vidéo Vimeo", () => {
    expect(videoSource("https://vimeo.com/76979871")).toEqual({
      type: "embed",
      src: "https://player.vimeo.com/video/76979871?autoplay=1",
    });
  });

  it("lit directement un fichier envoyé", () => {
    const url = "http://localhost:3010/uploads/0b5c1d2e-3f40-4a5b-8c6d-7e8f90a1b2c3.mp4";
    expect(videoSource(url)).toEqual({ type: "file", src: url });
  });
});
