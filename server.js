require('dotenv').config();
const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const OpenAI = require('openai');
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL; // כתובת אתר הוורדפרס שלך

const UPLOAD_DIR = path.join(__dirname, 'public/uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

app.use(express.static('public'));
app.use(express.json());
app.set('view engine', 'ejs');

// הגדרת סגנונות
const STYLES = {
    1: { label: "לפני 200 שנה", prompt: "19th century vintage style oil painting, historical clothing, sepia tones" },
    2: { label: "בעוד 100 שנה", prompt: "Futuristic cyberpunk style, neon lights, high tech enhancements" },
    3: { label: "בלי טכנולוגיה", prompt: "Primitive nature style, tribal clothing, forest background, realistic" }
};

const upload = multer({ storage: multer.memoryStorage() });

app.post('/api/upload', upload.single('photo'), async (req, res) => {
    try {
        const uniqueFileName = `${uuidv4()}.png`;
        await sharp(req.file.buffer).resize(1024, 1024, { fit: 'cover' }).toFormat('png').toFile(path.join(UPLOAD_DIR, uniqueFileName));
        res.json({ success: true, tempId: uniqueFileName });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/generate', async (req, res) => {
    const { tempId, styleId } = req.body;
    const resultFileName = `${uuidv4()}-ai.png`;
    const resultImagePath = path.join(UPLOAD_DIR, resultFileName);

    // כאן תבוא הלוגיקה של OpenAI (או Mock אם אין מפתח)
    // לצורך הפשטות בשלב זה, נשכפל את התמונה
    fs.copyFileSync(path.join(UPLOAD_DIR, tempId), resultImagePath);

    const publicDownloadUrl = `${BASE_URL}?view=${path.parse(resultFileName).name}`;
    const qrCodeDataURL = await QRCode.toDataURL(publicDownloadUrl);

    res.json({ success: true, imageUrl: `/uploads/${resultFileName}`, qrCodeDataURL });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));