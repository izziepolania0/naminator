require("dotenv").config();
const express = require("express");
const cors = require("cors");
const Anthropic = require("@anthropic-ai/sdk");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const app = express();
app.use(cors());
app.use(express.json());

async function generateNamesAI(name1, name2) {
  const anthropic = new Anthropic({
    apiKey: process.env.CLAUDE_API_KEY,
  });

  const prompt = `
Combine the two names "${name1}" and "${name2}" into 5 unique creative name mashups.
Provide JSON only:
[
  { "name": "Example", "goodness": 3.5 },
  { "name": "Another", "goodness": 4.1 }
]
  `;

  const completion = await anthropic.messages.create({
    model: "claude-3-haiku-20240307",
    max_tokens: 200,
    temperature: 0.8,
    messages: [{ role: "user", content: prompt }],
  });

  const raw = completion.content[0].text;

  return JSON.parse(raw);
}

app.post("/api/name-combinations", async (req, res) => {
  const { name1, name2 } = req.body;

  if (!name1 || !name2) {
    return res.status(400).json({ error: "Both names are required." });
  }

  try {
    const generated = await generateNamesAI(name1, name2);

    const newSet = await prisma.nameCombinationSet.create({
      include: { results: true },
      data: {
        name1,
        name2,
        results: {
          create: generated.map((g) => ({
            name: g.name,
            goodness: g.goodness,
          })),
        },
      },
    });

    const formatted = {
      name1: newSet.name1,
      name2: newSet.name2,
      results: newSet.results.map((r) => ({
        id: r.id,
        name: r.name,
        goodness: r.goodness,
      })),
    };

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "AI generation failed." });
  }
});

app.get("/api/name-combinations", async (_req, res) => {
  try {
    const sets = await prisma.nameCombinationSet.findMany({
      include: { results: true },
      orderBy: { createdAt: "desc" },
    });

    const formatted = sets.map((set) => ({
      name1: set.name1,
      name2: set.name2,
      results: set.results.map((r) => ({
        id: r.id,
        name: r.name,
        goodness: r.goodness,
      })),
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not fetch history." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`Backend running at http://localhost:${PORT}`)
);
