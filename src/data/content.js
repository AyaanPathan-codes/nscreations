// ─────────────────────────────────────────────────────────────
//  All site content lives here. Photos are in /public/media/photos,
//  named by their original camera number (IMG_3414 → 3414.jpg).
// ─────────────────────────────────────────────────────────────
import { media } from '../lib/utils'
import photoLists from './photo-lists.json'
import { mediaUrl } from '../utils/media'
const p = (id) => media(`photos/${id}-lg.webp`)
export const studio = {
  name: 'NS Creations',
  logo: media('brand/logo.webp'), // 360px: footer, Google, share previews
  logoSm: media('brand/logo-sm.webp'), // 112px: menu bar and estimate card
  introLogo: media('brand/logo-intro.webp'), // opening screen logo, baked onto the intro's #131212 background (made from logo-intro.png)
  statement: 'Wedding photography and films for couples who care how their story is told.',
  email: 'info@nscreations.in', // replace with the studio's email
  phone: '+91 98600 92229',
  whatsappNumber: '+91 91755 22229',
  whatsapp:
    'https://wa.me/919175522229?text=' +
    encodeURIComponent('Hi NS Creations, I would like to enquire about my wedding.'),
  address: 'Vijapur Rd, Ratandeep Housing Society, Solapur, Maharashtra 413003',
  googleReviews: 'https://www.google.com/search?q=ns+creation+solapur',
  rating: '5.0',
  reviewCount: 34,
  instagram: 'https://instagram.com/nscreations.in',
  facebook: 'https://www.facebook.com/share/1Fp1i8AdQt/?mibextid=wwXIfr',
  youtube: 'https://www.youtube.com/@Nscreations.',
  instagramHandle: '@nscreations',
  basedIn: 'Solapur',
  serves: 'Maharashtra and beyond',
}
/**
 * The collections in the hero grid (reading order, left to right, top to bottom). Up to 9.
 * Photos come from src/data/photo-lists.json, made by:
 *   python scripts/make-photos.py --collection <slug> "<originals folder>"
 * To add a collection: run that for a new folder, then add an entry here with the same slug.
 * The captions (line) are placeholders: replace them with the studio's own words.
 */
const col = (slug) => photoLists[slug].map(({ name }) => media(`photos/${slug}/${name}-lg.webp`))
/** Real pixel size of each collection photo's -lg copy, by its path: lets the grid load a sharp enough copy. */
export const photoSizes = Object.fromEntries(
  Object.entries(photoLists).flatMap(([slug, items]) =>
    items.map(({ name, w, h }) => [media(`photos/${slug}/${name}-lg.webp`), { w, h }]),
  ),
)
export const categories = [
  { slug: 'engagement', name: 'Engagement', line: 'The first chapter, celebrated.', photos: col('engagement') },
  { slug: 'prewedding', name: 'Prewedding', line: 'Two of you, before the big day.', photos: col('prewedding') },
  { slug: 'food', name: 'Food', line: 'Every dish plated like a portrait.', photos: col('food') },
  { slug: 'couple', name: 'Couple', line: 'Close, quiet and completely unposed.', photos: col('couple') },
  { slug: 'portraits', name: 'Portraits', line: 'Beyond weddings: personal portraits.', photos: col('portraits') },
  { slug: 'haldi', name: 'Haldi', line: 'Turmeric, laughter and a lot of yellow.', photos: col('haldi') },
  { slug: 'bride', name: 'Bride', line: 'Red, gold and a smile she could not hide.', photos: col('bride') },
  { slug: 'product', name: 'Product', line: 'Handcrafted footwear, lit like a portrait.', photos: col('product') },
  {
    slug: 'baby-shower',
    name: 'Baby Shower',
    line: 'Waiting for the newest member of the family.',
    photos: col('baby-shower'),
  },
]
/*
 * Stories: one couple (or one bride) per story, photos from that single shoot.
 * The text describes only what the photographs show. Nadeem: to name the couple or the venue,
 * add it to the intro, but only with the couple's permission.
 * Photos are made with scripts/make-photos.py --collection story-<slug> (see photo-lists.json).
 */
