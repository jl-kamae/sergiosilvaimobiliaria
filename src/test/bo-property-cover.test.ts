import { describe, expect, it } from "vitest";
import { isStoragePhotoPath, pickPropertyCover } from "@/lib/bo-property-cover";

describe("pickPropertyCover", () => {
  it("prefers primary real photo over placeholders", () => {
    const cover = pickPropertyCover([
      { id: "1", url: "https://picsum.photos/1", kind: "foto", is_primary: true, sort_order: 0 },
      {
        id: "2",
        url: "/api/public/photos/aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
        caption: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee/aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee.jpg",
        kind: "foto",
        is_primary: false,
        sort_order: 1,
      },
      {
        id: "3",
        url: "/api/public/photos/11111111-2222-3333-4444-555555555555",
        caption: "11111111-2222-3333-4444-555555555555/11111111-2222-3333-4444-555555555555.jpg",
        kind: "foto",
        is_primary: true,
        sort_order: 2,
      },
      {
        id: "4",
        url: "/api/staff/documents/dddddddd-eeee-ffff-aaaa-bbbbbbbbbbbb",
        kind: "documento",
        is_primary: false,
        sort_order: 0,
      },
    ]);
    expect(cover?.id).toBe("3");
  });

  it("validates storage photo paths", () => {
    expect(isStoragePhotoPath("aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee/aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee.jpg")).toBe(
      true,
    );
    expect(isStoragePhotoPath("aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee/docs/file.pdf")).toBe(false);
  });
});
