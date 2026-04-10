export const TIME_SLOTS = {
  MORNING: { label: "Morgen (07:00 - 09:00)", start: "07:00", end: "09:00" },
  FORENOON: { label: "Formiddag (09:00 - 12:00)", start: "09:00", end: "12:00" },
  AFTERNOON: { label: "Eftermiddag (12:00 - 16:00)", start: "12:00", end: "16:00" },
  FULL_DAY: { label: "Hele dagen (07:00 - 16:00)", start: "07:00", end: "16:00" },
  CUSTOM: { label: "Angiv tidspunkt", start: "", end: "" },
} as const;

export const ORDER_TYPE_LABELS = {
  REPLACEMENT: "Rudeskift",
  CHIP_REPAIR: "Stenslagsreparation",
} as const;

export const GLASS_TYPE_LABELS = {
  WINDSHIELD: "Forrude",
  REAR_WINDOW: "Bagrude",
  SIDE_WINDOW: "Siderude",
} as const;

export const ORDER_STATUS_LABELS = {
  PENDING: "Afventer",
  CONFIRMED: "Bekræftet",
  IN_PROGRESS: "I gang",
  COMPLETED: "Færdig",
  CANCELLED: "Annulleret",
} as const;

export const GLASS_ORDER_STATUS_LABELS = {
  PENDING: "Afventer bestilling",
  ORDERED: "Bestilt",
  ARRIVED: "Ankommet",
} as const;

export const LEAVE_TYPE_LABELS = {
  VACATION: "Ferie",
  SICK: "Syg",
  DAY_OFF: "Fridag",
} as const;

export const ROLE_LABELS = {
  ADMIN: "Administrator",
  LEADER: "Leder",
  TECHNICIAN: "Montør",
  CUSTOMER: "Kunde",
} as const;

export const PRODUCT_TYPE_LABELS = {
  GLASS: "Rude",
  MOUNTING: "Montering",
  REPAIR: "Reparation",
  ACCESSORY: "Tilbehør",
} as const;

export const DAY_LABELS = [
  "Søndag",
  "Mandag",
  "Tirsdag",
  "Onsdag",
  "Torsdag",
  "Fredag",
  "Lørdag",
] as const;
