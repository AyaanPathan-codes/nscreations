// ─────────────────────────────────────────────────────────────
//  All site content lives here. Photos are in /public/media/photos,
//  named by their original camera number (IMG_3414 → 3414.jpg).
// ─────────────────────────────────────────────────────────────
import { media } from '../lib/utils'
const p = (id) => media(`photos/${id}-lg.webp`)
export const studio = {
  name: 'NS Creations',
  logo: media('brand/logo.webp'),
  introLogo: media('brand/logo-intro.webp'), // opening screen logo, baked onto the intro's #131212 background (made from logo-intro.png)
  statement: 'Wedding photography and films for couples who care how their story is told.',
  email: 'info@nscreations.in', // replace with the studio's email
  phone: '+91 98600 92229',
  whatsappNumber: '+91 91755 22229',
  whatsapp: 'https://wa.me/919860092229?text=' + encodeURIComponent('Hi NS Creations, I would like to enquire about my wedding.'),
  // Enquiries are emailed here (via FormSubmit). Leave empty until the studio's Gmail is ready;
  // until then the form hands the details over to WhatsApp instead.
  enquiryEmail: 'info@nscreations.in',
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
/** The nine collections in the hero grid (reading order, left to right, top to bottom). */
export const categories = [
  {
    slug: 'the-bride',
    name: 'The Bride',
    line: 'Red, gold and a smile she could not hide.',
    photos: [p(3414), p(3421), p(3420)],
  },
  {
    slug: 'getting-ready',
    name: 'Getting Ready',
    line: 'One window, warm light, the final fastening.',
    photos: [p(4765), p(4788), p(4766)],
  },
  {
    slug: 'couple-portraits',
    name: 'Couple Portraits',
    line: 'Close, quiet and completely unposed.',
    photos: [p(7752), p(7753), p(5076)],
  },
  { slug: 'engagement', name: 'Engagement', line: 'The first chapter, celebrated.', photos: [p(2984), p(2986)] },
  {
    slug: 'ceremony',
    name: 'The Ceremony',
    line: 'Rituals, roses and a shared laugh.',
    photos: [p(9812), p(9409), p(9413)],
  },
  {
    slug: 'paithani',
    name: 'Paithani & Nauvari',
    line: 'Heirloom silk and the gold that goes with it.',
    photos: [p(5268), p(5273), p(5475)],
  },
  {
    slug: 'pre-wedding',
    name: 'Pre-Wedding',
    line: 'A garden afternoon in green and gold.',
    photos: [p(7792), p(7813), p(7800), p(7799)],
  },
  {
    slug: 'celebrations',
    name: 'Celebrations',
    line: 'Colour, music and the people you love.',
    photos: [p(7002), p(7001), p(7003)],
  },
  {
    slug: 'portraits',
    name: 'Portraits',
    line: 'Beyond weddings: personal and fitness portraits.',
    photos: [p(7040), p(7014), p(7012), p(7042)],
  },
]
// Short stories written for the mock. Swap in the couples' names and real details.
export const stories = [
  {
    slug: 'window-light',
    title: 'Window Light',
    kind: 'Wedding portraits',
    excerpt: 'One window, late sun, and two people getting ready to say yes.',
    intro: [
      'We switched off every lamp in the room and let a single window do the work. The light fell in squares across the wall and caught the red of his stole, the gold at her neck, the green of her nauvari.',
      'Between frames they kept looking for each other. The photograph of the ring happened in the last minute of sun, almost by accident, and it is the one they framed first.',
    ],
    cover: p(5475),
    gallery: [p(5475), p(4765), p(4788), p(4766), p(5076)],
  },
  {
    slug: 'green-and-gold',
    title: 'Green & Gold',
    kind: 'Pre-wedding',
    excerpt: 'A paithani the colour of the garden, and laughter that would not stay still.',
    intro: [
      'She chose a green paithani and the garden seemed to agree with her. We walked slowly between the trees and stopped wherever the light softened.',
      'Most of the frames we love came between poses: a hand raised to hide a smile, a nath catching the sun, his forehead resting against hers for a moment longer than planned.',
    ],
    cover: p(7792),
    gallery: [p(7792), p(7813), p(7800), p(7799)],
  },
  {
    slug: 'pink-pheta',
    title: 'Pink Pheta',
    kind: 'Wedding ceremony',
    excerpt: 'Roses, mundavalya and a namaste that turned into a laugh.',
    intro: [
      'Ceremonies move quickly, so we stay close and quiet. The pink phetas set the colour of the whole day.',
      'Halfway through the rituals they bowed to each other, foreheads almost touching, and both of them burst out laughing. Later, away from the crowd, she stood at a carved wooden balcony and the house went still for a minute before the evening began.',
    ],
    cover: p(9812),
    gallery: [p(9812), p(9409), p(9413)],
  },
  {
    slug: 'blush-and-ivory',
    title: 'Blush & Ivory',
    kind: 'Engagement',
    excerpt: 'Pastel lights, pink silk and a walk down the aisle hand in hand.',
    intro: [
      'The stage was full of colour, so we kept the portraits simple and close. A pink silk saree, an ivory sherwani and a few quiet minutes between guests.',
      'They leaned in, forgot about the camera, and that is where these photographs come from.',
    ],
    cover: p(7002),
    gallery: [p(7002), p(7001), p(7003)],
  },
]
export const films = [
  {
    title: 'Kedar & Shivani',
    meta: 'Wedding teaser film',
    credit: 'Film: Mr. Lightsketcher Studios',
    src: media('films/kedar-shivani-teaser.mp4'),
    poster: media('films/kedar-shivani-poster.webp'),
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
export const moments = []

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
  } 
]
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
    image: p(7753),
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
    image: p(5273),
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
    image: p(4788),
    body: [
      'For this set of portraits, we switched off the room lights and worked with the light coming through one window. It gave us a clear direction to follow and let the room fall gently into shadow.',
      'We kept the setup simple and paid attention to small changes: a turn toward the light, a pause between poses, the way color shifted as the couple moved. There was no need to fill every corner of the frame.',
      'Sometimes a simple source of light is enough. It gives us room to notice expression, gesture and the small exchanges that make a portrait feel personal.',
    ],
  },
  {
    slug: 'carved-balconies',
    tag: 'Places',
    title: 'Old houses, carved balconies',
    excerpt: 'A place can become part of the story without taking attention away from the people in it.',
    image: p(9413),
    body: [
      'A carved balcony, a worn doorway or a patch of late light can give a portrait a sense of place. These details add context, but they work best when the people remain at the center of the frame.',
      'We look for angles that let the architecture support the moment: a line that leads toward the couple, a quiet space away from the crowd, or a background that carries the texture of the day.',
      'The result is a photograph that remembers both who was there and where the moment happened. The setting becomes part of the story, held alongside the expressions and gestures that matter most.',
    ],
  },
]
export const images = {
  philosophy: p(5076),
  portrait: media('misc/about-portrait.webp'), // Nadeem behind the camera (main)
  bts1: media('misc/bts-1.webp'), // Nadeem with a client
  experience: [p(3421), p(7799), p(9409)],
}
