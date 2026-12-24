export type Founder = {
  first: string; last: string; role: string; focus: string; biography: string[];
  photo: { src: string; width: number; height: number; alt: string };
};

/** Facts supplied by the founders. Change only what the person has confirmed. */
export const founders: Founder[] = [
  {
    first: "Niamat", last: "Dhillon", role: "Co-Founder and CEO", focus: "Data and strategy",
    biography: [
      "Niamat is studying for a B.Tech. in Computer Science and Engineering at Manipal University Jaipur, specialising in Data Science.",
      "She is President of Her Campus at MUJ, where she oversees editorial, creative, events and public relations. She has led campaigns and launches across all of them, and she founded and edits an independent student magazine about identity and digital storytelling.",
    ],
    photo: { src: "/founders/niamat.webp", width: 979, height: 918, alt: "Niamat Dhillon, smiling, in a pinstriped waistcoat" },
  },
  {
    first: "Navya", last: "Nitash", role: "Co-Founder and COO", focus: "Psychology and design",
    biography: [
      "Navya is studying for a B.Sc. (Hons) in Psychology at Manipal University Jaipur. Her training in human behaviour shapes how she designs.",
      "She is Creative Director of Her Campus at MUJ, where she leads design and photography and is responsible for the chapter’s visual identity. She has also worked as a freelance graphic designer and shown her photography.",
    ],
    photo: { src: "/founders/navya.webp", width: 960, height: 724, alt: "Navya Nitash, one hand in her hair, in a printed saree and silver choker" },
  },
];