const story = (slug) => col(`story-${slug}`)
export const stories = [
  {
    slug: 'by-the-water',
    title: 'By the Water',
    kind: 'Pre-wedding',
    excerpt: 'White and gold, old stone steps, and a morning soft with mist.',
    intro: [
      'They came dressed in white and gold: a kasavu-bordered saree for her, a crisp white shirt and mundu for him. The morning was misty, and the water behind them disappeared into a pale haze that made everything feel quiet.',
      'We moved between the old carved stone steps and the open riverbank. Some frames are close and still, her head resting on his shoulder against the dark stone. Others are wide and small, two figures walking hand in hand along the water, and one looks straight down from above, the pair of them tiny on the path between the trees.',
    ],
    gallery: story('by-the-water'),
  },
  {
    slug: 'teal-and-gold',
    title: 'Teal & Gold',
    kind: 'Bridal portraits',
    excerpt: 'A teal saree, heavy gold and a smile she kept giving away.',
    intro: [
      'A teal silk saree with a wide gold border, a gold waist belt, layers of temple jewellery and green glass bangles stacked with gold. With that much colour and detail, the light only needed to be soft and even.',
      'Between frames she fixed an earring, leaned into a doorway, and closed her eyes for a moment with the maang tikka catching the open sky. Those small in-between gestures are the photographs that feel most like her.',
    ],
    gallery: story('teal-and-gold'),
  },
  {
    slug: 'marigold-steps',
    title: 'Marigold Steps',
    kind: 'Haldi',
    excerpt: 'Garlands of marigold over old stone stairs, and two people in pastel.',
    intro: [
      'Strings of marigold hung in long arches over a flight of dark stone stairs, with flowers lining every step. Against all that yellow, the couple wore soft ivory and blush, hers embroidered with roses.',
      'We photographed them at the top of the stairs and halfway down, close together beneath the garlands. The closest frame is just their hands: henna, green bangles and a jasmine garland resting against embroidered silk.',
    ],
    gallery: story('marigold-steps'),
  },
  {
    slug: 'waiting-for-baby',
    title: 'Waiting for Baby',
    kind: 'Baby shower',
    excerpt: 'Two badges, Aai and Baba, and a family celebration in pastel.',
    intro: [
      'The backdrop was painted with peacocks and pastel flowers, with a carved gold chair waiting at the centre. She wore a sage saree with a coral border and flower jewellery; he matched her in soft pink.',
      'They wore two small badges that said it all: आई and बाबा, Aai and Baba. Our favourite frames are the unplanned ones: her laughing as he leaned in, and him kneeling beside her in front of the flowers.',
    ],
    gallery: story('waiting-for-baby'),
  },
  {
    slug: 'a-yellow-morning',
    title: 'A Yellow Morning',
    kind: 'Haldi',
    excerpt: 'A ring of lights, yellow silk and a stage covered in flowers.',
    intro: [
      'Everything about this haldi was yellow: his kurta, her silk saree, the curtains behind the stage. They stood together in front of a ring of warm lights, and he waited on a low gold seat for the haldi to begin.',
      'As the ceremony went on, the elders of the family took their turn under the floral arch, laughing as they shared the moment. A haldi is a family morning as much as a couple’s, and we wanted the photographs to show that.',
    ],
    gallery: story('a-yellow-morning'),
  },
  {
    slug: 'pink-and-navy',
    title: 'Pink & Navy',
    kind: 'Couple portraits',
    excerpt: 'A pink silk saree, a navy suit and a soft, bright background.',
    intro: [
      'A bright pink silk saree, a navy suit, and a background kept almost white so nothing would compete with them. We let the light wrap around them and kept the frames simple.',
      'Most of these photographs are about closeness: foreheads touching, his hand resting at the back of her head, her eyes closed. Very little posing was needed. They mostly forgot about the camera.',
    ],
    gallery: story('pink-and-navy'),
  },
].map((s) => ({ ...s, cover: s.gallery[0] }))
/**
 * Films stream from Cloudflare (media.nscreations.in/portfolio/films/<file name>), not from this site.
 * Upload the film there, then add it here with the exact same file name.
 * The first film is the big one. PLACEHOLDER TEXT on the two NS teasers: give them real titles.
 */
