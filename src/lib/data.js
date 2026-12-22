// Verified Azzurro content, taken from azzurrohotels.com (homepage, property pages, FAQ, Terms) on 22 Dec 2026.
// Every claim on the page comes from here: update this file, not the components, when the business changes.

export const SITE = 'https://www.azzurrohotels.com';

export const PROPERTIES = [
  {
    slug: 'potts-point',
    rating: '4.8', // Google, as shown on the property page (22 Dec 2026)
    reviews: 127,
    name: 'Potts Point',
    area: 'Potts Point',
    address: '141–143 Victoria Street, Potts Point NSW 2011',
    maps: 'https://maps.app.goo.gl/tHdceonpWpGRdGkr6',
    image: 'potts-point',
    highlights: [
      'Harbour-view pods, singles and private rooms',
      'Female-only pod room',
      'Full guest kitchen, fridge space and a tea station',
    ],
  },
  {
    slug: 'central-sydney',
    rating: '4.7', // Google, as shown on the property page (22 Dec 2026)
    reviews: 212,
    name: 'Central Sydney',
    area: 'Surry Hills',
    address: '90 Wentworth Avenue, Surry Hills NSW 2010',
    maps: 'https://maps.app.goo.gl/aVe761TPc5oFqNAK6',
    image: 'central-sydney',
    highlights: [
      'Female-only pod room with en-suite',
      'Pod twins and private rooms, some with en-suite',
      'Laundry access and luggage storage at the front desk',
    ],
  },
  {
    slug: 'darling-harbour',
    rating: '4.8', // Google, as shown on the property page (22 Dec 2026)
    reviews: 156,
    name: 'Darling Harbour',
    area: 'Pyrmont',
    address: '22 Allen Street, Pyrmont NSW 2009',
    maps: 'https://maps.app.goo.gl/oW28nojxiQET1Xdi8',
    image: 'darling-harbour',
    highlights: ['Pod rooms for 4, 6 or 8 guests', 'En-suite pod rooms available'],
  },
];

export const PROPERTY_SLUGS = PROPERTIES.map((p) => p.slug);
export const propertyBySlug = (slug) => PROPERTIES.find((p) => p.slug === slug);

export const CONTACT = {
  phone: '+61 440 133 104',
  tel: 'tel:+61440133104',
  email: 'frontdesk@azzurrohotels.com',
  whatsapp: `https://wa.me/61417008030?text=${encodeURIComponent('Hi Azzurro! I have a question before I book.')}`,
};

