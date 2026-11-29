/**
 * The release board. Every countdown on the site comes from this list.
 *
 * - `date` is the US theatrical date (YYYY-MM-DD). Countdowns hit zero at
 *   midnight in the visitor's own time zone on that day.
 * - `status: 'tentative'` marks dates that are widely reported but not yet
 *   locked in by the studio.
 * - `code` is the three-letter "flight code" shown on the board.
 * - `hue` (0–360) tints the title's ticket tile.
 *
 * To add a title, append an entry. Order doesn't matter; the board sorts by date.
 */

export type Franchise =
  | 'Marvel'
  | 'Spider-Man'
  | 'DC'
  | 'Star Wars'
  | 'Animation'
  | 'Video Game'
  | 'Sci-Fi'
  | 'Fantasy'
  | 'Horror'
  | 'Adventure'

export type Release = {
  slug: string
  code: string
  title: string
  studio: string
  date: string
  status: 'confirmed' | 'tentative'
  tags: Array<Franchise>
  hue: number
  tagline: string
  featured?: boolean
}

export const FRANCHISES: Array<Franchise> = [
  'Marvel',
  'Spider-Man',
  'DC',
  'Star Wars',
  'Animation',
  'Video Game',
  'Sci-Fi',
  'Fantasy',
  'Horror',
  'Adventure',
]