const film = (file) => mediaUrl(`films/${encodeURIComponent(file)}`)
export const films = [
  {
    title: 'Kedar & Shivani',
    meta: 'Wedding teaser film',
    credit: 'Film: Mr. Lightsketcher Studios',
    src: film('Kedar-Shivani Wedding-Teaser Film.mp4'),
    poster: media('films/kedar-shivani-poster.webp'),
  },
  // Posters are real frames taken from each film (Ns-Teaser-03 opens on black, so a frame from the middle).
  { title: 'NS Creations', meta: 'Studio teaser', src: film('Ns-Teaser(1).mp4'), poster: media('films/ns-teaser-1-poster.webp') },
  { title: 'NS Creations', meta: 'Studio teaser 03', src: film('Ns-Teaser-03.mp4'), poster: media('films/ns-teaser-03-poster.webp') },
]
/**
 * Behind the scenes clips. PLACEHOLDER TEXT: replace meta, title and text with the real stories.
 * To link a clip to a Journal article, add e.g. journal: 'one-window' (the article's slug).
 */
export const bts = [
  {
    meta: 'Hotel room',
    title: 'One light, one suit',
    text: 'One small light, moved a little at a time until the frame felt right.',
    src: media('bts/one-light.mp4'),
    poster: media('bts/one-light.webp'),
  },
  {
    meta: 'Wedding hall',
    title: 'Before the chairs fill up',
    text: 'A quiet hall, a few calm minutes, and time to check the screen and go again.',
    src: media('bts/empty-hall.mp4'),
    poster: media('bts/empty-hall.webp'),
  },
  {
    meta: 'Wedding ceremony',
    title: 'Close, but quiet',
    text: 'Near enough to catch every glance, quiet enough to be forgotten.',
    src: media('bts/ceremony.mp4'),
    poster: media('bts/ceremony.webp'),
  },
  {
    meta: 'Between takes',
    title: 'Not every minute is serious',
    text: 'Some of the best moments never make the final film.',
    src: media('bts/between-takes.mp4'),
    poster: media('bts/between-takes.webp'),
  },
]
export const experience = [
  {
    title: 'The Conversation',
    text: 'We begin by listening: to who you are as a couple, how you met, and what you hope to feel when you look back.',
  },
  {
    title: 'The Planning',
    text: 'Together we map every ceremony and celebration. Timings, light, places and the people who matter most.',
  },
  {
    title: 'The Celebration',
    text: 'On the day we work quietly and close, documenting real moments as they happen rather than directing them.',
  },
  {
    title: 'The Keepsakes',
    text: 'Your photographs arrive as a carefully curated collection, edited with restraint and made to be held and handed down.',
  },
]

/*
 * Photos for "The moments in between" carousel.
 * Leave it empty to show two photos from every collection (the default).
 * To use : put the photo in the photos folder, run scripts/make-photos.py, then list it here
 * by number, e.g. [p(3421), p(4788), p(7001)]. Any number of photos works.
 * Clicking a photo that is also in a collection opens that collection; any other photo opens full screen.
 */
// Its own photos, so the carousel never repeats the grid. Made with:
//   python scripts/make-photos.py --collection moments "photos" --pick "Bride/Bride/NS__8314.jpg,..."
export const moments = col('moments')

export const services = [
  {
    title: 'Wedding Photography',
    text: 'An edited collection documenting the ceremonies, portraits, family and candid moments across your wedding day.',
    image: p(3414),
  },
  {
    title: 'Pre-Wedding Portraits',
    text: 'A relaxed portrait session at a place you choose, with gentle posing guidance and a curated set of edited images.',
    image: p(7792),
  },
  {
    title: 'Wedding Films',
    text: 'A cinematic wedding film shaped around the vows, voices, music and movement of your celebration.',
    image: media('films/kedar-shivani-poster.webp'),
  },
  {
    title: 'Product Photography',
    text: 'Clear, considered product images that show the shape, finish and details of what you make.',
    image: p(7040),
  },
]
/**
 * Packages: copied from Nadeem's own quote cards (photos/packages, December 2026). Client names
 * and invoice numbers on those cards are private and never go on the site.
 * team: [role, people, days]. Roles are named in src/lib/packages.js.
 * album: the package includes an album, so extra pages (pagePrice each) can be added.
 */
