/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Artist, ScheduleItem, FAQItem, Testimonial, TicketTier, PlayableTrack } from './types';

export const ARTISTS_DATA: Artist[] = [
  {
    id: 'krystal-void',
    name: 'Krystal Void',
    genre: 'EDM',
    day: 1,
    stage: 'Eclipse Stage',
    time: '10:00 PM - 11:30 PM',
    image: 'https://images.unsplash.com/photo-1516873240891-4bf014598ab4?auto=format&fit=crop&w=600&q=80',
    isHeadliner: true,
    popularity: 98,
    biography: 'Known worldwide for pioneering high-energy holographic visuals combined with heavy basslines and ecstatic synth progressions. Fresh off a sold-out European arena tour, they return to California with their brand-new "Infinity Sphere" spatial stage concept.',
    socials: {
      instagram: 'https://instagram.com/krystalvoid',
      twitter: 'https://twitter.com/krystalvoid',
      spotify: 'https://spotify.com'
    }
  },
  {
    id: 'chroma-keys',
    name: 'The Chroma Keys',
    genre: 'INDIE',
    day: 2,
    stage: 'Mirage Stage',
    time: '09:30 PM - 11:00 PM',
    image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=600&q=80',
    isHeadliner: true,
    popularity: 95,
    biography: 'An indie electronic force mixing analog drum machines, atmospheric guitars, and velvet dream-pop vocals. Formed in San Francisco, The Chroma Keys capture the golden state coastal vibes in their cinematic live sets.',
    socials: {
      instagram: 'https://instagram.com',
      spotify: 'https://spotify.com',
      website: 'https://thechromakeys.com'
    }
  },
  {
    id: 'solaris-beats',
    name: 'Solaris Beats',
    genre: 'HOUSE',
    day: 3,
    stage: 'Cosmic Oasis',
    time: '09:45 PM - 11:30 PM',
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80',
    isHeadliner: true,
    popularity: 97,
    biography: 'The unstoppable French-house maestro, delivering sun-drenched disco loops and pumping modern subbass. Renowned for turning coastal beaches into roaring open-air clubs in seconds.',
    socials: {
      instagram: 'https://instagram.com',
      twitter: 'https://twitter.com',
      spotify: 'https://spotify.com'
    }
  },
  {
    id: 'neon-sunrise',
    name: 'Neon Sunrise',
    genre: 'HOUSE',
    day: 1,
    stage: 'Cosmic Oasis',
    time: '08:00 PM - 09:30 PM',
    image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=600&q=80',
    isHeadliner: false,
    popularity: 88,
    biography: 'A duo famous for deep, melodic house infused with acoustic ethnic instruments. Perfect for California sunset golden hours, drifting between tribal rhythms and deep tech basslines.',
    socials: {
      instagram: 'https://instagram.com',
      spotify: 'https://spotify.com'
    }
  },
  {
    id: 'deep-spectrum',
    name: 'Deep Spectrum',
    genre: 'TECHNO',
    day: 1,
    stage: 'Mirage Stage',
    time: '08:30 PM - 09:45 PM',
    image: 'https://images.unsplash.com/photo-1542124467-3312132f6f15?auto=format&fit=crop&w=600&q=80',
    isHeadliner: false,
    popularity: 84,
    biography: 'Underground Berlin-inspired industrial techno with modular synth experiments. Immersive, dark, fast-paced, and designed for late-night strobelights.',
    socials: {
      instagram: 'https://instagram.com',
      twitter: 'https://twitter.com'
    }
  },
  {
    id: 'rhythm-ray',
    name: 'Rhythm Ray',
    genre: 'HIP-HOP',
    day: 2,
    stage: 'Eclipse Stage',
    time: '08:00 PM - 09:15 PM',
    image: 'https://images.unsplash.com/photo-1525686633974-a0a62d4b43d4?auto=format&fit=crop&w=600&q=80',
    isHeadliner: false,
    popularity: 91,
    biography: 'LA-born lyricist driving forward-thinking hip-hop over lush, jazz-hop, and futuristic electronic beats. An explosive stage presence equipped with a live band.',
    socials: {
      instagram: 'https://instagram.com',
      twitter: 'https://twitter.com',
      spotify: 'https://spotify.com'
    }
  },
  {
    id: 'astra-luna',
    name: 'Astra Luna',
    genre: 'POP',
    day: 2,
    stage: 'Cosmic Oasis',
    time: '07:30 PM - 08:45 PM',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
    isHeadliner: false,
    popularity: 89,
    biography: 'A dreamy pop collective crafting stellar anthems with analog vocal synthesizers, acoustic harps, and massive stadium drum patterns.',
    socials: {
      instagram: 'https://instagram.com',
      website: 'https://astraluna.space'
    }
  },
  {
    id: 'kairo-dusk',
    name: 'Kairo Dusk',
    genre: 'TECHNO',
    day: 3,
    stage: 'Mirage Stage',
    time: '08:00 PM - 09:20 PM',
    image: 'https://images.unsplash.com/photo-1574391884720-bbc3740c59d1?auto=format&fit=crop&w=600&q=80',
    isHeadliner: false,
    popularity: 86,
    biography: 'Atmospheric techno soundscapes that carry high intensity and sweeping build-ups. Famous for their hypnotic visuals and heavy modular sub-bass loops.',
    socials: {
      instagram: 'https://instagram.com',
      twitter: 'https://twitter.com'
    }
  },
  {
    id: 'vapor-flite',
    name: 'Vapor Flite',
    genre: 'INDIE',
    day: 3,
    stage: 'Eclipse Stage',
    time: '06:30 PM - 07:45 PM',
    image: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=600&q=80',
    isHeadliner: false,
    popularity: 83,
    biography: 'Nostalgic synthwave multi-instrumentalist mixing 80s tape compression, retro electric guitars, and high-vistas, sunset-driven vocals.',
    socials: {
      instagram: 'https://instagram.com',
      spotify: 'https://spotify.com'
    }
  },
  {
    id: 'echo-canyon',
    name: 'Echo Canyon',
    genre: 'INDIE',
    day: 1,
    stage: 'Mirage Stage',
    time: '06:30 PM - 07:45 PM',
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=600&q=80',
    isHeadliner: false,
    popularity: 80,
    biography: 'Folk-gaze indie rock with swelling violins, acoustic fingerpicking, and roaring walls of overdrive. The perfect sunset-soundtrack.',
    socials: {
      instagram: 'https://instagram.com',
      website: 'https://echocanyon.music'
    }
  }
];

