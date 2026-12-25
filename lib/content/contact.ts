/* Address, numbers and hours are the clinic's to give. null shows "to confirm"; nothing here is a guess. */
export const contact: {
  whatsapp: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  landmark: string | null;
  hours: string | null;
  /** Where the pin goes on the map. */
  place: { lat: number; lon: number } | null;
} = {
  whatsapp: null,
  phone: null,
  email: null,
  address: null,
  landmark: null,
  hours: null,
  place: null,
};

export const topics = [
  "A treatment",
  "A booking I have made",
  "The spa",
  "An order",
  "Working together",
  "Something else",
] as const;

export const contactQuestions = [
  "Do I need to book?",
  "What if I am late?",
  "Is there parking?",
  "Do you treat all skin tones?",
  "Which states do you deliver products to?",
];
