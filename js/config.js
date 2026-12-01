/* ------------------------------------------------------------------
   BUSINESS DETAILS – edit this file to update the website.
   Lines marked  TODO  are still waiting for information from the shop.
   Leave a value as "" (empty) to hide it on the page.
------------------------------------------------------------------- */
window.SHOP = {
  name: "Bunnie Cakes By Afsana",
  tagline: "Homemade with love",

  whatsapp: "8801766748611",            // country code + number, digits only
  phoneDisplay: "+880 1766-748611",
  email: "bunniecakesbyafsana01@gmail.com",

  address: { street: "Adabor 8, Mohammadpur", city: "Dhaka", postcode: "1207", country: "Bangladesh", countryCode: "BD" },
  deliveryArea: "Inside Dhaka",
  hours: "",                            // TODO e.g. "Every day, 10am – 8pm". Hidden while empty.
  payment: "",                          // TODO e.g. "bKash, or cash on delivery". Hidden while empty.

  facebook: "https://www.facebook.com/BunnieCakesByAfsana",
  instagram: "https://www.instagram.com/cakes_by_afsana",
  siteUrl: "",                          // TODO e.g. "https://example.com/" once the site is online

  intro: true,                          // fruit "big bang" when the site opens. false = off

  currency: "৳",
  deliveryFee: { min: 180, max: 350, note: "inside Dhaka, depends on area" },

  noticeDays: 0,                        // TODO days needed before an order date. 0 = only past dates are blocked.
  timeSlots: ["Morning", "Afternoon", "Evening"],   // TODO replace with real time slots
  maxWeight: 20,                        // pounds

  /* Copied from the shop's Facebook page. Never edit the words of a review. */
  reviewSummary: { value: "96%", text: "recommend us on Facebook", detail: "18 reviews" },
  reviews: [
    { text: "The cakes were amazing and tasty.Everyone loved it. Really loved all of them.", name: "Rashedul Islam Rashed", date: "April 2024" },
    { text: "She liked it very much. My little princess too. Taste was very good. Balanced sweetness.", name: "Ali Sina", date: "May 2025" },
    { text: "always good in taste and looks.. onek yummy cake", name: "Afifa Azad Raisa", date: "October 2025" }
  ],

  faq: [
    { q: "How much does a cake cost?", a: "The menu prices are for a basic cake without a theme, at one pound (500–600 gm). The final price depends on your design, weight and flavour, and we confirm it with you on WhatsApp." },
    { q: "What sizes can I order?", a: "From half a pound up to 20 pounds." },
    { q: "How big is a mini cake?", a: "300–350 grams, a little more than half a pound. Prices run from ৳650 to ৳750 depending on the design. Mini cakes are not available in every flavour, so please ask us first." },
    { q: "Do you deliver, and what does it cost?", a: "We deliver inside Dhaka. The charge is ৳180–350 depending on your area, and we confirm the exact amount on WhatsApp." },
    { q: "Can you make a themed or custom cake?", a: "Yes. Fill in the custom cake form with your idea and send it on WhatsApp. You can attach reference photos in the chat, and we will confirm the price." },
    { q: "Which frosting comes on the red velvet cake?", a: "You can choose. One version comes with whipped cream frosting, and the other with cream cheese frosting." }
  ]
};