export const RELEASES: Array<Release> = [
  {
    slug: 'avengers-doomsday',
    code: 'AVD',
    title: 'Avengers: Doomsday',
    studio: 'Marvel Studios',
    date: '2026-12-18',
    status: 'confirmed',
    tags: ['Marvel'],
    hue: 145,
    featured: true,
    tagline:
      'The Russos return and Robert Downey Jr. comes back as Doctor Doom. Tickets are on sale now.',
  },
  {
    slug: 'dune-part-three',
    code: 'DN3',
    title: 'Dune: Part Three',
    studio: 'Legendary / Warner Bros.',
    date: '2026-12-18',
    status: 'confirmed',
    tags: ['Sci-Fi'],
    hue: 55,
    tagline:
      "Denis Villeneuve closes the trilogy with Dune Messiah. It opens the same day as Doomsday, so it's Dunesday.",
  },
  {
    slug: 'jumanji-open-world',
    code: 'JMJ',
    title: 'Jumanji: Open World',
    studio: 'Sony Pictures',
    date: '2026-12-25',
    status: 'confirmed',
    tags: ['Adventure', 'Video Game'],
    hue: 120,
    tagline:
      'Dwayne Johnson and Jack Black go back into the game for a Christmas Day release.',
  },
  {
    slug: 'werwulf',
    code: 'WRW',
    title: 'Werwulf',
    studio: 'Focus Features',
    date: '2026-12-25',
    status: 'confirmed',
    tags: ['Horror'],
    hue: 15,
    tagline:
      'Robert Eggers takes on a werewolf story set in 13th-century England. A gothic Christmas present.',
  },
  {
    slug: 'narnia-the-magicians-nephew',
    code: 'NRN',
    title: "Narnia: The Magician's Nephew",
    studio: 'Netflix',
    date: '2027-02-12',
    status: 'confirmed',
    tags: ['Fantasy'],
    hue: 200,
    tagline:
      "Greta Gerwig's Narnia gets an IMAX run in theaters before it moves to Netflix in April.",
  },
  {
    slug: 'sonic-the-hedgehog-4',
    code: 'SN4',
    title: 'Sonic the Hedgehog 4',
    studio: 'Paramount',
    date: '2027-03-19',
    status: 'confirmed',
    tags: ['Video Game', 'Animation'],
    hue: 225,
    tagline: 'The blue blur speeds into a fourth film.',
  },
  {
    slug: 'godzilla-x-kong-supernova',
    code: 'GXK',
    title: 'Godzilla x Kong: Supernova',
    studio: 'Legendary / Warner Bros.',
    date: '2027-03-26',
    status: 'confirmed',
    tags: ['Sci-Fi', 'Adventure'],
    hue: 175,
    tagline: 'The titans are back for another round.',
  },
  {
    slug: 'the-legend-of-zelda',
    code: 'ZLD',
    title: 'The Legend of Zelda',
    studio: 'Sony / Nintendo',
    date: '2027-05-07',
    status: 'tentative',
    tags: ['Video Game', 'Fantasy'],
    hue: 95,
    tagline:
      "Hyrule's first live-action film, from director Wes Ball. Some reports say April 30.",
  },
  {
    slug: 'star-wars-starfighter',
    code: 'SWS',
    title: 'Star Wars: Starfighter',
    studio: 'Lucasfilm',
    date: '2027-05-28',
    status: 'confirmed',
    tags: ['Star Wars', 'Sci-Fi'],
    hue: 40,
    tagline:
      'A lone pilot gets pulled into a high-stakes mission in a galaxy that is still rebuilding.',
  },
  {
    slug: 'how-to-train-your-dragon-2',
    code: 'HTD',
    title: 'How to Train Your Dragon 2',
    studio: 'Universal',
    date: '2027-06-11',
    status: 'confirmed',
    tags: ['Fantasy', 'Adventure'],
    hue: 190,
    tagline:
      'Dean DeBlois directs again as Hiccup and Toothless return in live action.',
  },
  {
    slug: 'spider-man-beyond-the-spider-verse',
    code: 'SBV',
    title: 'Spider-Man: Beyond the Spider-Verse',
    studio: 'Sony Pictures Animation',
    date: '2027-06-18',
    status: 'confirmed',
    tags: ['Spider-Man', 'Animation'],
    hue: 350,
    featured: true,
    tagline:
      "Miles Morales's cliffhanger finally gets its ending. This is the next Spider-Man movie.",
  },
  {
    slug: 'shrek-5',
    code: 'SH5',
    title: 'Shrek 5',
    studio: 'DreamWorks Animation',
    date: '2027-06-30',
    status: 'confirmed',
    tags: ['Animation'],
    hue: 110,
    tagline:
      'Mike Myers, Eddie Murphy and Cameron Diaz return as Shrek, Donkey and Fiona.',
  },
  {
    slug: 'man-of-tomorrow',
    code: 'MOT',
    title: 'Man of Tomorrow',
    studio: 'DC Studios',
    date: '2027-07-09',
    status: 'confirmed',
    tags: ['DC'],
    hue: 215,
    featured: true,
    tagline:
      'James Gunn reunites David Corenswet and Nicholas Hoult in the next chapter of the DCU.',
  },
  {
    slug: 'a-quiet-place-part-iii',
    code: 'AQP',
    title: 'A Quiet Place Part III',
    studio: 'Paramount',
    date: '2027-07-09',
    status: 'confirmed',
    tags: ['Horror', 'Sci-Fi'],
    hue: 30,
    tagline: 'John Krasinski returns to direct the third film.',
  },
  {
    slug: 'a-minecraft-movie-2',
    code: 'MC2',
    title: 'A Minecraft Movie 2',
    studio: 'Warner Bros.',
    date: '2027-07-23',
    status: 'confirmed',
    tags: ['Video Game', 'Adventure'],
    hue: 100,
    tagline: 'A sequel to the block-shaped box office hit.',
  },
  {
    slug: 'the-batman-part-ii',
    code: 'BT2',
    title: 'The Batman Part II',
    studio: 'DC Studios / Warner Bros.',
    date: '2027-10-01',
    status: 'confirmed',
    tags: ['DC'],
    hue: 5,
    featured: true,
    tagline:
      "Matt Reeves's Gotham returns, with Scarlett Johansson joining the cast.",
  },
  {
    slug: 'gremlins-3',
    code: 'GR3',
    title: 'Gremlins 3',
    studio: 'Warner Bros.',
    date: '2027-11-19',
    status: 'confirmed',
    tags: ['Horror'],
    hue: 80,
    tagline: "Don't feed them after midnight. Chris Columbus is back.",
  },
  {
    slug: 'frozen-iii',
    code: 'FZ3',
    title: 'Frozen III',
    studio: 'Walt Disney Animation',
    date: '2027-11-24',
    status: 'confirmed',
    tags: ['Animation', 'Fantasy'],
    hue: 205,
    tagline:
      'Kristen Bell, Idina Menzel and Josh Gad return for Thanksgiving 2027.',
  },
  {
    slug: 'avengers-secret-wars',
    code: 'ASW',
    title: 'Avengers: Secret Wars',
    studio: 'Marvel Studios',
    date: '2027-12-17',
    status: 'confirmed',
    tags: ['Marvel'],
    hue: 270,
    featured: true,
    tagline:
      'The end of the Multiverse Saga, one year after Doomsday. The Russos direct again.',
  },
  {
    slug: 'x-men',
    code: 'XMN',
    title: 'X-Men',
    studio: 'Marvel Studios',
    date: '2028-05-05',
    status: 'tentative',
    tags: ['Marvel'],
    hue: 50,
    tagline: "The mutants' first film in the MCU.",
  },

  // Recently arrived: shown in the "Now showing" section.
  {
    slug: 'the-hunger-games-sunrise-on-the-reaping',
    code: 'HGS',
    title: 'The Hunger Games: Sunrise on the Reaping',
    studio: 'Lionsgate',
    date: '2026-11-20',
    status: 'confirmed',
    tags: ['Sci-Fi', 'Adventure'],
    hue: 25,
    tagline: "Haymitch's Games, the 50th Quarter Quell.",
  },
  {
    slug: 'spider-man-brand-new-day',
    code: 'SBN',
    title: 'Spider-Man: Brand New Day',
    studio: 'Sony / Marvel Studios',
    date: '2026-07-31',
    status: 'confirmed',
    tags: ['Spider-Man', 'Marvel'],
    hue: 355,
    tagline: "Tom Holland's fourth solo outing as Peter Parker.",
  },
  {
    slug: 'supergirl',
    code: 'SPG',
    title: 'Supergirl',
    studio: 'DC Studios',
    date: '2026-06-26',
    status: 'confirmed',
    tags: ['DC'],
    hue: 220,
    tagline: 'Milly Alcock as Kara Zor-El.',
  },
  {
    slug: 'toy-story-5',
    code: 'TS5',
    title: 'Toy Story 5',
    studio: 'Pixar',
    date: '2026-06-19',
    status: 'confirmed',
    tags: ['Animation'],
    hue: 60,
    tagline: 'The toys meet tech.',
  },
]

export function getRelease(slug: string) {
  return RELEASES.find((r) => r.slug === slug)
}
