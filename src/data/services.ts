// What Alpha Bravo Media sells and what it costs. The home page and the services page both read this.
// Change a price here and on ayoubabed.xyz together, until its service pages send people here.
import { siteConfig } from "../site-config";

export const podcastPackages = [
  {
    name: "Record & Polish",
    price: 450,
    includes: [
      "Up to 2 hours of recording at your place",
      "4K video with the colors corrected",
      "A mic for each voice, and clear, even sound",
      "Start and end trimmed",
      "YouTube description and chapters",
      "Ready in 3 days",
    ],
  },
  {
    name: "Growth",
    price: 750,
    popular: true,
    includes: [
      "Everything in Record & Polish",
      "3 short animated clips",
      "3 titles and 3 cover pictures to test",
      "Posted to your YouTube, Instagram and Facebook",
      "A summary of your numbers each month",
    ],
  },
  {
    name: "Full Service",
    price: 1000,
    includes: [
      "Everything in Growth, with 6 short clips",
      "10 more clips of the best moments",
      "Your show on Spotify and podcast apps",
      "A report after every episode",
      "A page with your live numbers",
      "A planning call each month",
    ],
  },
];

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

/** Opens an email to us that already asks what we need to know for a quote. */
export const quoteEmail = (subject: string, questions: string[]) =>
  `mailto:${siteConfig.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    [...questions, "Your name and phone number"].map((question) => `${question}:\r\n\r\n`).join(""),
  )}`;
