export type CulturalNote = {
  id: string;
  title: string;
  keywords: string[];
  body: string;
};

/** Curated cultural-background notes for the study panel. */
export const CULTURAL_NOTES: CulturalNote[] = [
  {
    id: "betrothal",
    title: "Jewish betrothal (erusin) and marriage (nissuin)",
    keywords: ["bride", "betroth", "betrothed", "wedding", "marriage", "espous", "husband", "wife"],
    body:
      "In Second Temple Jewish practice, marriage typically unfolded in two stages. Erusin (betrothal) legally bound the couple; the bride was already called wife, and ending the bond required divorce. Later nissuin brought the bride into the husband’s household with celebration. Gospel language about a bridegroom coming for his bride often assumes this cultural frame.",
  },
  {
    id: "covenant",
    title: "Covenant",
    keywords: ["covenant", "testament", "oath", "promise"],
    body:
      "A covenant (Hebrew berit) is a binding relationship sealed by oath, often with signs, stipulations, and consequences. Biblical covenants (Noahic, Abrahamic, Sinai, Davidic, and the promised new covenant) structure how God relates to his people—loyalty, blessing, judgment, and restoration.",
  },
  {
    id: "passover",
    title: "Passover",
    keywords: ["passover", "pesach", "unleavened", "lamb", "egypt"],
    body:
      "Passover commemorates Israel’s deliverance from Egypt: the lamb, unleavened bread, and the night Yahweh “passed over” the marked houses (Exodus 12). In the New Testament, Jesus’ final meal and crucifixion are set in Passover season, tying redemption language to this festival’s memory.",
  },
  {
    id: "sabbath",
    title: "Sabbath",
    keywords: ["sabbath", "rest", "seventh"],
    body:
      "The Sabbath (Hebrew shabbat) is the seventh-day rest rooted in creation and Sinai. By Jesus’ day it structured weekly life; debates about healing and work reveal competing interpretations of holiness, mercy, and covenant faithfulness.",
  },
  {
    id: "temple",
    title: "Temple",
    keywords: ["temple", "sanctuary", "holy place", "altar", "priest"],
    body:
      "The temple in Jerusalem was the focal point of sacrifice, pilgrimage festivals, and God’s dwelling among Israel. Herod’s expanded Second Temple dominated Judean life until 70 AD. Prophets and apostles use temple imagery for God’s presence, purity, and—later—the people themselves as a living temple.",
  },
  {
    id: "shepherds",
    title: "Shepherds",
    keywords: ["shepherd", "sheep", "flock", "pasture"],
    body:
      "Shepherding was ordinary work in Israel’s hills, yet “shepherd” also became a royal and divine metaphor (Psalm 23; Ezekiel 34). Leaders were judged as faithful or failing shepherds; Jesus’ “good shepherd” claim draws on that prophetic critique and care.",
  },
  {
    id: "pharisees",
    title: "Pharisees",
    keywords: ["pharisee", "pharisees", "scribe", "tradition"],
    body:
      "Pharisees were a lay movement emphasizing Torah observance, purity, and ancestral traditions. They were influential in synagogues and popular piety. Gospel conflicts often turn on how holiness, mercy, and authority are defined—not on rejecting Scripture itself.",
  },
  {
    id: "crucifixion",
    title: "Crucifixion",
    keywords: ["crucify", "cross", "crucifixion", "golgotha"],
    body:
      "Crucifixion was a Roman execution for slaves and rebels—public, shameful, and slow. Jewish and Roman authorities both appear in the Passion narratives. Early Christians proclaimed the crucified Jesus as Messiah, reversing the stigma by reading the cross through Isaiah’s servant and Passover deliverance.",
  },
  {
    id: "exile",
    title: "Exile and empire",
    keywords: ["exile", "babylon", "assyria", "captivity", "empire"],
    body:
      "Assyrian and Babylonian conquests uprooted Israel and Judah. Prophets interpreted exile as covenant judgment and promised return. Living under empire (Babylon, Persia, Greece, Rome) is the backdrop for much of the Old Testament’s latter books and the New Testament world.",
  },
];

export function culturalNotesForText(text: string): CulturalNote[] {
  const hay = text.toLowerCase();
  return CULTURAL_NOTES.filter((n) => n.keywords.some((k) => hay.includes(k.toLowerCase())));
}

export function culturalNotesForWord(word: string): CulturalNote[] {
  const w = word.toLowerCase().replace(/[^a-z']/g, "");
  return CULTURAL_NOTES.filter((n) => n.keywords.some((k) => k.toLowerCase() === w || w.includes(k.toLowerCase())));
}
