// ALL COPY IN THIS FILE IS VERBATIM FROM THE OLD SITE (loughsideboatsales.co.uk, fetched 2026-11-12),
// with these exceptions, each listed in the delivery note:
//  - spelling fixes: "your selling" -> "you're selling", "an viewings" -> "and viewings", "exisiting" -> "existing",
//    "Adviced" -> "Advice", "theres" -> "there's", page title "Serviceinhg" -> "Servicing"
//  - designer notes that were published as copy are dropped ("Servicing box –", "Book a service link",
//    "3 boxes are stacked and not redable…", "About Loughside Boat Sales box –", "(will get a picture)")
//  - the homepage's second, near-duplicate "When your selling a boat…" sentence is dropped
//  - changes the owner asked for on 26 Nov 2026: hero line now ends "in Fermanagh"; "– not time-wasters" dropped;
//    the brokerage page's four extra text boxes removed; Detailing and Servicing merged into one Services page;
//    About replaced by Trailers; email is info@loughsideboatsales.co.uk everywhere; the enquiry form names Jonny.
//  - 30 Nov 2026: the homepage strapline "Sail into your next adventure…" removed at the owner's request.
// Neutral UI microcopy (button labels, form tick-boxes, counts) lives in the components.

export const site = {
  name: 'Loughside Boat Sales',
  short: 'Loughside',
  url: 'https://www.loughsideboatsales.co.uk',
  heroTitle: 'Loughside Boat Sales',
  intro: 'Independent boat brokerage, detailing and servicing in Fermanagh.',
  footerLine: 'Boat Brokerage and Services in Fermanagh',
  email: 'info@loughsideboatsales.co.uk',
  // Web3Forms access key for the contact form (public by design: it only lets the form send to the inbox set in the
  // Web3Forms account, and Web3Forms' free plan only accepts submissions sent from the visitor's browser).
  web3formsKey: '756795b4-3bb4-42f2-b548-8bc9f32a1c98',
  phone: { display: '07745 682988', tel: '+447745682988', who: 'Jonny' },
  phones: [
    { who: 'Jonny', display: '07745 682988', tel: '+447745682988' },
    { who: 'John', display: '07927 903935', tel: '+447927903935' },
  ],
  copyright: 'Loughside Boat Sales. All rights reserved.',
  instagram: { handle: '@loughside_boat_sales', url: 'https://www.instagram.com/loughside_boat_sales/' },
};

export const nav = [
  { href: '/boats-for-sale', label: 'Boats for Sale' },
  { href: '/brokerage', label: 'Brokerage' },
  { href: '/services', label: 'Services' },
  { href: '/trailers', label: 'Trailers' },
  { href: '/contact', label: 'Contact' },
];

// The four things Loughside does — one per propeller blade. Photos are the owner's own, all of boats on the water
// (his request, 26 Nov 2026: nothing on trailers). Text verbatim from the homepage service boxes
// and the Boats for Sale page intro.
export const offers = [
  { slug: 'boats-for-sale', href: '/boats-for-sale', title: 'Boats for Sale', text: 'Browse our current listings. Get in touch if you need a boat sourced or enquire what is coming to the market.', photo: 'cruiser-bow' },
  { slug: 'brokerage', href: '/brokerage', title: 'Boat Brokerage', text: 'Professional listings, photography and marketing to get your boat sold.', photo: 'ski-yellow' },
  { slug: 'detailing', href: '/services#detailing', title: 'Detailing', text: 'Professional gelcoat restorations to antifouling & interior cleaning.', photo: 'cuddy' },
  { slug: 'servicing', href: '/services#servicing', title: 'Servicing', text: 'Routine servicing to maintenance and repairs.', photo: 'wake' },
];

// Homepage gallery: the owner's own photos of boats on the water (WhatsApp, 26 Nov 2026), watermarked with the logo
// at his request (29 Nov) — built by scripts/add-photos.mjs; keep each tile's `wide`/`pos` in step with that script. Added 27 Nov while he
// decides whether to keep it — remove <Gallery /> from HomePage.astro to drop it. The first 9 show (3 rows on a
// desktop); "Show all" reveals the rest. `wide` tiles take two columns; `pos` steers the crop.
export const gallery: { photo: string; alt: string; wide?: boolean; pos?: string }[] = [
  { photo: 'gal-p17', alt: 'Sports cruiser on still water, reflected in the lough', wide: true, pos: '50% 46%' },
  { photo: 'gal-p03', alt: 'Red and white ski boat moored by the reeds', pos: '50% 44%' },
  { photo: 'gal-p10', alt: 'Red ski boat under way on the lough' },
  { photo: 'gal-p01', alt: 'Bowrider with a blue canopy on the lough' },
  { photo: 'gal-p13', alt: 'Yellow wakeboard boat on the lough', wide: true, pos: '50% 58%' },
  { photo: 'gal-p18', alt: 'Sports cruiser on the lough at dusk', pos: '58% 50%' },
  { photo: 'gal-p20', alt: 'Bowrider with a wakeboard tower at a pontoon' },
  { photo: 'slipway', alt: 'Red and white bowrider at a slipway', pos: '55% 40%' },
  { photo: 'gal-p26', alt: 'Ski boat with a tower on calm blue water', wide: true },
  { photo: 'gal-p27', alt: 'Ski boat on the lough under a blue sky' },
  { photo: 'gal-p05', alt: 'Cabin cruiser on the lough' },
  { photo: 'gal-p07', alt: 'Sports cruiser heading towards the camera' },
  { photo: 'gal-p21', alt: 'Bowrider moored at a jetty' },
  { photo: 'gal-p25', alt: 'Wake boat on the lough', pos: '50% 40%' },
  { photo: 'gal-p06', alt: 'Bowrider with a wakeboard tower on the lough' },
  { photo: 'gal-p23', alt: 'Boats moored at a jetty in the evening', wide: true, pos: '50% 60%' },
];

