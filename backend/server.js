
const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(express.json());

// Frontend
app.use(express.static(path.join(__dirname, "..", "frontend")));

// Questions JSON
const dataPath = path.join(__dirname, "..", "questions.json");
const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));

// Kategoriyalar
app.get("/api/categories", (req, res) => {
    res.json(data.categories);
});

// Barcha savollar
app.get("/api/questions", (req, res) => {
    res.json(data.questions);
});

// Kategoriya bo'yicha savollar
app.get("/api/questions/:category", (req, res) => {
    const category = req.params.category;

    const questions = data.questions.filter(
        q => q.category === category
    );

    res.json(questions);
});

app.listen(PORT, () => {
    console.log(`BrainBattle server ishlayapti: http://localhost:${PORT}`);
});