export const SCHEDULE_DATA: ScheduleItem[] = [
  // Day 1
  {
    id: 's1',
    artistId: 'echo-canyon',
    artistName: 'Echo Canyon',
    timeStart: '06:30 PM',
    timeEnd: '07:45 PM',
    stage: 'Mirage Stage',
    day: 1,
    description: 'Acoustic landscape and folk-gaze sunset opener.'
  },
  {
    id: 's2',
    artistId: 'neon-sunrise',
    artistName: 'Neon Sunrise',
    timeStart: '08:00 PM',
    timeEnd: '09:30 PM',
    stage: 'Cosmic Oasis',
    day: 1,
    description: 'Golden hour deep melodic house and live acoustic wind instruments.'
  },
  {
    id: 's3',
    artistId: 'deep-spectrum',
    artistName: 'Deep Spectrum',
    timeStart: '08:30 PM',
    timeEnd: '09:45 PM',
    stage: 'Mirage Stage',
    day: 1,
    description: 'Immersive industrial Berlin-style live modular techno set.'
  },
  {
    id: 's4',
    artistId: 'krystal-void',
    artistName: 'Krystal Void',
    timeStart: '10:00 PM',
    timeEnd: '11:30 PM',
    stage: 'Eclipse Stage',
    day: 1,
    description: 'Headlining spatial audiovisual holographic grand set.'
  },

  // Day 2
  {
    id: 's5',
    artistId: 'astra-luna',
    artistName: 'Astra Luna',
    timeStart: '07:30 PM',
    timeEnd: '08:45 PM',
    stage: 'Cosmic Oasis',
    day: 2,
    description: 'Indie-pop dream anthems and analog voice synthesis.'
  },
  {
    id: 's6',
    artistId: 'rhythm-ray',
    artistName: 'Rhythm Ray',
    timeStart: '08:00 PM',
    timeEnd: '09:15 PM',
    stage: 'Eclipse Stage',
    day: 2,
    description: 'Futuristic hip-hop backed by a live six-piece neo-jazz band.'
  },
  {
    id: 's7',
    artistId: 'chroma-keys',
    artistName: 'The Chroma Keys',
    timeStart: '09:30 PM',
    timeEnd: '11:00 PM',
    stage: 'Mirage Stage',
    day: 2,
    description: 'Synthwave, cinematic guitars, dream-pop headliner performance.'
  },

  // Day 3
  {
    id: 's8',
    artistId: 'vapor-flite',
    artistName: 'Vapor Flite',
    timeStart: '06:30 PM',
    timeEnd: '07:45 PM',
    stage: 'Eclipse Stage',
    day: 3,
    description: 'Retro-synth nostalgia and guitar sunset solo session.'
  },
  {
    id: 's9',
    artistId: 'kairo-dusk',
    artistName: 'Kairo Dusk',
    timeStart: '08:00 PM',
    timeEnd: '09:20 PM',
    stage: 'Mirage Stage',
    day: 3,
    description: 'Hypnotic warehouse-techno waves and deep sub-bass loops.'
  },
  {
    id: 's10',
    artistId: 'solaris-beats',
    artistName: 'Solaris Beats',
    timeStart: '09:45 PM',
    timeEnd: '11:30 PM',
    stage: 'Cosmic Oasis',
    day: 3,
    description: 'French-Disco and modern house closure with firework visualizers.'
  }
];

