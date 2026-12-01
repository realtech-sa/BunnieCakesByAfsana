/* ------------------------------------------------------------------
   MENU – edit names, notes and prices here.
   price      a number, or [low, high] for a price range
   desc       the small note under the name, as printed on the menu. "" hides it.
   icon       the tiny ingredient picture, a file name from assets/fruit/
   options    a choice the customer makes
   weights    true = customer can pick a weight. Only one pound has a listed price;
              other weights are sent as "to be confirmed".
------------------------------------------------------------------- */
window.MENU = {
  sections: [
    { id: "cream", title: "Whipped Cream Frosting", lead: "Basic / Without Theme Cake", note: "500–600 gm / one pound" },
    { id: "mini", title: "Mini cake", lead: "", note: "Weight 300–350 gram, more than ½ pound" }
  ],
  notes: [
    "Price depends on design",
    "Minimum order half pound to 20 pound maximum. The price of each cake will vary according to the customised design, weight and flavour.",
    "Delivery charge inside Dhaka ৳180–350, depends on area."
  ],

  /* Signature cakes: showcase only. [photo, title, description of the photo] */
  signature: [
    ["chocolate-mirror-glaze", "Chocolate mirror glaze", "Glossy dark chocolate cake with gold hearts and sprinkles"],
    ["bye17-hello18", "Bye 17, hello 18", "Half white, half red cake with pink satin bows"],
    ["butterfly-ombre", "Butterfly ombre", "Pink ombre cake with piped swirls, butterflies and sprinkles"]
  ],

  items: [
    { id: "vanilla", icon: "vanilla-pods", section: "cream", name: "Vanilla cake", desc: "", price: 1000, weights: true },
    { id: "basic-chocolate", icon: "cocoa-beans", section: "cream", name: "Basic Chocolate Cake", desc: "", price: 1000, weights: true },
    { id: "chocolate-moist", icon: "chocolate", section: "cream", name: "Chocolate Moist Cake", desc: "filled with chocolate ganache", price: 1200, weights: true },
    { id: "black-forest", icon: "cherries", section: "cream", name: "Black Forest Cake", desc: "filled with cherry/strawberry filling", price: 1200, weights: true,
      options: { label: "Filling", values: ["Cherry", "Strawberry"] } },
    { id: "white-forest", icon: "strawberry", section: "cream", name: "White Forest Cake", desc: "filled with cherry/strawberry filling", price: 1150, weights: true,
      options: { label: "Filling", values: ["Cherry", "Strawberry"] } },
    { id: "butterscotch", icon: "caramel", section: "cream", name: "Classic butterscotch cake", desc: "filled with caramel sauce", price: 1200, weights: true },
    { id: "red-velvet", icon: "rose", section: "cream", name: "Red Velvet Cake", desc: "whipped cream frosting", variant: "whipped cream frosting", price: 1100, weights: true },
    { id: "red-velvet-cream-cheese", icon: "raspberries", section: "cream", name: "Red Velvet cake", desc: "with cream cheese frosting", variant: "cream cheese frosting", price: 1800, weights: true },
    { id: "mud", icon: "butter", section: "cream", name: "Mud cake", desc: "Butter based cake", price: 1500, weights: true },
    { id: "fruit", icon: "orange", section: "cream", name: "Strawberry/Lemon/Orange Cake", desc: "", price: 1100, weights: true,
      options: { label: "Flavour", values: ["Strawberry", "Lemon", "Orange"] } },
    { id: "mini", icon: "macaron", section: "mini", name: "Mini cake", desc: "depends on design, not every flavour is available", price: [650, 750], sizeLabel: "300–350 gm",
      options: { label: "Flavour", values: ["Please suggest one", "Vanilla", "Chocolate", "Black Forest", "White Forest", "Butterscotch", "Red Velvet", "Mud", "Strawberry", "Lemon", "Orange"] } }
  ],

  /* Occasions: tapping one starts a custom request. [title, occasion sent on WhatsApp, photo, focus point, description] */
  occasions: [
    ["Birthdays", "Birthday", "red-vintage", "77% 50%", "Red vintage birthday cake with piped borders"],
    ["Bride to be", "Bride to be", "blush-pearl-tiers", "50% 60%", "Two-tier blush cake with pearls and fresh roses"],
    ["Welcome home", "Welcome home", "teal-butterfly", "38% 50%", "Teal cake with gold butterflies"],
    ["Company days", "Company event", "corporate-print", "53% 50%", "White cake with a printed company design"]
  ],

  /* Gallery: photo name, width, height, description */
  gallery: [
    ["pink-bow-macaron", 1064, 1448, "Pink vintage cake with satin bows and macarons"],
    ["bye17-hello18", 1420, 1086, "Half white, half red birthday cake with pink bows"],
    ["red-two-tier", 1242, 1656, "Crimson two-tier cake with silver spheres and butterflies"],
    ["butterfly-ombre", 1242, 1188, "Pink ombre cake with butterflies"],
    ["blue-car", 1242, 1074, "Blue car-shaped birthday cake"],
    ["pistachio-lattice", 1448, 1086, "White lattice cake with chopped nuts and a piped border"],
    ["teal-butterfly", 1242, 1308, "Teal cake with gold butterflies and silver pearls"],
    ["chocolate-mirror-glaze", 1242, 1122, "Glossy chocolate birthday cake with gold hearts"],
    ["chocolate-birthday", 1448, 1086, "Chocolate birthday cake with piped rosettes"],
    ["blush-pearl-tiers", 1086, 1448, "Two-tier blush cake with pearls and fresh roses"],
    ["corporate-floral-border", 1284, 840, "Rectangular celebration cake with pink flowers"],
    ["tulip-welcome", 1086, 1418, "Pink cake with piped tulips"],
    ["red-vintage", 1600, 1201, "Red vintage piped birthday cake"],
    ["heartbeat-message", 1242, 1098, "White cake with a heartbeat line and a quote"],
    ["corporate-print", 1424, 1085, "White cake with a printed company design"],
    ["blue-border-hearts", 1413, 1074, "White birthday cake with a blue border"]
  ]
};