export const home = {
  title: 'Loughside | Boat Sales',
  whySell: {
    title: 'Why sell your boat with Loughside?',
    lead: 'When you’re selling a boat, you want straight advice and serious buyers.',
    listIntro: 'With Loughside Boat Sales you get:',
    list: [
      'Honest valuations and clear communication throughout the sale',
      'Professional photos and well-presented listings',
      'All enquiries and viewings handled',
      'Competitive commission rates',
      'Local knowledge',
    ],
  },
  ready: {
    title: 'Ready to talk about your boat?',
    text: 'Whether you’re selling, buying or need help sourcing a boat or maintaining your boat get in touch',
  },
};

export const boatsPage = {
  title: 'Boats for Sale | Loughside',
  h1: 'Boats for sale',
  intro: 'Browse our current listings. Get in touch if you need a boat sourced or enquire what is coming to the market.',
};

export const sellBand = {
  title: 'Thinking of selling your boat?',
  text: 'We can photograph, list and handle enquiries for you.',
};

export const brokerage = {
  title: 'Brokerage | Loughside',
  h1: 'Brokerage',
  intro: 'Professional listings, photography and marketing to get your boat sold.',
  cta: 'Request a valuation',
  steps: [
    { title: 'Free valuation & chat', text: 'We’ll discuss your boat, history and ideal sale price, then agree a realistic marketing price together.' },
    { title: 'Photos, listing & marketing', text: 'We handle photos, description writing and listings, and promote your boat to our network of buyers.' },
    { title: 'Viewings & sale completion', text: 'We manage enquiries, viewings and negotiation, keeping you updated throughout.' },
  ],
  whyTitle: 'Why choose Loughside',
  why: [
    'Professional photography and videos',
    'Detailed listing with honest description',
    'Promotion throughout our existing contacts',
    'Advice on pricing, offers and negotiation',
    'Support with paperwork and handover',
  ],
};

// Detailing and Servicing now share one Services page (the owner's request); each keeps its own copy.
export const services = {
  title: 'Services | Loughside',
  h1: 'Services',
  intro: 'Professional gelcoat restorations to antifouling & interior cleaning, and routine servicing to maintenance and repairs.',
};

export const detailing = {
  h1: 'Boat Detailing',
  intro: 'Professional gelcoat restorations to antifouling & interior cleaning.',
  cta: 'Request detailing quote',
  boxes: ['Gelcoat restoration', 'Marine ceramic coating', 'Interior and teak cleaning'],
  whyTitle: 'Why choose Loughside for detailing',
  why: [
    'Over 20 years experience',
    'Professional wet sanding, compounding & polishing',
    'Professional marine grade ceramic coating',
    'Cover cleaning & reproofing',
    'Teak cleaning',
    'Interior cleaning',
    'Bilge & Engine cleaning',
    'Antifouling',
    'Lift outs and hull cleans',
  ],
  band: { title: 'Want your boat looking its best?', text: 'We can wash, polish and protect your boat, ready for the season or for sale.' },
};

export const servicing = {
  h1: 'Boat Servicing',
  intro: 'Routine servicing to maintenance and repairs',
  cta: 'Book a service',
  boxes: ['Engine & Drive service', 'Winterising', 'Diagnostics, Repairs & Safety Checks'],
  whyTitle: 'Why choose Loughside for servicing',
  why: [
    'Professional engine & drive service',
    'Routine maintenance checks',
    'Breakdown call outs',
    'Battery checks',
    'Winterisation packages',
    'Boat transportation',
  ],
  band: { title: 'Want your boat running at its best?', text: 'We can service and maintain your boat so it’s ready for every trip – and spot issues before they become problems' },
};

// The About page was replaced by Trailers at the owner's request; the homepage keeps this short About section.
export const about = {
  intro: 'Loughside Boat Sales is an independent boat brokerage based on Lough Erne. We help our customers to buy, sell and source the right boats for them. A service run by boat owners for boat owners.',
};

// Trailers: the owner asked for 'dealer' (1 Dec) and for the brand to be Vanclaes (4 Dec). More information to follow.
export const trailers = {
  title: 'Trailers | Loughside',
  h1: 'Trailers',
  intro: 'Loughside Boat Sales are dealers for Vanclaes Trailers.',
  cta: 'Enquire about a trailer',
  brand: 'Vanclaes Trailers',
  statement: 'We are dealers for Vanclaes Trailers.',
  text: 'More information is coming soon. To talk about a trailer for your boat, call Jonny or send an enquiry.',
};

export const contact = {
  title: 'Contact | Loughside',
  h1: 'Contact Loughside Boat Sales',
  intro: 'Ready to talk about buying, selling or looking after your boat? Get in touch.',
  formTitle: 'Send an enquiry',
  formIntro: 'Tell us a little about what you’re looking for and Jonny will reply with some options and next steps.',
  fields: { name: 'Name', email: 'Email Address', phone: 'Phone Number', message: 'Message', submit: 'Submit' },
};