export const TESTIMONIALS_DATA: Testimonial[] = [
  {
    id: 't1',
    name: 'Sarah Jenkins',
    role: 'VIP Attendee 2025',
    text: 'Absolutely the best festival experience of my life. The beach stage at sunset felt like another planet. The laser show during the headliner sent shivers down my spine. Getting VIP was so worth the express entrance!',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80',
    badge: 'Front-Row Legend'
  },
  {
    id: 't2',
    name: 'Marcus Chen',
    role: 'Beat Producer',
    text: 'As an audiophile, the sound engineering on the Mirage Stage was immaculate. Perfect clear lows that rattle your bones but do not distort. This is a premium festival tailored for people who truly live for electronic music.',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    badge: 'Music Aficionado'
  },
  {
    id: 't3',
    name: 'Elena Rostova',
    role: 'Travel Vlogger',
    text: 'Perfect organization. Usually, festival parking and shuttles are a total nightmare, but the Neon Shuttles ran like clockwork. Getting and verifying the tickets took literally seconds at the gates!',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    badge: 'Frequent Traveler'
  }
];

export const FAQ_DATA: FAQItem[] = [
  {
    id: 'faq1',
    category: 'Tickets',
    question: 'How do I upgrade to the VIP Experience or Backstage Pass?',
    answer: 'You can select the corresponding ticket level directly in our tickets module below. If you already purchased a Regular Pass, you can present your booking code at our customer service portal near the entrance lobby to upgrade, subject to availability.'
  },
  {
    id: 'faq2',
    category: 'Tickets',
    question: 'Are tickets refundable or transferable?',
    answer: 'Tickets are non-refundable, but they are fully transferable! You can easily update the name on the ticket PDF directly through your booking receipt confirmation email up to 24 hours before Day 1 kicks off.'
  },
  {
    id: 'faq3',
    category: 'Venue & Parking',
    question: 'Where is Neon Oasis Festival located, and when do gates open?',
    answer: 'The event is hosted on the spectacular sands of Pacific Outlook Dunes in SoCal, California. Gates open daily at 2:00 PM, with acoustic sets beginning at 3:30 PM. Music scheduled on main stages shuts down at midnight, but the ambient beach camp runs till 2:00 AM.'
  },
  {
    id: 'faq4',
    category: 'Venue & Parking',
    question: 'Is parking available on site, and how much is it?',
    answer: 'Yes! We have secure on-site beach parking available. Parking passes can be pre-ordered inside our tickets booking flow for $25/day (normally $45/day if purchased on site). EV fast charging stations are available on a first-come, first-served basis!'
  },
  {
    id: 'faq5',
    category: 'Shuttles & Travel',
    question: 'Are there free shuttles from hotels?',
    answer: 'Absolutely! Our free neon shuttles circulate continuously every 15 minutes starting at 1:30 PM from the 4 primary partner hotel droppoints in downtown Cali Coast and the local train station. Simply show your festival wristband or mobile ticket receipt to hop on.'
  },
  {
    id: 'faq6',
    category: 'Security & Camping',
    question: 'What items are forbidden inside the festival grounds?',
    answer: 'Forbidden items include glass containers, professional camera rigs (unless you have a media badge), drones, weapons of any sort, outside alcohol, and high-intensity lasers. Refillable water bottles (up to 1L) and personal cameras are highly encouraged!'
  }
];

