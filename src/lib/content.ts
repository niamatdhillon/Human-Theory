import type { Vertical } from "./publications";

export const tagline = "Behaviour is business.";

export const navigation = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/people-intelligence", label: "People Intelligence" },
  { href: "/human-research", label: "Human Research" },
  { href: "/brand-intelligence", label: "Brand Intelligence" },
  { href: "/insights", label: "Insights" },
  { href: "/work", label: "Our Work" },
  { href: "/contact", label: "Contact" },
  { href: "/login", label: "Client login" },
] as const;

export type VerticalContent = {
  key: Vertical; href: string; name: string; question: string; summary: string; lead: string;
  areas: string[]; starters: string[]; method: { title: string; text: string }[];
  deliverables: { title: string; text: string }[]; limit: { title: string; text: string }; cta: string;
};

export const verticals: Record<Vertical, VerticalContent> = {
  people: {
    key: "people", href: "/people-intelligence", name: "People Intelligence",
    question: "What is it like to work here?",
    summary: "Culture, trust and leadership, seen from the inside of an organisation.",
    lead: "Every organisation has two versions of itself: the one in the handbook, and the one people describe on the way home. We study the distance between them.",
    areas: ["Organisational culture", "Employee engagement", "Employee experience", "Leadership perception", "Workplace communication", "Team dynamics", "Organisational trust", "Psychological safety", "Employee satisfaction", "People analytics"],
    starters: ["Why do good people leave teams that look healthy on paper?", "What do people stop saying once a manager joins the call?", "Which of our values would staff recognise without the poster?"],
    method: [
      { title: "Listen first", text: "Interviews and open questions come before the survey, so we measure what matters to your people, not what is easy to ask." },
      { title: "Measure carefully", text: "We use established scales where good ones exist, and explain our reasoning where they don’t." },
      { title: "Protect the person", text: "Results are reported for groups. Nobody’s manager receives an individual’s answers." },
      { title: "Return with choices", text: "You get findings, what we think they mean, and what you could do, kept clearly apart." },
    ],
    deliverables: [
      { title: "Organisational health report", text: "A broad reading of how the organisation is working for the people in it, and where to look closer." },
      { title: "Employee engagement report", text: "What people give their energy to, what drains it, and how that differs between groups." },
      { title: "Culture audit", text: "Stated values set against everyday behaviour: decisions, meetings, rewards and silences." },
      { title: "Leadership perception assessment", text: "How leadership is experienced by the people being led." },
      { title: "Workplace experience analysis", text: "The working life of an employee, from joining to leaving, and the moments that shape it." },
      { title: "Organisational improvement strategy", text: "A short list of changes, in order, each tied to the finding behind it." },
    ],
    limit: { title: "Not therapy. Not surveillance.", text: "We study organisations, not patients. We don’t diagnose anyone, assess individuals’ mental health, or tell an employer who said what." },
    cta: "Talk about your organisation",
  },
  research: {
    key: "research", href: "/human-research", name: "Human Research",
    question: "Why do people do that?",
    summary: "Original studies of how people think, decide and behave.",
    lead: "Some questions don’t belong to one company. We run our own research into decisions, trust, identity and work, and publish the method alongside the finding.",
    areas: ["Behavioural research", "Gen Z behaviour", "Decision-making", "Social behaviour", "Career attitudes", "Consumer psychology", "Digital behaviour", "Trust and perception", "Motivation and identity", "Workplace trends"],
    starters: ["What does a generation mean when it says it wants stability?", "When does more choice make a decision worse?", "Who do people believe when nobody agrees?"],
    method: [
      { title: "Ask a real question", text: "Objectives, questions and hypotheses are written down before anyone is recruited." },
      { title: "Get consent properly", text: "Participants are told what we collect and why, and how to withdraw, before the first question." },
      { title: "Keep the original", text: "Source data is never overwritten. Every cleaned version records what changed." },
      { title: "Publish the limits", text: "Sample size, missing data and what the study can’t tell you appear with the result." },
    ],
    deliverables: [
      { title: "Research publications", text: "Original studies, written to be read and checked." },
      { title: "Human Index reports", text: "A planned series tracking human behaviour over time." },
      { title: "Behavioural datasets", text: "Anonymised data, shared where consent and privacy allow." },
      { title: "Industry insight reports", text: "What a pattern in behaviour means for one sector." },
      { title: "Interactive data stories", text: "Findings you can explore, with the method one click away." },
      { title: "Research partnerships", text: "Studies designed and run with universities, institutions and other researchers." },
    ],
    limit: { title: "A partner can fund a study. Not a finding.", text: "Research has its own governance. Partners can shape the question, but they don’t approve the answer. If a study has ethics approval we name who gave it. If it doesn’t, we say that too." },
    cta: "Propose a study",
  },
  brand: {
    key: "brand", href: "/brand-intelligence", name: "Brand Intelligence",
    question: "What do they really think of us?",
    summary: "What people believe about a brand, and what that makes them do.",
    lead: "A brand is a set of beliefs held by people who are mostly thinking about something else. We find out what those beliefs are and how they change what people choose.",
    areas: ["Brand perception", "Consumer behaviour", "Brand trust", "Brand loyalty", "Purchase motivation", "Customer experience", "Audience segments", "Brand positioning", "Social sentiment", "Reputation analysis"],
    starters: ["What do people think we do, and are they right?", "Is that loyalty, or just habit?", "What would it take for someone to defend us in an argument?"],
    method: [
      { title: "Start outside", text: "We begin with how people describe the brand unprompted, before showing them anything." },
      { title: "Compare say and do", text: "What people claim and what they choose often differ. We look at both." },
      { title: "Read sentiment with care", text: "Software can sort thousands of comments. It can’t tell you what a person felt, so people read them too." },
      { title: "Make it usable", text: "Recommendations are specific enough for a team to act on, or argue with." },
    ],
    deliverables: [
      { title: "Brand perception audit", text: "What people believe about you today, in their own words." },
      { title: "Consumer trust report", text: "Where trust is earned, where it leaks, and with whom." },
      { title: "Reputation analysis", text: "How you are talked about in public, and what drives it." },
      { title: "Consumer behaviour study", text: "How people move from noticing to choosing to coming back." },
      { title: "Positioning recommendations", text: "The space you could credibly own, and what you’d have to change to own it." },
      { title: "Audience intelligence report", text: "Groups defined by what they need and do, not only by age and postcode." },
    ],
    limit: { title: "Correlation isn’t a campaign.", text: "When two things move together we’ll say so. We won’t tell you one caused the other unless the study was designed to show it." },
    cta: "Talk about your brand",
  },
};
export const verticalList = [verticals.people, verticals.research, verticals.brand];

export const approach = [
  { title: "Observe", text: "Watch what people actually do, before asking them to explain it." },
  { title: "Research", text: "Turn curiosity into a question, and ask it of the right people in the right way." },
  { title: "Analyse", text: "Look for patterns, and check whether they’d survive a second look." },
  { title: "Interpret", text: "Work out what it means, and be honest about what it doesn’t." },
  { title: "Transform", text: "Turn it into a decision someone can make on Monday." },
];
