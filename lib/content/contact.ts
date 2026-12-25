/* Address, numbers and hours are the clinic's to give. null shows "to confirm"; nothing here is a guess. */
export const contact: {
  whatsapp: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  landmark: string | null;
  hours: string | null;
} = {
  whatsapp: null,
  phone: null,
  email: null,
  address: null,
  landmark: null,
  hours: null,
};

/** The short name can be in the address, as /contact?about=work. */
export const topics = [
  ["treatment", "A treatment"],
  ["booking", "A booking I have made"],
  ["spa", "The spa"],
  ["order", "An order"],
  ["work", "Working together"],
  ["other", "Something else"],
] as const;

export const contactQuestions = [
  "Do I need to book?",
  "What if I am late?",
  "Is there parking?",
  "Do you treat all skin tones?",
  "Which states do you deliver products to?",
];
