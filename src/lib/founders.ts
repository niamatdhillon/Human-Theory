export type Founder = {
  first: string; last: string; role: string; focus: string; quote?: { text: string; by: string }; biography: string[];
  photo: { src: string; width: number; height: number; alt: string };
};

/** Written by the founders. Change the wording only when they ask. */
export const founders: Founder[] = [
  {
    first: "Niamat", last: "Dhillon", role: "Co-Founder & CEO", focus: "Data and strategy",
    quote: { text: "No pessimist ever discovered the secrets of the stars, or sailed to an uncharted land, or opened a new heaven to the human spirit.", by: "Helen Keller" },
    biography: [
      "Niamat Dhillon is an engineering student, entrepreneur and multidisciplinary creative with an interest in the intersection of technology, human behaviour and business strategy. As Co-Founder and CEO of Human Theory, she leads the venture’s strategic direction, technological development, business operations and growth, bringing together analytical thinking and an instinct for understanding people.",
      "Currently pursuing a B.Tech. in Computer Science and Engineering with a specialisation in Data Science, Niamat is particularly interested in translating complex information into meaningful insights and practical solutions. Her experience spans project leadership, creative direction, event management, brand collaborations, digital strategy and cross-functional team coordination. She has worked across multiple creative and editorial projects, including the development of independent publications exploring identity, femininity and digital storytelling through a contemporary lens.",
      "A firm believer in the relationship between creativity and structure, Niamat approaches problems with equal parts strategic thinking, curiosity and experimentation. She is drawn to building things from the ground up — whether that means developing a digital product, designing an operational framework, coordinating a collaborative initiative or turning an ambitious idea into something tangible.",
      "Beyond the spreadsheets and strategy documents, she is powered by music, caffeine and an almost unreasonable amount of optimism. She enjoys writing, travelling, discovering new places and finding creative inspiration in the most unexpected corners of everyday life. A natural storyteller with a fondness for ambitious ideas and even more ambitious playlists, she believes that meaningful innovation begins with asking better questions.",
      "At Human Theory, Niamat is driven by a simple conviction: technology and data are most powerful when they help us understand the people behind them.",
    ],
    photo: { src: "/founders/niamat.webp", width: 979, height: 918, alt: "Niamat Dhillon, smiling, in a pinstriped waistcoat" },
  },
  {
    first: "Navya", last: "Nitash", role: "Co-Founder & COO", focus: "Psychology and design",
    biography: [
      "Navya Nitash is a psychology student, creative strategist and visual storyteller with a keen interest in human behaviour, design and the ways people experience the world around them. As Co-Founder and COO of Human Theory, she leads research operations, organisational development, people management and the coordination of the venture’s multidisciplinary initiatives.",
      "Currently pursuing a B.Sc. (Hons.) in Psychology, Navya brings an understanding of human cognition, behaviour and interpersonal dynamics to her work. Her creative experience spans graphic design, art direction, photography, visual communication and editorial design. She has worked on freelance design projects, contributed to independent publications and participated in photography showcases, developing an approach that combines visual sensitivity with an appreciation for the people and ideas behind every creative decision.",
      "Her interest in psychology extends beyond academic study. She is particularly drawn to understanding how people think, connect, communicate and make decisions, and how these patterns influence the environments and communities they inhabit. She approaches collaboration with empathy, attention to detail and a thoughtful understanding of different perspectives.",
      "Having spent four years in Malaysia before moving to Delhi, Navya brings a cross-cultural perspective to her interests and creative outlook. Outside her professional and academic pursuits, she is a photographer at heart, a music enthusiast, a dancer and an enthusiastic traveller. She finds inspiration in everyday details — a fleeting moment, an interesting composition, an unfamiliar street or a perfectly considered design.",
      "At Human Theory, Navya brings together her understanding of people and her creative sensibility to build thoughtful research practices, stronger organisational experiences and meaningful human connections.",
    ],
    photo: { src: "/founders/navya.webp", width: 960, height: 724, alt: "Navya Nitash, one hand in her hair, in a printed saree and silver choker" },
  },
];