const ADVANCE_70 = '70% advance to book, the rest after the event'
const ADVANCE_80 = '80% advance to book'
const TRAVEL = 'Travelling and accommodation are charged extra'
const KEPT = 'All photos and videos are kept for 6 months after the event'
const RAW_AFTER = 'Raw photos and videos are shared after payment'
export const packages = {
  // Extras a visitor can add in the builder. Prices from Nadeem (December 2026); one without a
  // price shows "Price on request" and Nadeem quotes it.
  extras: [
    { id: 'tp', name: 'Extra traditional photographer (per day)', price: 6000 },
    { id: 'tv', name: 'Extra traditional videographer (per day)', price: 6000 },
    { id: 'candid', name: 'Extra candid photographer (per day)', price: 8000 },
    { id: 'cinema', name: 'Extra cinematographer (per day)', price: 12000 },
    { id: 'drone', name: 'Drone (per day)', price: 7000 },
    { id: 'day', name: 'Extra day of coverage' },
    { id: 'reel', name: 'Instagram reel', price: 1200 },
  ],
  occasions: [
    {
      id: 'wedding',
      name: 'Wedding',
      pagePrice: 700,
      terms: [
        TRAVEL,
        'Extra album pages: ₹700 a page',
        KEPT,
        ADVANCE_70,
        'A housewarming (Griha Pravesh) shoot is charged separately',
        'A surprise gift from NS Creations',
      ],
      tiers: [
        {
          name: 'Bronze',
          price: 36000,
          album: true,
          team: [
            ['tp', 1, 2],
            ['tv', 1, 2],
          ],
          gives: ['30-page album, matt finish', '1 edited traditional video'],
          covers: ['2 haldi', 'Wedding'],
        },
        {
          name: 'Silver',
          price: 56000,
          album: true,
          team: [
            ['tp', 1, 2],
            ['tv', 1, 2],
            ['candid', 1, 2],
          ],
          gives: ['30-page album, matt finish', '1 edited traditional video', 'Candid photos (raw)'],
          covers: ['Haldi', 'Wedding', 'Reception'],
        },
        {
          name: 'Platinum',
          price: 85000,
          album: true,
          team: [
            ['tp', 1, 2],
            ['tv', 1, 2],
            ['candid', 1, 2],
            ['cinema', 1, 2],
          ],
          gives: [
            '30-page album, matt finish',
            '1 edited traditional video',
            'Candid photos (raw)',
            'Cinematic teaser',
            'Cinematic highlight film (up to 6 min)',
          ],
          covers: ['2 haldi', 'Sangeet', 'Wedding'],
        },
        {
          // From Nadeem's message (December 2026). No days given, so none are shown.
          name: 'Diamond',
          price: 160000,
          album: true,
          team: [
            ['tp', 2],
            ['tv', 1],
            ['cinema', 2],
            ['drone', 1],
          ],
          gives: [
            '50-page album, matt finish',
            'Cinematic coverage from two angles: wide and close',
            'Cinematic teaser',
            'Cinematic highlight film (7 to 8 min)',
            '2 wedding reels (15 to 30 sec)',
            'Couple interview video',
            'Mini album',
            'Calendar',
            'Family photo frame',
            'Couple photo frame',
            'Wooden pen drive with the couple’s names',
          ],
        },
      ],
    },
    {
      id: 'engagement',
      name: 'Engagement',
      pagePrice: 700,
      terms: [TRAVEL, KEPT, ADVANCE_70, 'A surprise gift from NS Creations'],
      tiers: [
        {
          name: 'Gold',
          price: 27000,
          album: true,
          team: [
            ['tp', 1, 1],
            ['tv', 1, 1],
          ],
          gives: ['20-page album', 'Traditional video (depending on the event)'],
        },
        {
          name: 'Platinum',
          price: 42000,
          album: true,
          team: [
            ['tp', 1, 1],
            ['tv', 1, 1],
            ['candid', 1, 1],
            ['cinema', 1, 1],
          ],
          gives: [
            '20-page album',
            'Traditional video (depending on the event)',
            'Cinematic teaser (1 min)',
            'Cinematic highlight film (up to 6 min)',
          ],
        },
      ],
    },
    {
      id: 'prewedding',
      name: 'Pre-wedding',
      pagePrice: 700,
      terms: [
        TRAVEL,
        'Extra album pages: ₹700 a page',
        KEPT,
        '70% advance to book',
        'A surprise gift from NS Creations',
      ],
      tiers: [
        {
          price: 75000,
          album: true,
          team: [
            ['cinema', 1, 2],
            ['candid', 1, 2],
            ['drone', 1, 2],
          ],
          gives: [
            '15-page album, matt finish',
            'Candid photos (raw)',
            'Cinematic teaser (1 min)',
            'Cinematic highlight film (2 songs)',
          ],
        },
      ],
    },
    {
      id: 'couple-trip',
      name: 'Couple trip shoot',
      terms: [TRAVEL, RAW_AFTER, KEPT, '70% advance to book', 'A surprise gift from NS Creations'],
      tiers: [
        {
          price: 20000,
          team: [
            ['cinema', 1, 1],
            ['candid', 1, 1],
          ],
          gives: [
            'Candid photos (raw)',
            'Cinematic teaser (1 min)',
            'Cinematic highlight film (4 to 6 min)',
            '5 reels',
          ],
        },
      ],
    },
    {
      id: 'haldi',
      name: 'Haldi',
      terms: [TRAVEL, KEPT, ADVANCE_70],
      tiers: [
        {
          name: 'Bronze',
          price: 11000,
          team: [
            ['tp', 1, 1],
            ['tv', 1, 1],
          ],
          gives: ['Photos (soft copy)', 'Edited traditional video'],
          covers: ['Haldi', 'Bangle ceremony'],
        },
      ],
    },
    {
      id: 'baby-shower',
      name: 'Baby shower',
      terms: [TRAVEL, KEPT, '70% advance to book', 'A surprise gift from NS Creations'],
      tiers: [
        {
          price: 11000,
          team: [
            ['tp', 1, 1],
            ['candid', 1, 1],
          ],
          gives: ['Photos (soft copy)', '1 invitation photo'],
        },
      ],
    },
    {
      id: 'naming',
      name: 'Naming ceremony',
      terms: [TRAVEL, KEPT, '70% advance to book', 'A surprise gift from NS Creations'],
      tiers: [
        {
          price: 26000,
          team: [
            ['tp', 1, 1],
            ['candid', 1, 1],
            ['cinema', 1, 1],
          ],
          gives: ['Edited cinematic video', 'Photos (soft copy)', '2 reels'],
        },
      ],
    },
    {
      id: 'birthday',
      name: 'Baby’s 1st birthday',
      terms: [TRAVEL, RAW_AFTER, KEPT, ADVANCE_80, 'A surprise gift from NS Creations'],
      tiers: [
        {
          name: 'Bronze',
          price: 12000,
          team: [
            ['tp', 1, 1],
            ['tv', 1, 1],
          ],
          gives: ['Raw photos', 'Edited traditional video (at least 30 min)', '15-page album (100 photos)'],
          covers: ['Birthday'],
        },
        {
          name: 'Silver',
          price: 18000,
          team: [
            ['tp', 1, 1],
            ['tv', 1, 1],
            ['candid', 1, 1],
          ],
          gives: ['Raw photos', 'Edited traditional video (at least 30 min)', '15-page album (100 photos)'],
          covers: ['Birthday'],
        },
      ],
    },
    {
      id: 'home-ceremony',
      name: 'Home ceremony',
      terms: [TRAVEL, RAW_AFTER, KEPT, ADVANCE_80, 'A surprise gift from NS Creations'],
      tiers: [
        {
          name: 'Bronze',
          price: 17000,
          team: [
            ['tp', 1, 1],
            ['tv', 1, 2],
          ],
          gives: ['Raw photos', 'Edited traditional video (at least 30 min)', '15-page album (100 photos)'],
          covers: ['Vastu Shanti pooja'],
        },
      ],
    },
    {
      id: 'corporate',
      name: 'Corporate event',
      terms: [
        TRAVEL,
        'Raw photos and videos are shared after full payment',
        KEPT,
        '70% advance to book',
        'A surprise gift from NS Creations',
      ],
      tiers: [
        {
          price: 15000,
          team: [
            ['tp', 1, 1],
            ['tv', 1, 1],
          ],
          gives: ['Raw photos', 'Raw traditional videos'],
        },
      ],
    },
    {
      id: 'interior',
      name: 'Interior photography',
      terms: [TRAVEL, RAW_AFTER, KEPT, '70% advance to book', 'A surprise gift from NS Creations'],
      tiers: [
        {
          price: 9000,
          team: [
            ['cinema', 1, 1],
            ['candid', 1, 1],
          ],
          gives: ['Raw photos and video', 'Priority video coverage'],
        },
      ],
    },
  ],
}
// Real Google reviews of NS Creation, Solapur (all 5 stars). Copied from Google, December 2026.
export const testimonials = [
  {
    who: 'Deepali Kotalwar',
    when: '4 months ago',
    quote:
      'Such an incredible experience! I attended a wedding recently where Nadeem and NS Creations team captured all the special moments. Beyond doing a fantastic job during the event, they were amazingly fast in sending over a copy of the photos via WhatsApp. It’s rare for guests to receive high-quality photos so quickly, and everyone truly appreciated the quick turnaround and wonderful communication. Outstanding service!',
  },
  {
    who: 'Dattatraya Kungulwar',
    when: '4 months ago',
    quote:
      'Nadeem and his team have done excellent and mooost memorable journey for me and my family in Kunal and Shefali’s marriage ceremony. Wonderful and most adorable photography Nadeem has done in this event. This memory will remain with us forever. Thanks to Nadeem and his whole team.',
  },
  {
    who: 'Rupa Pame',
    when: '4 months ago',
    quote:
      'NS Creations is really excellent. They captured every picture beautifully. They gave everyone proper attention and guided us with poses. All the photos turned out absolutely amazing.',
  },
  {
    who: 'Abhishek Sappandi',
    when: '10 months ago',
    quote:
      'Loved working with you all! Great collaboration and an excellent outcome. Really appreciate the dedication and the sleep compromises. Special mention to Nadeem and team for the photography, absolutely great at candid shots!',
  },
  {
    who: 'Karina Dodtalle',
    when: '5 months ago',
    quote:
      'Amazing photography... The editing was perfect, and every picture turned out beautifully. Thank you so much for capturing beautiful pictures!!',
  },
  {
    who: 'Deadlox 74',
    when: 'a year ago',
    quote:
      'NS Creation Team is hands down the best photography team! Their creativity, attention to detail, and passion for capturing the perfect moment are truly remarkable. Every shot feels natural, vibrant, and full of emotions. The team is very professional yet friendly, which makes the entire experience smooth and enjoyable.',
  },
  {
    who: 'Ashok Kumar Choudhary',
    when: '9 months ago',
    quote: 'Truly grateful to NS Creations photographer and team for your hard work and creativity. Loved every shot!',
  },
  {
    who: 'Kusum Choudhary',
    when: '9 months ago',
    quote:
      'Excellence service and attitude. Took the baby’s photo in less than a minute. Kind person and super talented, would definitely recommend.',
  },
]
export const journal = [
  {
    slug: 'quiet-minutes',
    tag: 'Wedding stories',
    title: 'Why we shoot the quiet minutes',
    excerpt: 'Some of the most meaningful frames happen between the formal moments.',
    image: story('pink-and-navy')[2],
    body: [
      'A wedding day has its milestones: the ceremony, the portraits, the first dance. They matter, and they deserve care. But the feeling of a day often lives in the spaces around them.',
      'A hand reaching across a room. A parent watching from the side. A shared breath before the next ritual begins. These moments are easy to miss when everyone is focused on what comes next.',
      'We try to stay close enough to notice and quiet enough to let things happen naturally. When you look back, the photographs can bring back more than the order of events. They can bring back how the day felt.',
    ],
  },
  {
    slug: 'paithani-details',
    tag: 'Details',
    title: 'Paithani, nath and green bangles',
    excerpt: 'Color, texture and small details give a portrait its own sense of place.',
    image: story('teal-and-gold')[3],
    body: [
      'Before a portrait becomes a picture of two people, it is already full of detail: the fall of a Paithani, the glint of a nath, the sound and color of bangles as someone moves.',
      'We look for the way these details sit together with the person wearing them. A close frame can hold the weave and light; a wider one can show how the clothing moves through the room and the celebration.',
      'The aim is not to separate an outfit from its wearer. It is to make photographs where the details belong to the memory of the day, just as they did in the moment.',
    ],
  },
  {
    slug: 'one-window',
    tag: 'Behind the scenes',
    title: 'Working with one window',
    excerpt: 'A single source of light can make a quiet portrait feel complete.',
    image: story('teal-and-gold')[1],
    body: [
      'Switch off the room lights and let one window or doorway do the work, and the light gets a clear direction. The face turns toward it, and the rest of the frame falls gently into shadow.',
      'We keep the setup simple and pay attention to small changes: a turn toward the light, a pause between poses, the way colour shifts as someone moves. There is no need to fill every corner of the frame.',
      'Sometimes a simple source of light is enough. It gives us room to notice expression, gesture and the small exchanges that make a portrait feel personal.',
    ],
  },
  {
    slug: 'old-stone',
    tag: 'Places',
    title: 'Old stone, carved walls',
    excerpt: 'A place can become part of the story without taking attention away from the people in it.',
    image: story('by-the-water')[4],
    body: [
      'A carved wall, a worn stone step or a patch of soft light can give a portrait a sense of place. These details add context, but they work best when the people remain at the center of the frame.',
      'We look for angles that let the architecture support the moment: a line that leads toward the couple, a quiet space away from the crowd, or a background that carries the texture of the day.',
      'The result is a photograph that remembers both who was there and where the moment happened. The setting becomes part of the story, held alongside the expressions and gestures that matter most.',
    ],
  },
]
/**
 * Privacy policy (/privacy/). Written from what the site actually does (December 2026): the enquiry
 * form goes through our Cloudflare Worker to email and Telegram; no analytics or tracking cookies;
 * the theme choice is kept in the visitor's browser; fonts are served from this site.
 * If any of that changes (e.g. Google Analytics is added), update this text and the date.
 */
