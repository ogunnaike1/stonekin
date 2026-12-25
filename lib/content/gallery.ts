export const galleryKinds = ["The clinic", "The spa", "Treatments", "Products", "Results"] as const;
export type GalleryKind = (typeof galleryKinds)[number];
export type Picture = { img: string; alt: string; kind: GalleryKind };

/** In the order they hang. All of them were made for the design; photographs replace them one by one. */
export const pictures: Picture[] = [
  { img: "treat_massage", alt: "Warm stones on an emerald towel", kind: "Treatments" },
  { img: "room_lamp", alt: "The lamp", kind: "The clinic" },
  { img: "treat_facial", alt: "Clay mask and brush", kind: "Treatments" },
  { img: "treat_pedicure", alt: "A foot bath with eucalyptus", kind: "Treatments" },
  { img: "room_towels", alt: "Towels on the couch", kind: "The clinic" },
  { img: "treat_spa", alt: "Water and a candle", kind: "The spa" },
  { img: "hero_room", alt: "The treatment room in daylight", kind: "The clinic" },
  { img: "treat_skin", alt: "Ampoules on a brass tray", kind: "Treatments" },
  { img: "treat_brow", alt: "Tint, thread and brushes", kind: "Treatments" },
  { img: "room_stone", alt: "Two matched slabs of stone", kind: "The clinic" },
  { img: "hero_spa", alt: "The room after dark", kind: "The spa" },
  { img: "hero_home", alt: "The five products", kind: "Products" },
];