export const TICKET_TIERS_DATA: TicketTier[] = [
  {
    id: 'early_bird',
    name: 'Early Bird Pass',
    price: 189,
    originalPrice: 249,
    description: 'Perfect for fast-acting music lovers. Full 3-day access to all stages.',
    perks: [
      'Full 3-Day general entrance',
      'Access to three epic music stages',
      'Free beach lounge entrance before 4PM',
      'Interactive souvenir booklet'
    ],
    availability: 'Low Stock',
    badge: 'Limited Promo',
    totalQuantity: 200,
    soldQuantity: 178
  },
  {
    id: 'regular',
    name: 'Regular 3-Day Pass',
    price: 289,
    description: 'General admission pass. Standard access to all artists and beach areas.',
    perks: [
      'Full 3-Day entry and beach access',
      'Unlimited terminal shuttles',
      'Access to Eclipse, Cosmic, and Mirage stages',
      'Access to 40+ artisan food popups'
    ],
    availability: 'Available',
    badge: 'Popular Choice',
    totalQuantity: 1500,
    soldQuantity: 620
  },
  {
    id: 'vip',
    name: 'VIP Cosmic Experience',
    price: 549,
    originalPrice: 650,
    description: 'Ultimate beachfront luxury. Fast-track entry, side-stage decks, and private bars.',
    perks: [
      'Express VIP express gate entry lines',
      'Elevated side-stage viewing VIP decks',
      'Complimentary welcome California craft beers',
      'Luxury air-conditioned private restrooms',
      'Exclusive limited edition merch kit'
    ],
    availability: 'Selling Fast',
    badge: 'Elite Choice',
    totalQuantity: 300,
    soldQuantity: 215
  },
  {
    id: 'backstage',
    name: 'Ultimate Artist Access',
    price: 1299,
    description: 'Unmatched 3-day premium access with artist area meetups and catering.',
    perks: [
      'Exclusive Backstage Artist lounge access',
      'Artist Meet & Greet options',
      'All-inclusive premium buffet & open premium bar',
      'Prime front-row fenced-off pit pass',
      'Private luxury shuttle transfer direct to dune'
    ],
    availability: 'Low Stock',
    badge: 'Once in a lifetime',
    totalQuantity: 40,
    soldQuantity: 32
  }
];

export const PLAYABLE_TRACKS: PlayableTrack[] = [
  {
    id: 'track1',
    title: 'Pacific Dune Whisper',
    artist: 'Neon Wave Synthesizer',
    frequency: 220, // A3
    type: 'sine',
    tempo: 110
  },
  {
    id: 'track2',
    title: 'Cyber Sunrise Pulse',
    artist: 'Eclipse Live Sequence',
    frequency: 329.63, // E4
    type: 'triangle',
    tempo: 124
  },
  {
    id: 'track3',
    title: 'Cosmic Ocean Rave',
    artist: 'Void Modular Patch',
    frequency: 146.83, // D3
    type: 'sawtooth',
    tempo: 128
  }
];