export const privacy = {
  updated: '18 December 2026',
  sections: [
    {
      title: 'What we collect',
      text: [
        'When you send the enquiry form, we receive what you type in it: your names, email, mobile number, wedding date and location, the type of celebration and service, the package you chose and your message.',
        'If you message us on WhatsApp instead, we receive what you send there.',
      ],
    },
    {
      title: 'How we use it',
      text: [
        'Only to reply to your enquiry, plan your shoot and keep in touch about your booking. We never sell your details or share them with anyone for marketing.',
      ],
    },
    {
      title: 'Where it goes',
      text: [
        'The form is sent through Cloudflare, which hosts this website, straight to our own email and messaging app. WhatsApp messages are handled by WhatsApp under its own privacy policy.',
      ],
    },
    {
      title: 'Cookies and tracking',
      text: [
        'This website does not use analytics, advertising or tracking cookies. It only remembers whether you picked the light or dark look, and that choice stays in your own browser.',
      ],
    },
    {
      title: 'Photos on this website',
      text: [
        'The photos and films here are from our own shoots. If you appear in one and would like it taken down, tell us and we will remove it.',
      ],
    },
    {
      title: 'Your choices',
      text: [
        `You can ask us at any time what details we hold about you, or ask us to correct or delete them. Write to ${studio.email} or call ${studio.phone}.`,
      ],
    },
    {
      title: 'Changes',
      text: ['If we change how we handle your details, we will update this page and the date at the top.'],
    },
  ],
}
export const images = {
  philosophy: p(8413),
  portrait: media('misc/about-portrait.webp'), // Nadeem behind the camera (main)
  bts1: media('misc/bts-1.webp'), // Nadeem with a client
  experience: [p(3421), p(7799), p(9409)],
}
