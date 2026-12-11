/*
  EDIT THIS FILE to update the artist's contact details, social links,
  Square product checkout links, gallery, and featured artwork.
  Square links can be created in the Square Dashboard under Payment Links.
*/
window.SITE_CONFIG = {
  artistName: "Kenneth Zakee",
  phoneDisplay: "678-927-5844",
  phoneLink: "+16789275844",
  email: "hello@example.com", // Replace with the artist's real domain email.
  instagram: "https://www.instagram.com/", // Replace with the artist's profile URL.
  facebook: "https://www.facebook.com/",   // Replace with the artist's page URL.
  products: [
    { title: "Ancestral Mask", category: "Textile art", price: "$1,200", image: "assets/artwork/ancestral-mask.svg", description: "A one-of-a-kind textile work celebrating ancestry and cultural memory.", squareUrl: "", status: "Available" },
    { title: "Eye of Life", category: "Textile art", price: "$950", image: "assets/artwork/eye-of-life.svg", description: "A bold, hand-crafted composition inspired by symbols of life and connection.", squareUrl: "", status: "Available" },
    { title: "The Dance", category: "Mixed media", price: "$780", image: "assets/artwork/the-dance.svg", description: "A vibrant celebration of movement, rhythm, and reused materials.", squareUrl: "", status: "Available" },
    { title: "Twin Dancers", category: "Textile art", price: "$1,100", image: "assets/artwork/twin-dancers.svg", description: "Layered textile patterns and figures brought together in one original work.", squareUrl: "", status: "Available" }
  ],
  socialPosts: [
    { image: "assets/artwork/studio-moment.svg", alt: "Studio moment", caption: "A moment from the studio." },
    { image: "assets/artwork/eye-of-life.svg", alt: "Eye of Life artwork", caption: "Color, pattern, and cultural memory." },
    { image: "assets/artwork/the-dance.svg", alt: "The Dance artwork", caption: "Every scrap has another story." },
    { image: "assets/artwork/greeting-cards.svg", alt: "Handmade greeting cards", caption: "Handmade greeting cards." }
  ],
  marqueeImages: [
    { image: "assets/artwork/ancestral-mask.svg", alt: "Ancestral Mask" },
    { image: "assets/artwork/eye-of-life.svg", alt: "Eye of Life" },
    { image: "assets/artwork/the-dance.svg", alt: "The Dance" },
    { image: "assets/artwork/twin-dancers.svg", alt: "Twin Dancers" },
    { image: "assets/artwork/greeting-cards.svg", alt: "Greeting cards" }
  ]
};