export const SOCIAL = [
  { label: 'Instagram', href: 'https://www.instagram.com/azzurropodhotels/' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@azzurropodhotels' },
  { label: 'YouTube', href: 'https://www.youtube.com/@AzzurroPodHotels' },
  { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61563267666626' },
];

export const LINKS = {
  manage: `${SITE}/booking/manage`,
  terms: `${SITE}/terms-and-conditions`,
  privacy: `${SITE}/privacy-and-cookies`,
  locations: `${SITE}/locations`,
};

// Shown on the azzurrohotels.com homepage ("Rated 4.7/5 on Google"). Re-check before each campaign.
export const RATING = { score: '4.7', outOf: '5', source: 'Google' };

export const INCLUDED = [
  {
    icon: 'curtain',
    title: 'Privacy curtains on pods',
    text: 'Close the curtain and the bed is yours. Charging points sit right next to it.',
    image: 'pod',
    alt: 'Bunk pods with dark privacy curtains in an Azzurro pod room',
  },
  { icon: 'climate', title: 'Air conditioning and heating', text: 'Air conditioner and heater at every Azzurro property.' },
  { icon: 'wifi', title: 'Free Wi-Fi', text: 'Across every Azzurro property.' },
  {
    icon: 'clean',
    title: 'Daily cleaning',
    text: 'Daily cleaning included. Shared bathrooms always stocked with toilet paper.',
    image: 'bathroom',
    alt: 'Clean shared bathroom with marble-look tiles at Azzurro',
  },
  { icon: 'kitchen', title: 'Shared kitchen', text: 'Equipped with everything you need to cook your own meals.' },
  { icon: 'bag', title: 'Luggage storage', text: 'Arrive before 3pm? Leave your bags and use the common area while you wait.' },
  { icon: 'dinner', title: 'Dinner every night', text: 'Prepared by our chef and included in every booking. Tell us by 4pm if you’re joining.' },
  { icon: 'chat', title: 'Help on WhatsApp, 24/7', text: 'Message the team any time before or during your stay.', whatsapp: true },
];

export const GOOD_TO_KNOW = [
  { label: 'Prices', text: 'Shown in AUD and include taxes.' },
  { label: 'Towels', text: 'Included in private rooms. In pod rooms, a $7 refundable deposit.' },
  { label: 'Laundry', text: 'On site, at an extra charge.' },
  { label: 'Payment', text: 'Visa or Mastercard, debit or credit. No cash.' },
  { label: 'Cancellation', text: 'All bookings are non-refundable and charged in full when you book.' },
  { label: 'Times', text: 'Check-in from 3pm, check-out by 10am.' },
];

export const ANSWERS = [
  {
    image: 'bathroom',
    alt: 'Clean shared bathroom with marble-look tiles at Azzurro',
    q: 'Is it clean?',
    a: 'Daily cleaning is part of every stay, and shared bathrooms are always stocked with toilet paper.',
  },
  {
    image: 'pod',
    alt: 'Bunk pods with dark privacy curtains in an Azzurro pod room',
    q: 'Will I get privacy in a shared room?',
    a: 'Every pod has a privacy curtain and charging points beside the bed. Want your own room? Potts Point and Central Sydney also have private rooms.',
  },
  {
    image: 'bed',
    alt: 'Made-up pod bed with white linen beside a window',
    q: 'Is it safe for solo travellers?',
    a: 'Guests must be 18 or older and show a passport or Australian driver licence at check-in. Common areas are covered by CCTV, female-only pod rooms are available, and the team is on WhatsApp 24/7.',
  },
  {
    image: 'street',
    alt: 'Balcony doors at an Azzurro property opening onto a leafy Sydney street',
    q: 'Is the location convenient?',
    a: 'Choose from three inner-city neighbourhoods: Potts Point by the harbour, Surry Hills near Central, or Pyrmont at Darling Harbour.',
  },
  {
    image: 'dining',
    alt: 'Azzurro dining room with round tables',
    q: 'What if my plans change?',
    a: 'Bookings are non-refundable, so be sure of your dates. If you’re unsure, message us on WhatsApp before you book and we’ll help you choose.',
  },
];

export const FAQ = [
  { q: 'Is Azzurro a pod hotel?', a: 'Yes. Azzurro offers capsule-style pod stays across Sydney with privacy curtains, charging points, Wi-Fi, shared facilities and free dinner every night. Selected private rooms are also available.' },
  { q: 'Is dinner really free?', a: 'Yes, a complimentary dinner is included in your booking. Let us know by 4pm if you’re attending so the chef can prepare enough food and we avoid waste.' },
  { q: 'What time are check-in and check-out?', a: 'Check-in starts from 3pm and check-out is by 10am.' },
  { q: 'Can I check in early?', a: 'Early check-in is subject to availability. If a guest is staying before you, your room will be ready from 3pm, but you can arrive earlier: we’ll give you a code for the common area and you can leave your luggage in the luggage room.' },
  { q: 'What is the cancellation policy?', a: 'All bookings are non-refundable. The full amount is charged at the time of booking, and no refunds are issued for cancellations, no-shows or early departures. This does not affect your rights under the Australian Consumer Law.' },
  { q: 'Can I request a bottom bunk?', a: 'Yes, when you book or at check-in. We do our best, but requests are subject to availability and can’t be guaranteed.' },
  { q: 'Can I pay with cash?', a: 'No. We accept Visa and Mastercard, credit or debit. A valid credit card is also required at check-in.' },
  { q: 'What do I need at check-in?', a: 'A valid credit card and a passport or Australian driver licence. All guests must be 18 or older.' },
  { q: 'Are there house rules I should know?', a: 'No smoking on the premises or within 10 metres of the property, no alcohol brought or consumed on the premises, and no pets.' },
];

// Hero tabs. Text repeats verified facts from PROPERTIES; the button searches the slide’s slug.
export const HERO_SLIDES = [
  {
    image: 'hero',
    slug: 'any',
    tab: 'All locations',
    title: 'Azzurro',
    kicker: 'Three Sydney locations',
    text: 'Curtained pods, female-only rooms and private rooms in Potts Point, Surry Hills and Pyrmont. Prices include taxes.',
    alt: 'Sydney Harbour Bridge at dusk, seen through a window beside a rattan mirror',
  },
  {
    image: 'potts-point',
    slug: 'potts-point',
    tab: 'Potts Point',
    title: 'Potts Point',
    kicker: '141–143 Victoria Street',
    text: 'Harbour-view pods, singles and private rooms, a female-only pod room and a full guest kitchen.',
    alt: 'Pod room at Azzurro Potts Point',
  },
  {
    image: 'central-sydney',
    slug: 'central-sydney',
    tab: 'Central Sydney',
    title: 'Central Sydney',
    kicker: 'Surry Hills',
    text: 'A female-only pod room with en-suite, pod twins and private rooms, laundry access and luggage storage.',
    alt: 'Pod room at Azzurro Central Sydney',
  },
  {
    image: 'darling-harbour',
    slug: 'darling-harbour',
    tab: 'Darling Harbour',
    title: 'Darling Harbour',
    kicker: 'Pyrmont',
    text: 'Pod rooms for 4, 6 or 8 guests, with en-suite pod rooms available.',
    alt: 'Pod room at Azzurro Darling Harbour',
  },
];

// Scrolling strip under the hero: verified inclusions only.
export const TICKER = [
  'Privacy curtains on every pod',
  'Female-only pod rooms',
  'Private rooms available',
  'Daily cleaning',
  'Free Wi-Fi',
  'Air conditioning and heating',
  'Luggage storage',
  'Help on WhatsApp 24/7',
  'Prices include taxes',
];

// Exact sentences from Google reviews shown on azzurrohotels.com (22 Dec 2026). Surnames shortened.
export const REVIEWS = [
  { quote: 'The rooms and beds are very clean.', name: 'Gabriel S.', property: 'Darling Harbour' },
  { quote: 'Hostel in a very good position to move around Sydney.', name: 'Heath L.', property: 'Central Sydney' },
  { quote: 'Very patient, welcoming and helpful!', name: 'Nicole D.', property: 'Darling Harbour' },
];
