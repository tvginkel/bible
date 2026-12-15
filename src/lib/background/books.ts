import { BOOKS } from "../books/canon";

export type BookBackground = {
  author: string;
  date: string;
  location: string;
  audience: string;
  historicalSituation: string;
  overview: string;
  outline: string;
  themes: string;
};

const curated: Partial<Record<string, BookBackground>> = {
  GEN: {
    author: "Traditionally Moses; final form reflects Israel’s Torah tradition",
    date: "Events: primeval–patriarchal ages; composition debated (often placed in Mosaic / early Israelite tradition)",
    location: "Ancient Near East — Mesopotamia to Egypt",
    audience: "Israel, as the people of the covenant",
    historicalSituation:
      "Genesis grounds Israel’s identity in creation, human failure, and God’s promises to Abraham’s family before the exodus.",
    overview:
      "Creation, fall, flood, and the call of Abraham, Isaac, Jacob, and Joseph — God forming a people through promise.",
    outline:
      "1–11 Primeval history\n12–25 Abraham\n25–36 Isaac & Jacob\n37–50 Joseph",
    themes: "Creation, covenant, promise, blessing, exile and return, providence",
  },
  EZK: {
    author: "Ezekiel son of Buzi, priest and prophet",
    date: "c. 593–571 BC (during the Babylonian exile)",
    location: "Tel-abib by the Chebar canal in Babylonia",
    audience: "Exiles in Babylon; also words against Jerusalem and the nations",
    historicalSituation:
      "After the 597 BC deportation, with Jerusalem still standing until 586 BC. Ezekiel prophesies judgment and later restoration while Zedekiah reigns and then falls.",
    overview:
      "Visions of God’s glory, oracles of judgment on Judah and the nations, and promises of a new heart, a restored land, and a renewed temple.",
    outline:
      "1–3 Call vision\n4–24 Judgment on Judah\n25–32 Oracles against nations\n33–39 Restoration\n40–48 Temple vision",
    themes: "Glory of Yahweh, judgment, responsibility, new covenant heart, shepherd-king, temple",
  },
  JHN: {
    author: "Traditionally John the apostle",
    date: "Often placed late 1st century AD",
    location: "Ephesus (traditional)",
    audience: "Churches needing clarity about Jesus’ identity and faith",
    historicalSituation: "Early Christian communities confessing Jesus amid Jewish and Greco-Roman contexts.",
    overview: "A theological Gospel of signs and discourses revealing Jesus as the Son who gives eternal life.",
    outline: "1 Prologue\n1–12 Public ministry\n13–17 Upper room\n18–20 Passion & resurrection\n21 Epilogue",
    themes: "Word made flesh, belief, signs, light/dark, love, Spirit",
  },
};

function scaffold(bookId: string, name: string, testament: string): BookBackground {
  return {
    author: "See traditional attributions and modern critical discussion",
    date: "See introduction literature for compositional and historical dating",
    location: testament === "OT" ? "Ancient Israel and the Near East" : "Eastern Mediterranean",
    audience: testament === "OT" ? "Israel / Judah and later readers of Scripture" : "Early Christian communities",
    historicalSituation: `Scaffold notes for ${name}: expand with period setting, empire context, and the book’s occasion.`,
    overview: `${name} belongs to the ${testament === "OT" ? "Old" : "New"} Testament canon. This page is a curated scaffold for study notes.`,
    outline: "Outline to be expanded chapter by chapter.",
    themes: "Covenant, faithfulness, worship, and the purposes of God (refine per book).",
  };
}

const ALL: Record<string, BookBackground> = Object.fromEntries(
  BOOKS.map((b) => [b.id, curated[b.id] ?? scaffold(b.id, b.name, b.testament)]),
);

export function getBookBackground(bookId: string): BookBackground {
  return ALL[bookId.toUpperCase()] ?? scaffold(bookId, bookId, "OT");
}
