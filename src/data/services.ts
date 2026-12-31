// What Alpha Bravo Media sells and what it costs. The home page and the services page both read this.
// Change a price here and on ayoubabed.xyz together, until its service pages send people here.

export const podcastPackages = [
  {
    name: "Record & Polish",
    tagline: "The full episode, ready for you to post",
    price: 450,
    includes: [
      "Up to 2 hours of recording at your place",
      "Sharp 4K video with the colors corrected",
      "A mic for each voice, and clear, even sound",
      "Start and end trimmed",
      "YouTube description, with links to each part",
      "Ready in 3 days",
    ],
  },
  {
    name: "Growth",
    tagline: "The episode and 3 short clips, posted for you",
    price: 750,
    popular: true,
    includes: [
      "Everything in Record & Polish",
      "3 short animated clips",
      "3 titles and 3 cover pictures, so YouTube can find the best",
      "Posted to your YouTube, Instagram and Facebook",
      "A summary of your numbers each month",
    ],
  },
  {
    name: "Full Service",
    tagline: "More clips, podcast apps, reports and a monthly call",
    price: 1000,
    includes: [
      "Everything in Growth, with 6 animated clips in place of 3",
      "10 simple clips of the best moments",
      "Your show on Spotify and podcast apps",
      "A report after every episode",
      "A page with your live numbers",
      "A planning call each month",
    ],
  },
];

export const podcastExtras = [
  {
    name: "Cut out mistakes",
    price: 100,
    hourly: true,
    about: "We remove retakes and long pauses",
  },
  {
    name: "Livestream",
    price: 350,
    about: "To YouTube and Facebook. You still get the finished episode",
  },
  { name: "Ready the next day", price: 150, about: "In place of 3 days" },
  {
    name: "The original files",
    price: 150,
    about: "Everything the cameras and microphones recorded",
  },
];
/** Each recorded hour after the two that every package includes. */
export const podcastHour = 100;

export const eventPrices = [
  { name: "1 hour", price: 400 },
  { name: "2 hours", price: 550 },
  { name: "3 hours", price: 700 },
  { name: "4 hours", price: 850 },
  { name: "Each extra hour", price: 150 },
];

export const callPrices = [
  { name: "30 minutes", price: 50 },
  { name: "60 minutes", price: 90 },
];

export const usd = (amount: number) => `$${amount.toLocaleString("en-US")}`;

/** The price for whole hours: the listed ones, then the extra-hour price for each one more. */
export function eventEstimate(hours: number) {
  const listed = eventPrices.slice(0, -1);
  const more = Math.max(0, hours - listed.length);
  return listed[Math.min(hours, listed.length) - 1].price + more * eventPrices.at(-1)!.price;
}

/** What the quote form offers. The hint tells people what helps us price it. */
export const needs = [
  {
    id: "podcast",
    name: "Podcasts",
    hint: "The show's name, how many people are on camera, and how often you want to record.",
  },
  {
    id: "event",
    name: "Event photos",
    hint: "What kind of event it is, when it starts, and about how many guests.",
  },
  {
    id: "video",
    name: "Videos",
    hint: "What the video is for, how long it should be, and when you need it.",
  },
  {
    id: "tool",
    name: "Websites and apps",
    hint: "What it should do, who will use it, and a site or app you like.",
  },
  {
    id: "call",
    name: "Setup help",
    hint: "What you need help with, and times that suit you.",
  },
];

/** Opens the quote form with the service, and maybe the package, already chosen. */
export const quoteLink = (need: string, pick?: string) =>
  `/services/?need=${need}${pick ? `&pick=${encodeURIComponent(pick)}` : ""}#quote`;
