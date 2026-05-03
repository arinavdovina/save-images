import { useState, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────
interface GlobalContext {
  language: string;
  level: string;
  ageGroup: string;
  classSize: string;
}

interface PromptBlock {
  id: string;
  label: string;
  icon: string;
  options: string[];
  placeholder?: string;
  freeText?: boolean;
}

interface Category {
  id: string;
  title: string;
  emoji: string;
  description: string;
  badge: string;
  skillFocus: string[];
  blocks: PromptBlock[];
  template: (vals: Record<string, string>, ctx: GlobalContext) => string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
const LANGUAGES = [
  "English", "French (Français)", "German (Deutsch)", "Spanish (Español)",
  "Italian (Italiano)", "Chinese (Mandarin)", "Japanese (日本語)",
  "Arabic (العربية)", "Portuguese (Português)", "Korean (한국어)",
  "Turkish (Türkçe)", "Dutch (Nederlands)", "Polish (Polski)", "Hebrew (עברית)"
];

const LEVELS = [
  "A0 — Absolute Beginner",
  "A1 — Beginner",
  "A2 — Elementary",
  "B1 — Intermediate",
  "B2 — Upper-Intermediate",
  "C1 — Advanced",
  "C2 — Proficiency",
];

const AGE_GROUPS = [
  "Дошкольники (4–6 лет)",
  "Младший школьный (7–10 лет)",
  "Средний школьный (11–14 лет)",
  "Старший школьный (15–17 лет)",
  "Взрослые (18+)",
  "Смешанная группа",
];

const CLASS_SIZES = [
  "Индивидуально (1:1)",
  "Мини-группа (2–5 чел.)",
  "Малая группа (6–12 чел.)",
  "Средняя группа (13–20 чел.)",
  "Большой класс (20+ чел.)",
];

function langShort(lang: string) {
  return lang.split(" ")[0];
}

function ctxLine(ctx: GlobalContext) {
  const parts = [];
  if (ctx.language) parts.push(`Target language: ${ctx.language}`);
  if (ctx.level) parts.push(`CEFR level: ${ctx.level}`);
  if (ctx.ageGroup) parts.push(`Learner age group: ${ctx.ageGroup}`);
  if (ctx.classSize) parts.push(`Class size: ${ctx.classSize}`);
  return parts.length ? `\n\n[CONTEXT: ${parts.join(" | ")}]` : "";
}

// ─── Categories ───────────────────────────────────────────────────────────────
const categories: Category[] = [
  // 1 ── Scene illustration
  {
    id: "scene",
    title: "Сцена по описанию",
    emoji: "🎨",
    description: "Картинка под любую грамматическую или лексическую цель — за 30 секунд, без стоков",
    badge: "⚡ 30 сек",
    skillFocus: ["Vocabulary", "Grammar", "Speaking"],
    blocks: [
      {
        id: "character",
        label: "Главный персонаж / объект",
        icon: "🐱",
        options: ["child", "teenager", "adult couple", "elderly person", "anthropomorphic animal", "robot", "fantasy creature", "group of friends"],
        freeText: true,
        placeholder: "Например: a curious cat, a busy chef…",
      },
      {
        id: "location",
        label: "Место действия",
        icon: "📍",
        options: ["supermarket", "park", "classroom", "kitchen", "airport", "hospital", "beach", "museum", "farm", "space station", "medieval castle", "underwater"],
        freeText: true,
        placeholder: "Например: a cosy bookshop…",
      },
      {
        id: "action",
        label: "Действие / ситуация",
        icon: "🎬",
        options: ["standing and looking around", "sitting and reading", "eating and talking", "running and laughing", "shopping for items", "asking for directions", "working at a desk", "cooking a meal"],
        freeText: true,
        placeholder: "Например: trying on clothes…",
      },
      {
        id: "grammarFocus",
        label: "Грамматическая / лексическая цель",
        icon: "📚",
        options: ["there is / there are", "present continuous", "prepositions of place", "modal verbs (can, must, should)", "past simple narrative", "comparative adjectives", "quantity expressions", "verb collocations"],
        freeText: true,
        placeholder: "Например: future plans, conditionals…",
      },
      {
        id: "visualStyle",
        label: "Визуальный стиль",
        icon: "🖼️",
        options: ["vibrant cartoon (Pixar-style)", "clean flat illustration", "warm watercolour", "comic book panels", "pencil sketch", "pixel art", "realistic photograph style", "retro poster art"],
      },
      {
        id: "density",
        label: "Насыщенность деталями",
        icon: "🔎",
        options: ["minimal (5–8 objects, clear focus)", "medium (10–15 objects)", "rich (20+ objects for extended discussion)"],
      },
    ],
    template: (v, ctx) =>
      `You are a professional EFL/MFL illustrator. Create a single, pedagogically purposeful scene image with the following specifications:

CHARACTER: ${v.character || "a child"}
SETTING: ${v.location || "a classroom"}
ACTION/SITUATION: ${v.action || "standing and looking around"}
PEDAGOGICAL GOAL: The image must visually scaffold the language structure «${v.grammarFocus || "there is / there are"}» — place objects deliberately so learners can produce target structures naturally when describing the scene.
VISUAL STYLE: ${v.visualStyle || "vibrant cartoon (Pixar-style)"}
DETAIL DENSITY: ${v.density || "medium (10–15 objects)"}

TECHNICAL REQUIREMENTS:
• No text, labels, or speech bubbles on the image
• Characters' faces expressive and age-appropriate
• High contrast, print-ready quality (300 dpi equivalent)
• Aspect ratio 4:3 (landscape), suitable for A4 display or projector
• All depicted objects should be culturally neutral and clearly recognisable${ctxLine(ctx)}`,
  },

  // 2 ── Colouring page
  {
    id: "coloring",
    title: "Раскраска под тему",
    emoji: "✏️",
    description: "Контурный рисунок для раскрашивания — проработка лексики через цвет и действие",
    badge: "🖍️ Kinesthetic",
    skillFocus: ["Vocabulary", "Listening"],
    blocks: [
      {
        id: "topic",
        label: "Лексическая тема",
        icon: "🎯",
        options: ["animals & habitats", "food & nutrition", "transport & vehicles", "clothing & accessories", "home & furniture", "professions & workplaces", "sports & leisure", "nature & seasons", "body & health", "town & city life"],
        freeText: true,
        placeholder: "Например: market stalls, garden tools…",
      },
      {
        id: "complexity",
        label: "Сложность контура",
        icon: "📊",
        options: ["very simple — 4–6 bold shapes (pre-A1, youngest learners)", "simple — 8–12 shapes (A1)", "medium — 15–20 shapes (A2–B1)", "detailed — 25+ shapes (B1+ or older learners)"],
      },
      {
        id: "labels",
        label: "Подписи на рисунке",
        icon: "🔤",
        options: ["no labels — pure image", "numbered parts with separate word list", "target language labels printed", "bilingual labels (L1 + target language)", "blank lines for learners to write"],
      },
      {
        id: "task",
        label: "Методическая задача",
        icon: "📋",
        options: ["listen and colour (dictation)", "colour and label from memory", "colour then describe to partner", "colour according to a reading text"],
      },
    ],
    template: (v, ctx) =>
      `You are a specialist in creating pedagogical colouring worksheets for language classrooms. Generate a black-and-white line-art colouring page with these specifications:

THEME: ${v.topic || "animals & habitats"}
COMPLEXITY: ${v.complexity || "medium — 15–20 shapes (A2–B1)"}
LABELS: ${v.labels || "numbered parts with separate word list"}
INTENDED TASK TYPE: ${v.task || "listen and colour (dictation)"}

TECHNICAL REQUIREMENTS:
• Pure black outlines on white background — NO grey fills, shading, or gradients
• Stroke weight: 2–3pt minimum for clean photocopying
• Cartoon/friendly illustration style appropriate for the age group
• Composition centred, leaving 15mm margin on all sides for binding/cutting
• If labels requested: use clean sans-serif font (Arial 10pt equivalent), positioned with a small leader line
• The scene must contain sufficient named elements to generate at least 12 target vocabulary items
• Image must work well when printed in greyscale on a standard office printer${ctxLine(ctx)}`,
  },

  // 3 ── Spot the difference
  {
    id: "differences",
    title: "Найди отличия",
    emoji: "🔍",
    description: "Пара картинок с управляемыми различиями — описание, сравнение, вопросы",
    badge: "🎮 Speaking game",
    skillFocus: ["Speaking", "Vocabulary", "Grammar"],
    blocks: [
      {
        id: "scene",
        label: "Базовая сцена",
        icon: "🏠",
        options: ["living room", "kitchen", "classroom", "high street / shopping area", "park on a sunny day", "busy restaurant", "airport departure lounge", "market stall"],
        freeText: true,
        placeholder: "Например: a hotel lobby…",
      },
      {
        id: "differences",
        label: "Количество отличий",
        icon: "🔢",
        options: ["3 differences — A1/A2, warmer activity", "5 differences — B1, main activity", "7 differences — B2+, extended task", "10 differences — C1, exam practice"],
      },
      {
        id: "changeTypes",
        label: "Тип изменений",
        icon: "✏️",
        options: ["colour changes only", "add / remove objects", "quantity changes (e.g. 2→3 cups)", "position / preposition changes", "size changes", "mix of all types — most productive"],
      },
      {
        id: "interaction",
        label: "Формат работы",
        icon: "👥",
        options: ["pair work — information gap (A sees image 1, B sees image 2)", "whole class — displayed on board, spot and shout", "individual writing task — describe all differences", "competitive teams — first to find all wins"],
      },
    ],
    template: (v, ctx) =>
      `You are an expert EFL materials designer. Create a pedagogically designed spot-the-difference image pair:

BASE SCENE: ${v.scene || "living room"}
NUMBER OF DIFFERENCES: ${v.differences || "5 differences — B1, main activity"}
TYPES OF CHANGES: ${v.changeTypes || "mix of all types — most productive"}
CLASSROOM INTERACTION MODE: ${v.interaction || "pair work — information gap"}

DESIGN SPECIFICATIONS:
• Two near-identical images side by side, labelled «Image A» (left) and «Image B» (right)
• Each image: approximately 14cm × 10cm within the layout
• All differences must be describable using common language structures (prepositions, colours, numbers, adjectives)
• Changes deliberately target productive vocabulary: no ambiguous or culturally-loaded changes
• Style: clean, bright cartoon illustration — all objects unambiguous and clearly named
• No text within the images except optional room/place name label at top
• Leave a blank answer grid below: «Difference 1: In image A _______ but in image B _______»
• Print-ready black border around each image${ctxLine(ctx)}`,
  },

  // 4 ── Style transfer
  {
    id: "style_transfer",
    title: "Смена визуального стиля",
    emoji: "🎭",
    description: "Один персонаж — разные стили: мультфильм, акварель, комикс, манга",
    badge: "🖌️ Visual variety",
    skillFocus: ["Speaking", "Writing", "Culture"],
    blocks: [
      {
        id: "subject",
        label: "Персонаж / сцена",
        icon: "👤",
        options: ["young child doing homework", "teenager listening to music", "adult at a café", "elderly person in a garden", "family at the dinner table", "professional at work", "athlete in action"],
        freeText: true,
        placeholder: "Например: a student reading a book…",
      },
      {
        id: "targetStyle",
        label: "Целевой стиль",
        icon: "🎨",
        options: ["Disney / Pixar 3D animated", "Studio Ghibli / anime", "European comic (Tintin-style)", "Marvel / DC comic", "classical watercolour painting", "pencil & charcoal sketch", "retro 1950s poster illustration", "pixel art / 8-bit", "pop art (Andy Warhol)", "minimalist flat design"],
      },
      {
        id: "purpose",
        label: "Методическая цель",
        icon: "📚",
        options: ["compare & contrast discussion (adjectives)", "writing a description of a character", "cultural awareness — art styles across countries", "inspire creative storytelling", "vocabulary: art & design terms"],
      },
      {
        id: "variants",
        label: "Количество вариантов",
        icon: "🔢",
        options: ["1 style (focused activity)", "2 styles side by side (compare)", "4 styles on one sheet (gallery activity)", "6 styles — full style exploration set"],
      },
    ],
    template: (v, ctx) =>
      `You are a professional concept artist creating educational visual materials. Render the following subject in a specific artistic style for language teaching purposes:

SUBJECT / SCENE: ${v.subject || "young child doing homework"}
TARGET ARTISTIC STYLE: ${v.targetStyle || "Disney / Pixar 3D animated"}
NUMBER OF STYLE VARIANTS: ${v.variants || "1 style (focused activity)"}
PEDAGOGICAL PURPOSE: ${v.purpose || "compare & contrast discussion (adjectives)"}

TECHNICAL REQUIREMENTS:
• Preserve the core identity of the character/scene across all style variants
• Each variant must be a faithful, high-quality example of its named style — not a parody
• Characters should be culturally diverse and inclusive
• No text or labels within the image
• If multiple variants: arrange in a clean grid with style name beneath each
• Print quality, high contrast, works in both colour and greyscale
• Suitable for display on interactive whiteboard or printing on A4${ctxLine(ctx)}`,
  },

  // 5 ── Image enhancement
  {
    id: "enhance",
    title: "Улучшение качества изображения",
    emoji: "✨",
    description: "Пиксельные стоковые картинки превращаем в чёткие материалы печатного качества",
    badge: "🖨️ Print-ready",
    skillFocus: ["All skills"],
    blocks: [
      {
        id: "imageType",
        label: "Тип изображения",
        icon: "🖼️",
        options: ["vocabulary illustration", "grammar chart / table", "map or floor plan", "character portrait", "landscape / setting", "diagram or labelled image", "flashcard set", "infographic"],
      },
      {
        id: "outputUse",
        label: "Конечное использование",
        icon: "🎯",
        options: ["A4 photocopied worksheet", "A3 classroom poster", "digital slide / Google Slides", "flashcard (A6 laminated)", "projector display (1080p)", "online learning platform thumbnail"],
      },
      {
        id: "improvements",
        label: "Что улучшить",
        icon: "⚡",
        options: ["sharpen edges and line quality", "boost colour saturation", "increase contrast for greyscale printing", "remove background artefacts", "add clean white background", "all improvements combined"],
      },
      {
        id: "styleConsistency",
        label: "Стилевое согласование",
        icon: "🎨",
        options: ["keep original style, improve quality only", "unify style with existing classroom materials (cartoon)", "upgrade to professional flat illustration", "make photorealistic and sharp"],
      },
    ],
    template: (v, ctx) =>
      `You are a professional graphic designer specialising in educational print materials. Recreate and enhance the following image for classroom use:

IMAGE TYPE: ${v.imageType || "vocabulary illustration"}
INTENDED OUTPUT: ${v.outputUse || "A4 photocopied worksheet"}
IMPROVEMENTS REQUIRED: ${v.improvements || "all improvements combined"}
STYLE DIRECTION: ${v.styleConsistency || "upgrade to professional flat illustration"}

TECHNICAL SPECIFICATIONS:
• Output resolution: minimum 300 dpi (print) / 150 dpi (screen)
• Colour profile: RGB for screen, CMYK-safe palette for print
• All lines crisp and vector-clean
• Text elements (if any) in legible sans-serif, minimum 10pt
• No JPEG compression artefacts, no pixelation, no blurry edges
• Maintain educational accuracy — all depicted objects should be realistic and correctly proportioned
• If this is a diagram: all labels legible, leader lines clean, layout logical${ctxLine(ctx)}`,
  },

  // 6 ── Emotions
  {
    id: "emotions",
    title: "Эмоции и выражения лица",
    emoji: "😊",
    description: "Серия персонажей с разными эмоциями — тема чувств, описание, ситуации",
    badge: "💬 Feelings",
    skillFocus: ["Vocabulary", "Speaking", "Writing"],
    blocks: [
      {
        id: "character",
        label: "Персонаж",
        icon: "👦",
        options: ["young child (gender-neutral)", "teenage boy", "teenage girl", "young adult woman", "young adult man", "middle-aged person", "elderly person", "cartoon animal character"],
        freeText: true,
        placeholder: "Например: a diverse group of teenagers…",
      },
      {
        id: "emotions",
        label: "Эмоции",
        icon: "😮",
        options: ["happy / delighted / ecstatic (progression)", "sad / upset / devastated (progression)", "angry / frustrated / furious (progression)", "surprised / shocked / amazed (progression)", "scared / nervous / terrified (progression)", "bored / uninterested / disengaged", "proud / confident / triumphant", "embarrassed / ashamed / guilty", "all 8 basic emotions on one sheet", "6 nuanced emotions for B2+ (contempt, disgust, envy, relief, nostalgia, awe)"],
      },
      {
        id: "context",
        label: "Контекст / фон",
        icon: "📍",
        options: ["plain white background (focus on expression)", "relevant situational background", "speech bubble showing cause of emotion", "before/after cause — two-panel layout"],
      },
      {
        id: "layout",
        label: "Компоновка карточек",
        icon: "🎞️",
        options: ["one large image per emotion (flashcard A5)", "2×3 grid — 6 emotions on A4", "3×3 grid — 9 emotions on A4", "4×4 grid — 16 emotions poster", "strip of 4 (emotion progression)"],
      },
    ],
    template: (v, ctx) =>
      `You are a specialist in creating educational psychology and language learning visual materials. Design an emotions reference sheet or flashcard set:

CHARACTER DESCRIPTION: ${v.character || "young child (gender-neutral)"}
EMOTIONS TO DEPICT: ${v.emotions || "all 8 basic emotions on one sheet"}
BACKGROUND / CONTEXT: ${v.context || "plain white background (focus on expression)"}
LAYOUT FORMAT: ${v.layout || "2×3 grid — 6 emotions on A4"}

DESIGN REQUIREMENTS:
• Each emotion must be UNAMBIGUOUSLY readable from facial expression + body language + posture — no reliance on colour alone
• Characters must be diverse, inclusive, and represent multiple ethnicities if showing a set
• Emotion label printed in the target language below each image (leave blank box if learners will write it)
• Expressions should feel authentic — avoid overly theatrical/stereotyped faces
• Gradation sets (e.g. happy→delighted→ecstatic) must show clear visual progression
• Style: friendly, age-appropriate cartoon — not frightening or distressing
• Consistent character identity maintained across all emotions in a set
• Print-ready, works in greyscale${ctxLine(ctx)}`,
  },

  // 7 ── Location change
  {
    id: "location_change",
    title: "Смена локации персонажа",
    emoji: "🌍",
    description: "Один персонаж — разные места мира: для тем travel, geography, culture",
    badge: "✈️ Travel & Culture",
    skillFocus: ["Speaking", "Vocabulary", "Culture"],
    blocks: [
      {
        id: "character",
        label: "Персонаж",
        icon: "👤",
        options: ["tourist with camera", "student on exchange", "young professional traveller", "family on holiday", "explorer / adventurer", "reporter / journalist", "exchange student"],
        freeText: true,
        placeholder: "Например: a child astronaut…",
      },
      {
        id: "location",
        label: "Локация",
        icon: "📍",
        options: ["London (Big Ben & red bus)", "New York (Times Square)", "Paris (Eiffel Tower)", "Tokyo (temple & neon)", "tropical rainforest", "Arctic tundra", "Sahara desert", "outer space / space station", "underwater coral reef", "medieval European village", "futuristic city 2150", "the learner's own hometown"],
        freeText: true,
        placeholder: "Например: a busy Indian market…",
      },
      {
        id: "culturalElements",
        label: "Культурные маркеры",
        icon: "🏛️",
        options: ["iconic landmarks clearly visible", "local transport in background", "typical food stalls / restaurants", "local people in everyday dress", "street signs in local language (readable)", "all of the above"],
      },
      {
        id: "lexicalFocus",
        label: "Лексическая / тематическая цель",
        icon: "📖",
        options: ["travel & tourism vocabulary", "weather & climate", "geography & landscape", "culture & traditions", "transport & directions", "urban vs rural life", "environmental issues"],
      },
    ],
    template: (v, ctx) =>
      `You are a world-class travel illustrator creating materials for language education. Place a character in a specific global location with maximum cultural authenticity:

CHARACTER: ${v.character || "tourist with camera"}
LOCATION: ${v.location || "London (Big Ben & red bus)"}
CULTURAL AUTHENTICITY ELEMENTS: ${v.culturalElements || "iconic landmarks clearly visible"}
LANGUAGE LEARNING FOCUS: ${v.lexicalFocus || "travel & tourism vocabulary"}

COMPOSITION REQUIREMENTS:
• Character is clearly visible in the foreground (mid-shot or 3/4 shot)
• Location is unmistakably identifiable from background details alone
• Include at least 10 named, discussable elements relevant to the lexical focus
• Cultural representation is respectful, accurate, and avoids stereotypes
• If street signs are requested: use authentic script/language of the location
• Lighting and atmosphere authentic to the location (time of day, weather)
• No instructional text in the image — pure visual stimulus
• Style: vivid, detailed editorial illustration or high-quality cartoon
• Aspect ratio: 16:9 for projector / 4:3 for A4 print${ctxLine(ctx)}`,
  },

  // 8 ── Clothing & weather
  {
    id: "clothing",
    title: "Одежда, стиль и погода",
    emoji: "👗",
    description: "Персонаж одет по погоде и сезону — для тем clothes, weather, advice",
    badge: "👕 Clothes & Weather",
    skillFocus: ["Vocabulary", "Grammar", "Speaking"],
    blocks: [
      {
        id: "character",
        label: "Персонаж",
        icon: "🧍",
        options: ["young child", "school-age child", "teenager", "young adult", "adult professional", "elderly person", "athlete / sporty person"],
        freeText: true,
        placeholder: "Например: a fashion-conscious teenager…",
      },
      {
        id: "clothing",
        label: "Одежда",
        icon: "👔",
        options: ["full winter outfit (coat, scarf, hat, boots, gloves)", "summer casual (t-shirt, shorts, sandals, sunglasses)", "school uniform", "sportswear / gym outfit", "formal business attire", "rainwear (raincoat, wellies, umbrella)", "beach / swimwear", "cultural traditional dress"],
        freeText: true,
        placeholder: "Например: 1990s fashion, futuristic clothing…",
      },
      {
        id: "weather",
        label: "Погодные условия",
        icon: "🌤️",
        options: ["bright sunny day (35°C)", "cold snowy winter day (-10°C)", "rainy autumn afternoon", "windy spring morning", "foggy / misty conditions", "thunderstorm", "light spring shower", "heatwave / extreme heat"],
      },
      {
        id: "grammarGoal",
        label: "Грамматическая цель",
        icon: "📝",
        options: ["present continuous: She is wearing…", "describing appearance: He has / He's got…", "modal advice: You should wear…", "conditional: If it rains, you'll need…", "comparatives: warmer than, heavier than…", "WH-questions: What is she wearing?"],
      },
    ],
    template: (v, ctx) =>
      `You are an educational illustrator creating vocabulary-rich clothing and weather reference images for language classes. Create the following scene:

CHARACTER: ${v.character || "school-age child"}
CLOTHING / OUTFIT: ${v.clothing || "full winter outfit (coat, scarf, hat, boots, gloves)"}
WEATHER CONDITIONS: ${v.weather || "cold snowy winter day (-10°C)"}
TARGET GRAMMAR STRUCTURE: ${v.grammarGoal || "present continuous: She is wearing…"}

VISUAL REQUIREMENTS:
• Every individual clothing item must be clearly distinguishable (collar, buttons, zips, patterns, logos — all visible)
• Weather conditions reflected in: sky, environment, character's posture/reaction
• Full-body view of character (head to toe) — whole outfit visible
• At least 8 individual named clothing items should be identifiable
• Background contains 3–5 weather-consistent environmental details (puddles, snowflakes, sunshine rays etc.)
• Style: clear, educational illustration — not fashion editorial
• Character's expression should react naturally to the weather
• No text overlays — image should work as a standalone visual prompt
• Print-quality, suitable for A5 flashcard or A4 worksheet${ctxLine(ctx)}`,
  },

  // 9 ── Flashcard set
  {
    id: "flashcards",
    title: "Флэш-карточки по теме",
    emoji: "🃏",
    description: "Единообразный набор карточек для отработки словаря — печать и разрезка",
    badge: "📋 Vocab set",
    skillFocus: ["Vocabulary"],
    blocks: [
      {
        id: "topic",
        label: "Лексическая тема",
        icon: "📖",
        options: ["animals — wild & domestic", "food & drink — meals & ingredients", "transport — land, sea, air", "household objects & furniture", "jobs & workplaces", "body parts & health", "hobbies & free time", "school items & stationery", "numbers, shapes & colours", "nature — plants, weather, geography"],
        freeText: true,
        placeholder: "Например: kitchen verbs, sports equipment…",
      },
      {
        id: "count",
        label: "Количество карточек",
        icon: "🔢",
        options: ["6 cards (2×3 grid) — quick set", "9 cards (3×3) — standard set", "12 cards (3×4) — extended set", "16 cards (4×4) — full topic set", "24 cards (4×6) — comprehensive set"],
      },
      {
        id: "cardContent",
        label: "Содержание карточки",
        icon: "🎨",
        options: ["image only — pure visual", "image + target language word", "image + word + phonetic transcription", "image + word + example sentence", "image + word in target language + translation", "image + blank line (learner writes the word)"],
      },
      {
        id: "style",
        label: "Визуальный стиль",
        icon: "🖼️",
        options: ["clean flat vector icons", "friendly cartoon illustrations", "semi-realistic drawings", "watercolour style", "black & white outline (for colouring)", "photographic style"],
      },
    ],
    template: (v, ctx) =>
      `You are a professional EFL/MFL materials designer creating a print-ready flashcard set. Generate the following:

VOCABULARY THEME: ${v.topic || "animals — wild & domestic"}
CARD COUNT & LAYOUT: ${v.count || "9 cards (3×3) — standard set"}
CARD CONTENT FORMAT: ${v.cardContent || "image + target language word"}
ILLUSTRATION STYLE: ${v.style || "clean flat vector icons"}

DESIGN SPECIFICATIONS:
• Every card: identical size (recommended 9cm × 6cm), consistent border (2mm rounded corners), white background
• Each image centred in the upper 70% of the card; text in lower 30%
• Typography: bold, sans-serif, minimum 12pt — legible when laminated and held at arm's length
• All illustrations: same visual weight, consistent colour palette, same level of detail
• Cultural diversity reflected where human figures appear
• Images must be immediately recognisable without labels — no abstract representations
• Crop marks included for cutting; 3mm bleed on all edges
• The set should contain no repeated concepts — each card targets a unique lexical item
• Print-ready: 300 dpi, CMYK-safe colours, works in greyscale${ctxLine(ctx)}`,
  },

  // 10 ── Story sequence
  {
    id: "story",
    title: "Раскадровка истории",
    emoji: "📖",
    description: "Серия кадров для отработки нарратива, времён, пересказа текста",
    badge: "📚 Narrative",
    skillFocus: ["Writing", "Speaking", "Grammar"],
    blocks: [
      {
        id: "plot",
        label: "Сюжет / жанр",
        icon: "📜",
        options: ["everyday problem → solution", "unexpected journey / adventure", "birthday / celebration", "lost and found", "helping someone in need", "environmental problem & solution", "mystery / detective story", "achieving a goal after failure"],
        freeText: true,
        placeholder: "Например: a child rescues a stray animal…",
      },
      {
        id: "frames",
        label: "Количество кадров",
        icon: "🎞️",
        options: ["3 frames — beginning / middle / end (A1–A2)", "4 frames — expanded arc (A2–B1)", "6 frames — full short story (B1)", "8 frames — detailed narrative (B2+)", "12 frames — graphic novel page (C1)"],
      },
      {
        id: "grammarFocus",
        label: "Грамматическая цель",
        icon: "⏰",
        options: ["past simple — regular events", "past continuous — interrupted actions", "past simple vs past continuous", "present perfect — recent events", "future forms — predictions, plans", "reported speech — retelling", "mixed tenses — full narrative"],
      },
      {
        id: "format",
        label: "Формат раскадровки",
        icon: "🖼️",
        options: ["comic strip with speech bubbles (blank)", "storyboard grid with caption lines", "sequential cards for ordering activity", "single poster with numbered panels", "picture book spread (2 pages)"],
      },
    ],
    template: (v, ctx) =>
      `You are an expert educational graphic novelist creating a sequential visual narrative for language teaching. Design the following storyboard:

PLOT / GENRE: ${v.plot || "everyday problem → solution"}
NUMBER OF FRAMES: ${v.frames || "6 frames — full short story (B1)"}
TARGET GRAMMAR STRUCTURE: ${v.grammarFocus || "past simple — regular events"}
FORMAT: ${v.format || "storyboard grid with caption lines"}

NARRATIVE DESIGN REQUIREMENTS:
• Story arc must be clear and self-contained — beginning, complication, resolution visible in sequence
• Each frame should be rich enough to generate 2–3 target sentences independently
• Character design consistent across all frames (same clothes, hair, proportions)
• Visual storytelling strong enough to function WITHOUT captions — images carry the narrative
• Emotional beats visible through character expression and body language
• Grammar target embedded in the visual logic: e.g., for past simple — show clearly completed actions; for past continuous — show interrupted ongoing actions
• Caption/dialogue boxes: empty with ruled lines (3 lines per frame) for learner writing
• Frames numbered; page has title space at top; student name field at bottom
• Style: clear, expressive, age-appropriate cartoon — consistent across all panels${ctxLine(ctx)}`,
  },

  // 11 ── Map / floor plan
  {
    id: "map",
    title: "Карта и план местности",
    emoji: "🗺️",
    description: "Детальная карта для предлогов места, маршрутов и описания пространства",
    badge: "📍 Spatial language",
    skillFocus: ["Vocabulary", "Speaking", "Grammar"],
    blocks: [
      {
        id: "mapType",
        label: "Тип карты",
        icon: "🗺️",
        options: ["city / town centre map", "floor plan — house or flat", "school floor plan", "shopping mall map", "theme park map", "island / adventure map", "subway / metro map", "nature park / hiking trail map"],
        freeText: true,
        placeholder: "Например: a hospital floor plan…",
      },
      {
        id: "objects",
        label: "Объекты / здания",
        icon: "🏢",
        options: ["shops, café, bank, post office, pharmacy", "park, library, school, hospital, police station", "transport: bus stop, train station, car park", "residential: houses, flats, gardens", "landmarks: monuments, fountains, squares", "comprehensive mix — 15–20 buildings"],
      },
      {
        id: "taskType",
        label: "Тип задания",
        icon: "📝",
        options: ["give & follow directions (turn left/right, go straight)", "describe locations (next to, opposite, between)", "there is / there are sentences", "information gap — A & B have different versions", "spot the differences — two map versions", "describe and draw — dictation activity"],
      },
      {
        id: "labels",
        label: "Подписи на карте",
        icon: "🏷️",
        options: ["all buildings labelled", "numbers only — word list provided separately", "50% labelled, 50% blank for learners", "completely blank — dictation or memory task"],
      },
    ],
    template: (v, ctx) =>
      `You are a professional cartographer and educational materials designer. Create a detailed, pedagogically purposeful map for language teaching:

MAP TYPE: ${v.mapType || "city / town centre map"}
BUILDINGS / FEATURES TO INCLUDE: ${v.objects || "comprehensive mix — 15–20 buildings"}
TARGET LANGUAGE TASK: ${v.taskType || "give & follow directions (turn left/right, go straight)"}
LABELLING CONVENTION: ${v.labels || "all buildings labelled"}

CARTOGRAPHIC DESIGN REQUIREMENTS:
• Bird's-eye view, proportional layout with named streets/paths
• Each building/location represented by a clear icon + optional label
• Compass rose (N/S/E/W) included in corner
• Scale bar included (e.g., «1cm = 50m»)
• Map legend/key included at bottom or side
• Streets wide enough to allow direction-giving routes
• At least 2 clear landmark intersections for giving directions
• Buildings' icons immediately recognisable (hospital = red cross, bank = £/$ symbol etc.)
• Typography: bold labels, minimum 8pt, no label overlaps
• Clean grid layout, suitable for photocopying at A4
• If information-gap version: create two variants with 3–5 differences in building placement${ctxLine(ctx)}`,
  },

  // 12 ── Dialogue illustration
  {
    id: "dialogue",
    title: "Иллюстрация диалога",
    emoji: "💬",
    description: "Сцена с персонажами и пустыми репликами — создание и разыгрывание диалогов",
    badge: "🗣️ Speaking",
    skillFocus: ["Speaking", "Writing", "Grammar"],
    blocks: [
      {
        id: "situation",
        label: "Ситуация",
        icon: "🎭",
        options: ["at a shop / buying something", "at the airport / check-in", "at the doctor's / describing symptoms", "asking for directions on the street", "at a restaurant / ordering food", "a job interview", "meeting someone for the first time", "phoning to book / make a reservation", "at a hotel / checking in", "resolving a complaint / problem"],
        freeText: true,
        placeholder: "Например: at a vet with a sick pet…",
      },
      {
        id: "characters",
        label: "Персонажи",
        icon: "👥",
        options: ["2 characters — equal roles", "2 characters — customer + service provider", "3 characters — group interaction", "4 characters — team discussion", "1 character on phone — caller only visible"],
      },
      {
        id: "bubbles",
        label: "Речевые пузыри",
        icon: "💭",
        options: ["2 empty bubbles — starter prompt", "4 empty bubbles — short dialogue", "6 alternating empty bubbles — full exchange", "bubbles with first word / phrase given", "thought bubbles (what character is thinking)"],
      },
      {
        id: "scaffolding",
        label: "Языковые подсказки",
        icon: "💡",
        options: ["no scaffolding — open task", "key vocabulary listed below image", "functional phrases bank beside image", "gapped sentences to complete", "model dialogue on reverse side"],
      },
    ],
    template: (v, ctx) =>
      `You are a specialist in designing communicative language teaching (CLT) visual materials. Create a dialogue illustration prompt:

SITUATION / CONTEXT: ${v.situation || "at a restaurant / ordering food"}
CHARACTERS: ${v.characters || "2 characters — customer + service provider"}
SPEECH BUBBLES: ${v.bubbles || "4 empty bubbles — short dialogue"}
SCAFFOLDING LEVEL: ${v.scaffolding || "key vocabulary listed below image"}

ILLUSTRATION REQUIREMENTS:
• Scene background immediately communicates the situation — no ambiguity about context
• Character body language, expressions, and positioning match the communication dynamic
• Speech bubbles: clean, clearly attributed to each character, empty interior with light-ruled line for writing
• Bubble stems point clearly to speaker's mouth
• Characters diverse — varied ethnicity, age-appropriate for the learning context
• If 3+ characters: clear spatial arrangement showing who is talking to whom
• Style: semi-realistic cartoon — professional, not childish (unless age group requires)
• Page layout: image takes up 70% of A5 card; scaffolding section below with clean typography
• Vocabulary bank (if included): 8–12 items relevant to the situation, neatly arranged in a box${ctxLine(ctx)}`,
  },

  // 13 ── Comparison
  {
    id: "comparison",
    title: "Сравнительные изображения",
    emoji: "⚖️",
    description: "Два объекта рядом — для сравнительных степеней, дебатов, описания",
    badge: "📐 Comparatives",
    skillFocus: ["Grammar", "Speaking", "Writing"],
    blocks: [
      {
        id: "objects",
        label: "Объекты для сравнения",
        icon: "🔄",
        options: ["two animals (size, speed, habitat)", "two cities (population, climate, culture)", "two houses / apartments", "two means of transport", "two people (appearance, lifestyle)", "past vs present (same place)", "healthy vs unhealthy options", "two careers / professions"],
        freeText: true,
        placeholder: "Например: two smartphones from different eras…",
      },
      {
        id: "adjectives",
        label: "Прилагательные для отработки",
        icon: "📝",
        options: ["size: big / small / tall / short", "speed: fast / slow", "age: old / new / modern / ancient", "price: expensive / cheap", "quality: good / bad / better / worse", "appearance: beautiful / ugly / colourful / plain", "distance: near / far", "custom set"],
        freeText: true,
        placeholder: "Например: polluted / clean, noisy / quiet…",
      },
      {
        id: "grammarGoal",
        label: "Грамматическая структура",
        icon: "📚",
        options: ["comparative: -er than / more … than", "superlative: the …-est / the most …", "as … as / not as … as", "both … and … / neither … nor …", "whereas / however / on the other hand"],
      },
      {
        id: "layout",
        label: "Компоновка",
        icon: "↔️",
        options: ["side by side on one sheet", "before & after (vertical layout)", "two separate flashcards", "annotated diagram with labelled differences"],
      },
    ],
    template: (v, ctx) =>
      `You are an expert educational materials illustrator specialising in grammar-integrated visuals. Create a comparative image set:

OBJECTS TO COMPARE: ${v.objects || "two means of transport"}
ADJECTIVES TO ELICIT: ${v.adjectives || "size: big / small / tall / short"}
TARGET GRAMMAR STRUCTURE: ${v.grammarGoal || "comparative: -er than / more … than"}
LAYOUT: ${v.layout || "side by side on one sheet"}

DESIGN REQUIREMENTS:
• Each object rendered with identical perspective, scale reference, and detail level — comparison is fair and visual
• Differences between objects are stark and immediately visible WITHOUT labels
• Include a shared scale reference (person silhouette, common object) to make comparisons objective
• Labels: «Object A» and «Object B» — neutral, not prescriptive
• Bottom section: gapped sentence prompts — «Object A is _______ than Object B» (3–5 sentences)
• If before/after: clear temporal markers (clock, calendar, season cues)
• Colour-coding: Object A in warm tones, Object B in cool tones — consistent throughout
• No value judgements implied — both objects depicted positively
• Print-ready A4 landscape format${ctxLine(ctx)}`,
  },

  // 14 ── Timeline
  {
    id: "timeline",
    title: "Визуальная шкала времени",
    emoji: "⏳",
    description: "Таймлайн событий — для отработки времён, хронологии и нарратива",
    badge: "🕐 Tenses",
    skillFocus: ["Grammar", "Writing", "Speaking"],
    blocks: [
      {
        id: "topic",
        label: "Тема / сюжет",
        icon: "📅",
        options: ["life story of a fictional person", "daily routine (morning to night)", "history of a technology (e.g. mobile phone)", "environmental change over decades", "language learning journey", "development of a city", "a famous historical period", "a character's week schedule"],
        freeText: true,
        placeholder: "Например: the history of aviation…",
      },
      {
        id: "events",
        label: "Количество событий",
        icon: "🔢",
        options: ["4 events — simple (A1–A2)", "6 events — standard (A2–B1)", "8 events — extended (B1–B2)", "10 events — detailed (B2+)", "12 events — comprehensive (C1)"],
      },
      {
        id: "grammarFocus",
        label: "Грамматическая цель",
        icon: "⏰",
        options: ["past simple — single completed actions", "past simple + time markers (in, ago, last)", "present perfect — life experiences", "future simple + future continuous", "mixed narrative tenses", "time conjunctions: when, after, before, as soon as"],
      },
      {
        id: "visual",
        label: "Визуальный формат",
        icon: "🎨",
        options: ["horizontal arrow timeline (classic)", "vertical scroll timeline", "circular / cyclical timeline (routines)", "illustrated road / journey path", "branching timeline (with choices)", "spiral timeline (historical eras)"],
      },
    ],
    template: (v, ctx) =>
      `You are an educational graphic designer specialising in language-learning chronological materials. Create the following visual timeline:

SUBJECT / NARRATIVE: ${v.topic || "life story of a fictional person"}
NUMBER OF EVENTS: ${v.events || "6 events — standard (A2–B1)"}
TARGET GRAMMAR: ${v.grammarFocus || "past simple — single completed actions"}
VISUAL FORMAT: ${v.visual || "horizontal arrow timeline (classic)"}

TIMELINE DESIGN REQUIREMENTS:
• Each event node: small illustration (icon/vignette) + date/time marker + 2 blank lines for writing
• Events spaced proportionally — if real dates, maintain chronological spacing
• Visual motif consistent throughout (same character, same art style)
• Grammar scaffolding built in: time expressions printed beside each node (e.g., «In 1995…», «Three years later…»)
• Direction of reading obvious (left→right or top→bottom with arrows)
• Colour gradient along the timeline (cool → warm) to reinforce temporal progression
• Start and end points clearly marked
• Empty event nodes for learner information-gap extension activity
• Print-ready A4 landscape; also works as A3 classroom display
• Font: clean, legible, minimum 10pt for all text elements${ctxLine(ctx)}`,
  },

  // 15 ── Mind map
  {
    id: "mindmap",
    title: "Ментальная карта по теме",
    emoji: "🧠",
    description: "Визуальная mind map для активации словаря, брейнсторма и структурирования идей",
    badge: "💡 Brainstorm",
    skillFocus: ["Vocabulary", "Speaking", "Writing"],
    blocks: [
      {
        id: "centralTopic",
        label: "Центральная тема",
        icon: "🎯",
        options: ["FOOD & NUTRITION", "TRAVEL & TRANSPORT", "TECHNOLOGY & MEDIA", "HEALTH & LIFESTYLE", "ENVIRONMENT & NATURE", "EDUCATION & SCHOOL", "WORK & CAREERS", "CITY & COMMUNITY", "SPORT & HOBBIES", "FAMILY & RELATIONSHIPS"],
        freeText: true,
        placeholder: "Например: MUSIC, FASHION, SPACE…",
      },
      {
        id: "branches",
        label: "Структура ветвей",
        icon: "🌿",
        options: ["4 main branches, 3 sub-branches each", "6 main branches, 2 sub-branches each", "8 main branches, no sub-branches (simpler)", "3 main branches, 4 sub-branches each (deeper)"],
      },
      {
        id: "filling",
        label: "Заполнение карты",
        icon: "✍️",
        options: ["fully pre-filled — reference map", "main branches filled, sub-branches empty", "only central topic given — fully blank", "key words given randomly — learners organise", "images instead of words on branches"],
      },
      {
        id: "style",
        label: "Стиль оформления",
        icon: "🎨",
        options: ["classic spider diagram — colour-coded branches", "organic tree / root structure", "cloud / bubble clusters", "illustrated — small icons on each branch", "minimalist black & white for annotation"],
      },
    ],
    template: (v, ctx) =>
      `You are an expert in visual learning design and vocabulary teaching methodology. Create a pedagogical mind map for the following:

CENTRAL TOPIC: ${v.centralTopic || "TRAVEL & TRANSPORT"}
BRANCH STRUCTURE: ${v.branches || "6 main branches, 2 sub-branches each"}
PRE-FILLING LEVEL: ${v.filling || "main branches filled, sub-branches empty"}
VISUAL STYLE: ${v.style || "classic spider diagram — colour-coded branches"}

MIND MAP DESIGN SPECIFICATIONS:
• Central topic in a large, visually prominent shape (circle, cloud, or star) at centre
• Each main branch a distinct colour — consistent throughout its sub-branches
• Branch thickness decreases from centre outward (main > secondary > tertiary)
• Word placement: along the branch line, not in boxes (unless bubble style)
• If illustrated: each main branch has a small representative icon (5mm × 5mm)
• Empty nodes: clearly outlined shapes with dotted borders — distinct from filled nodes
• Key vocabulary selected for productive use: primarily nouns, verbs, and adjectives
• Typography hierarchy: central topic 18pt bold → main branches 12pt bold → sub-branches 10pt regular
• A4 landscape, optimised for both colour printing and black & white photocopy
• Include a small «Extra vocabulary» box in one corner for overflow words${ctxLine(ctx)}`,
  },

  // 16 ── Infographic
  {
    id: "infographic",
    title: "Образовательная инфографика",
    emoji: "📊",
    description: "Наглядные факты, данные и процессы — для reading, discussion и расширения кругозора",
    badge: "📈 Reading & CLIL",
    skillFocus: ["Reading", "Speaking", "CLIL"],
    blocks: [
      {
        id: "topic",
        label: "Тема инфографики",
        icon: "📋",
        options: ["world languages — facts & numbers", "facts about an English-speaking country", "how the human brain learns languages", "climate change — key data", "social media & screen time statistics", "the history of a cultural tradition", "healthy eating — nutritional facts", "space exploration — key milestones"],
        freeText: true,
        placeholder: "Например: the Olympic Games, renewable energy…",
      },
      {
        id: "dataFormat",
        label: "Тип данных",
        icon: "📉",
        options: ["statistics with icons (pictograph)", "step-by-step process (flowchart)", "comparison of 2–3 options", "top 5 / top 10 list with visuals", "timeline of key events", "pros & cons / advantages & disadvantages", "cause & effect diagram", "pie / bar chart with annotation"],
      },
      {
        id: "languageDemand",
        label: "Языковая нагрузка",
        icon: "📚",
        options: ["minimal text — mostly visuals and numbers", "short labels and captions (A2–B1)", "full sentences with data commentary (B2)", "academic register with hedging language (C1)"],
      },
      {
        id: "taskIntegration",
        label: "Интеграция с заданием",
        icon: "📝",
        options: ["read and answer comprehension questions", "find three surprising facts — discussion", "use data to write a short report paragraph", "debate: argue for/against using the statistics"],
      },
    ],
    template: (v, ctx) =>
      `You are a professional infographic designer and CLIL (Content and Language Integrated Learning) materials specialist. Create the following educational infographic:

TOPIC: ${v.topic || "world languages — facts & numbers"}
DATA FORMAT / STRUCTURE: ${v.dataFormat || "statistics with icons (pictograph)"}
LANGUAGE COMPLEXITY: ${v.languageDemand || "short labels and captions (A2–B1)"}
CLASSROOM TASK INTEGRATION: ${v.taskIntegration || "read and answer comprehension questions"}

INFOGRAPHIC DESIGN REQUIREMENTS:
• All factual information must be plausible, accurate, and appropriately sourced (add «Sources: [plausible reference]» at foot)
• Visual hierarchy: one key headline statistic / fact dominates; supporting data flows from it
• Icon-to-text ratio: minimum 60% visual, maximum 40% text
• Colour palette: 3–4 colours maximum, high contrast, print-safe
• Typography: clear hierarchy (title 24pt → subtitle 16pt → body 12pt → captions 9pt)
• Every data point has a corresponding visual representation — no orphan text blocks
• Numbers: displayed large and prominently — they are the visual anchor
• Language is grade-appropriate for the CEFR level specified
• Include a «Discussion starter» question box at bottom (1–2 open questions)
• Vertical portrait format, A4, suitable for classroom display and photocopying${ctxLine(ctx)}`,
  },

  // 17 ── Authentic documents
  {
    id: "realia",
    title: "Аутентичные документы и реалии",
    emoji: "📋",
    description: "Меню, билеты, расписания, формы — реальные материалы для чтения и ролевых игр",
    badge: "🎭 Realia",
    skillFocus: ["Reading", "Speaking", "Writing"],
    blocks: [
      {
        id: "documentType",
        label: "Тип документа",
        icon: "📄",
        options: ["restaurant menu (full menu)", "boarding pass / e-ticket", "supermarket receipt", "hotel booking confirmation", "train / bus timetable", "medical appointment form", "job advertisement", "apartment rental listing", "event poster / flyer", "travel insurance document"],
        freeText: true,
        placeholder: "Например: a bank statement, a school report…",
      },
      {
        id: "country",
        label: "Страна / культурный контекст",
        icon: "🌍",
        options: ["UK — British English conventions", "USA — American English conventions", "Australia — Australian context", "Canada — bilingual context", "Ireland", "culturally neutral / international"],
      },
      {
        id: "authenticity",
        label: "Степень заполнения",
        icon: "✍️",
        options: ["fully completed model document", "partially completed — learner fills gaps", "blank template — learner creates own", "two versions — spot the error (one has 3 mistakes)"],
      },
      {
        id: "pedagogicalTask",
        label: "Учебная задача",
        icon: "📝",
        options: ["reading comprehension questions (printed below)", "role-play using the document", "write a response to the document", "find and correct 3 errors", "compare with equivalent from learner's country"],
      },
    ],
    template: (v, ctx) =>
      `You are a professional document designer creating highly authentic-looking realia for language classroom use. Produce the following:

DOCUMENT TYPE: ${v.documentType || "restaurant menu (full menu)"}
CULTURAL CONTEXT: ${v.country || "UK — British English conventions"}
COMPLETION STATUS: ${v.authenticity || "partially completed — learner fills gaps"}
PEDAGOGICAL TASK INTEGRATION: ${v.pedagogicalTask || "reading comprehension questions (printed below)"}

AUTHENTICITY REQUIREMENTS:
• Document must look indistinguishable from a real example — correct layout conventions for the country
• Appropriate fonts, logo placeholder, colour scheme for the document type
• All prices/dates/times must be internally consistent and plausible
• Language register matches document type: formal, semi-formal, or casual as appropriate
• If partially completed: blank fields clearly marked with underscores or grey boxes
• If error version: errors are plausible language mistakes (not obvious typos) — marked on teacher key only
• Vocabulary level appropriate to CEFR level specified — technical terms glossed if needed
• Task section below document: clean typography, numbered questions, answer space included
• A5 or A4 format as appropriate to document type
• Note at foot: «For educational use only — fictional document»${ctxLine(ctx)}`,
  },

  // 18 ── Before / After
  {
    id: "before_after",
    title: "До и после / Было — Стало",
    emoji: "🔄",
    description: "Визуальный контраст прошлого и настоящего — для времён, экологии, изменений",
    badge: "🕰️ Change & contrast",
    skillFocus: ["Grammar", "Speaking", "Writing"],
    blocks: [
      {
        id: "subject",
        label: "Объект изменений",
        icon: "🏙️",
        options: ["a town / city (50 years apart)", "a bedroom (messy → tidy)", "a person's appearance (young → old)", "a landscape (deforestation impact)", "technology (vintage → modern)", "a character's physical fitness journey", "a coastline (climate change impact)", "a school (renovation before/after)"],
        freeText: true,
        placeholder: "Например: a coral reef over 20 years…",
      },
      {
        id: "grammarFocus",
        label: "Грамматическая цель",
        icon: "📝",
        options: ["used to + infinitive — past habits", "would + infinitive — past routines", "present perfect: has changed / has become", "comparative: is now bigger / more crowded than", "passive voice: has been built / was demolished", "conditionals: if we don't act, it will…"],
      },
      {
        id: "contrast",
        label: "Степень контраста",
        icon: "↔️",
        options: ["subtle change — 5 differences", "moderate change — 10 differences", "dramatic transformation — complete change"],
      },
      {
        id: "layout",
        label: "Компоновка",
        icon: "🖼️",
        options: ["two panels side by side (BEFORE | AFTER)", "split image (left half before / right half after)", "top & bottom vertical layout", "three stages: before / during / after"],
      },
    ],
    template: (v, ctx) =>
      `You are an editorial illustrator specialising in visual contrast materials for language education. Create a before/after visual comparison:

SUBJECT OF CHANGE: ${v.subject || "a town / city (50 years apart)"}
TARGET GRAMMAR STRUCTURE: ${v.grammarFocus || "used to + infinitive — past habits"}
DEGREE OF CHANGE: ${v.contrast || "dramatic transformation — complete change"}
LAYOUT FORMAT: ${v.layout || "two panels side by side (BEFORE | AFTER)"}

VISUAL REQUIREMENTS:
• «BEFORE» and «AFTER» labels in bold, clearly positioned — indicate time period (e.g., «1975» vs «2025»)
• Viewpoint is IDENTICAL in both panels — same camera angle, same framing — only content changes
• Changes are visually striking and immediately discussable
• Both panels contain equal visual detail — neither looks unfinished
• 5–8 specific, nameable differences visible
• Grammar target embedded in what changes: e.g., for «used to» — show things that existed before and are now gone
• Mood and atmosphere can differ (e.g., warm sunny past vs grey polluted present) to provoke discussion
• Bottom section: guided writing prompts — «Before, there used to be _______. Now, _______» (3 sentence starters)
• Print-ready A4 landscape${ctxLine(ctx)}`,
  },

  // 19 ── Puzzle / cut-up
  {
    id: "puzzle",
    title: "Пазлы и разрезные карточки",
    emoji: "🧩",
    description: "Изображение, разрезанное для группового задания или упражнения на соответствие",
    badge: "✂️ Collaborative",
    skillFocus: ["Vocabulary", "Speaking", "Grammar"],
    blocks: [
      {
        id: "image",
        label: "Тип изображения",
        icon: "🖼️",
        options: ["world map / continents", "detailed scene (room, street, market)", "life cycle / process diagram", "famous landmark exterior", "animal / human body diagram", "story sequence jumbled", "sentence structure puzzle (grammar)"],
        freeText: true,
        placeholder: "Например: a diagram of a volcano…",
      },
      {
        id: "pieces",
        label: "Количество частей",
        icon: "🔢",
        options: ["4 pieces (2×2) — youngest/beginner", "6 pieces (2×3) — elementary", "9 pieces (3×3) — intermediate", "12 pieces (3×4) — upper-intermediate", "16 pieces (4×4) — advanced group challenge"],
      },
      {
        id: "taskOnPieces",
        label: "Задание на кусочках",
        icon: "📋",
        options: ["plain pieces — assemble only", "a vocabulary word on each piece", "a question on each piece (discuss to assemble)", "sentence fragment — complete the grammar structure", "a number indicating story sequence"],
      },
      {
        id: "groupWork",
        label: "Формат групповой работы",
        icon: "👥",
        options: ["each group assembles independently", "jigsaw reading — each learner holds 2–3 pieces, describes to peers", "competitive race — first group to complete wins", "silent assembly — no talking, only gestures"],
      },
    ],
    template: (v, ctx) =>
      `You are a specialist in collaborative learning activity design for language classrooms. Create a cut-up puzzle visual:

IMAGE TYPE: ${v.image || "detailed scene (room, street, market)"}
NUMBER OF PIECES: ${v.pieces || "9 pieces (3×3) — intermediate"}
CONTENT ON EACH PIECE: ${v.taskOnPieces || "a vocabulary word on each piece"}
GROUP WORK FORMAT: ${v.groupWork || "jigsaw reading — each learner holds 2–3 pieces, describes to peers"}

DESIGN REQUIREMENTS:
• Base image must be visually rich — every piece contains recognisable, discussable content
• Grid lines clearly marked as dashed cut lines — crop marks at corners of each piece
• Each piece numbered on the BACK (teacher key) — not on the front (to avoid giving assembly away)
• If words/questions on pieces: placed in a consistent bottom banner — does not obscure the image
• Image composition: no critical information at the edge of the base image (which gets cropped)
• Pieces must collectively tell the full story — no piece is blank or empty
• Print-ready A4 with 5mm margin; pieces are cut-safe
• Include teacher instruction box at top: «Cut along dashed lines before class»
• Style: clear, detailed illustration that rewards close inspection${ctxLine(ctx)}`,
  },

  // 20 ── Classroom poster
  {
    id: "poster",
    title: "Постер и плакат для кабинета",
    emoji: "📌",
    description: "Грамматические правила, лексика, мотивация — оформление учебного пространства",
    badge: "🏫 Classroom display",
    skillFocus: ["Grammar", "Vocabulary", "Culture"],
    blocks: [
      {
        id: "posterType",
        label: "Тип постера",
        icon: "📋",
        options: ["grammar reference chart", "topic vocabulary display", "motivational language quote", "phonetic alphabet (IPA)", "classroom language phrases", "world map with language statistics", "cultural facts about target language country", "writing frames / sentence starters"],
        freeText: true,
        placeholder: "Например: irregular verbs table, idioms…",
      },
      {
        id: "contentFocus",
        label: "Конкретное содержание",
        icon: "📚",
        options: ["verb tenses overview table", "question formation rules", "modal verbs + meaning + example", "connectives & discourse markers", "common collocations", "prefixes & suffixes", "confusable words / false friends", "phrasal verbs by theme"],
        freeText: true,
        placeholder: "Например: irregular plurals, reporting verbs…",
      },
      {
        id: "colorScheme",
        label: "Цветовая схема",
        icon: "🎨",
        options: ["bold primaries — red, yellow, blue (energetic)", "pastel tones — soft and calming", "dark background with white/light text (dramatic)", "monochrome — black & white only", "branded school colours (describe below)", "earth tones — natural, warm"],
        freeText: true,
        placeholder: "Например: teal and coral, navy and gold…",
      },
      {
        id: "size",
        label: "Формат",
        icon: "📏",
        options: ["A4 portrait — individual reference", "A4 landscape — desk card", "A3 portrait — wall display", "A3 landscape — wall display", "A2 — large classroom poster", "Square 50cm × 50cm"],
      },
    ],
    template: (v, ctx) =>
      `You are a professional educational graphic designer specialising in classroom environment displays. Create the following poster:

POSTER TYPE: ${v.posterType || "grammar reference chart"}
CONTENT FOCUS: ${v.contentFocus || "verb tenses overview table"}
COLOUR SCHEME: ${v.colorScheme || "bold primaries — red, yellow, blue (energetic)"}
FORMAT: ${v.size || "A3 portrait — wall display"}

DESIGN SPECIFICATIONS:
• Visual hierarchy: title (largest) → subheadings → examples → notes
• Every grammar rule illustrated with at least one example sentence in clear context
• Colour-coding used systematically: e.g., one colour per tense / per category
• Icons and small illustrations support every text block — no text-only sections
• Typography: bold sans-serif headings, readable body text (minimum 12pt for A4, 16pt for A3+)
• Consistent visual language throughout — same style icons, same margin rules
• QR code placeholder (bottom corner) — «Scan for interactive practice»
• Print-safe colour palette — works when photocopied in black & white
• All language examples: correct, natural, contextually appropriate for the level
• Target language text checked against CEFR level — no unexplained above-level vocabulary
• Professional finish: aligned elements, consistent padding, no visual clutter${ctxLine(ctx)}`,
  },

  // 21 ── Speaking role cards
  {
    id: "speaking_cards",
    title: "Ролевые карточки для говорения",
    emoji: "🎤",
    description: "Иллюстрированные карточки с ролью, целью и подсказками — для speaking tasks",
    badge: "🗣️ Role-play",
    skillFocus: ["Speaking", "Vocabulary", "Grammar"],
    blocks: [
      {
        id: "situation",
        label: "Ситуация / контекст",
        icon: "🎭",
        options: ["booking a flight ticket", "negotiating a price at a market", "reporting a problem to a manager", "describing symptoms to a doctor", "interviewing for a job", "complaining about a faulty product", "planning a group trip", "resolving a flatmate disagreement", "pitching a business idea", "arranging a surprise party"],
        freeText: true,
        placeholder: "Например: helping a lost tourist find their hotel…",
      },
      {
        id: "roleStructure",
        label: "Структура ролей",
        icon: "👥",
        options: ["Card A + Card B (2 players — information gap)", "Card A + B + C (3 players — group dynamic)", "4 cards (team decision-making)", "same card for all (open discussion)"],
      },
      {
        id: "scaffolding",
        label: "Уровень поддержки",
        icon: "💡",
        options: ["full script provided — read and adapt", "key phrases listed — choose and build", "goal only — fully open (C1+)", "sentence starters + vocabulary bank", "visual prompts only — no text support"],
      },
      {
        id: "assessment",
        label: "Оценочный фокус",
        icon: "✅",
        options: ["fluency — keep talking for 2 minutes", "accuracy — use 5 target structures correctly", "vocabulary — include 8 topic words", "interaction — ask and respond appropriately", "task completion — achieve the goal"],
      },
    ],
    template: (v, ctx) =>
      `You are an expert in communicative language teaching (CLT) and task-based language teaching (TBLT). Design a professional role-play card set:

SITUATION / SCENARIO: ${v.situation || "booking a flight ticket"}
ROLE CARD STRUCTURE: ${v.roleStructure || "Card A + Card B (2 players — information gap)"}
SCAFFOLDING LEVEL: ${v.scaffolding || "key phrases listed — choose and build"}
ASSESSMENT FOCUS: ${v.assessment || "task completion — achieve the goal"}

ROLE CARD DESIGN REQUIREMENTS:
• Each card: A5 landscape, clean border, card letter in bold circle top-left
• ROLE header: who the learner is (name, job, relationship)
• SITUATION: 2–3 sentences explaining context
• YOUR GOAL: one clear, achievable communicative task
• USEFUL LANGUAGE section: 5–8 phrases/sentence starters appropriate to role
• INFORMATION section: specific details learner needs (prices, times, opinions) — creates genuine information gap
• ILLUSTRATION: small character sketch/icon representing the role (top right corner)
• Cards A and B contain COMPLEMENTARY information — neither can complete the task alone
• Difficulty calibrated to CEFR level — all language in the useful phrases section is at or slightly above level
• Print-ready, laminate-friendly design; distinct colours for different roles (Card A warm, Card B cool tones)${ctxLine(ctx)}`,
  },

  // 22 ── Listening support
  {
    id: "listening",
    title: "Визуальная поддержка аудирования",
    emoji: "🎧",
    description: "Pre-listening, while-listening и post-listening картинки и схемы",
    badge: "👂 Listening",
    skillFocus: ["Listening", "Vocabulary", "Speaking"],
    blocks: [
      {
        id: "stage",
        label: "Этап урока",
        icon: "📻",
        options: ["PRE-listening — activate vocabulary and predict content", "WHILE-listening — visual support for comprehension", "POST-listening — check understanding and discuss"],
      },
      {
        id: "taskType",
        label: "Тип задания",
        icon: "🎵",
        options: ["predict the topic from one image", "match speaker to image (who is talking?)", "number pictures in order heard", "fill in missing information on a form/map", "tick correct picture from 3 options (multiple choice)", "draw / complete a diagram while listening"],
      },
      {
        id: "topic",
        label: "Тема аудио",
        icon: "🎙️",
        options: ["everyday conversation (shopping, travel)", "radio news item", "interview / podcast excerpt", "instructions / how-to", "narrative / story", "academic lecture extract", "phone call / message"],
        freeText: true,
        placeholder: "Например: a weather forecast, a sports commentary…",
      },
      {
        id: "supportLevel",
        label: "Степень визуальной поддержки",
        icon: "🔎",
        options: ["high support — detailed images, key vocabulary labelled", "medium support — images with blank labels", "low support — minimal images, mostly blank forms", "no support — post-listening discussion image only"],
      },
    ],
    template: (v, ctx) =>
      `You are a specialist in listening skills pedagogy and visual learning design. Create the following listening support material:

LESSON STAGE: ${v.stage || "PRE-listening — activate vocabulary and predict content"}
TASK TYPE: ${v.taskType || "predict the topic from one image"}
AUDIO TOPIC / GENRE: ${v.topic || "everyday conversation (shopping, travel)"}
VISUAL SUPPORT LEVEL: ${v.supportLevel || "medium support — images with blank labels"}

DESIGN SPECIFICATIONS:
• All images must be unambiguous and directly related to the listening content
• For prediction tasks: image is evocative but not revealing — invites hypothesis, not confirmation
• For while-listening tasks: images/forms designed so learners can respond WITHOUT pausing audio
• Answer fields: clearly positioned, sized appropriately for handwritten responses
• Layout clean and uncluttered — no visual noise during listening
• If multiple images: arranged logically (grid or sequence), numbered clearly
• Vocabulary items (if any): printed in a separate pre-reading box — not embedded in task
• Task instructions: bold, brief, clear — one action verb per instruction
• Suitable for: projecting on board, individual worksheets, or digital submission
• Print-ready A4, works in greyscale${ctxLine(ctx)}`,
  },

  // 23 ── Writing prompt image
  {
    id: "writing_prompt",
    title: "Визуальный стимул для письма",
    emoji: "✍️",
    description: "Богатая деталями картинка как отправная точка для сочинения, описания, эссе",
    badge: "📖 Writing",
    skillFocus: ["Writing", "Grammar", "Vocabulary"],
    blocks: [
      {
        id: "writingGenre",
        label: "Жанр текста",
        icon: "📝",
        options: ["informal letter to a friend", "formal email / complaint", "descriptive paragraph (place or person)", "narrative short story", "opinion essay (for & against)", "report or article", "review (film, book, restaurant)", "diary entry / personal journal"],
      },
      {
        id: "imageType",
        label: "Тип изображения-стимула",
        icon: "🖼️",
        options: ["mysterious scene — something has happened (what?)", "a character with a problem / decision to make", "a place rich in atmosphere and detail", "a moment of intense emotion", "a split-image: two contrasting scenes", "an unusual or surreal situation", "a beautiful / dramatic landscape"],
        freeText: true,
        placeholder: "Например: an abandoned house with a light on…",
      },
      {
        id: "scaffolding",
        label: "Scaffolding на странице",
        icon: "💡",
        options: ["no scaffolding — pure open task", "3 guiding questions below image", "vocabulary bank of 12 words", "paragraph plan / writing frame", "model sentence openers (5 per paragraph)", "labelled image details (nouns for description)"],
      },
      {
        id: "wordTarget",
        label: "Целевой объём",
        icon: "📏",
        options: ["50–80 words (A1–A2, sentence level)", "100–150 words (A2–B1, paragraph)", "180–220 words (B1–B2, structured text)", "250–350 words (B2, essay)", "350–500 words (C1, extended writing)"],
      },
    ],
    template: (v, ctx) =>
      `You are a master of visual writing stimulus design for language education, combining the expertise of a literary art director and an EFL writing coach. Create the following:

WRITING GENRE TARGET: ${v.writingGenre || "narrative short story"}
IMAGE STIMULUS TYPE: ${v.imageType || "mysterious scene — something has happened (what?)"}
SCAFFOLDING PROVIDED: ${v.scaffolding || "3 guiding questions below image"}
TARGET WORD COUNT: ${v.wordTarget || "180–220 words (B1–B2, structured text)"}

IMAGE DESIGN REQUIREMENTS:
• The image must provoke immediate emotional response AND genuine curiosity — learners must WANT to write
• Rich in specific, nameable details — minimum 15 describable elements
• Composition designed to trigger narrative thinking: clear focal point, implied story, open questions
• Atmosphere conveyed through lighting, colour temperature, and character expression
• No text within the image — the visual must work alone as a stimulus
• Image should be genuinely ambiguous at the key narrative question — multiple interpretations valid
• Style: atmospheric, painterly — more evocative than clinical; appropriate to writing genre
• Characters (if present): faces partly visible or turned away — preserves learner imagination
• Layout: image occupies top 55% of A4 page; scaffolding section below
• Scaffolding typography: clean, double-spaced writing lines, word count guide at bottom
• Genre-specific framing note: e.g., for formal email — include a «From:» «To:» header template${ctxLine(ctx)}`,
  },

  // 24 ── Assessment visuals
  {
    id: "assessment",
    title: "Задания для проверки с картинками",
    emoji: "📝",
    description: "Иллюстрированные тесты, matching tasks, gap-fills — оценивание с визуальной поддержкой",
    badge: "✅ Assessment",
    skillFocus: ["Vocabulary", "Grammar", "Reading"],
    blocks: [
      {
        id: "taskType",
        label: "Тип задания",
        icon: "📋",
        options: ["match image to word (12 items)", "label the diagram / picture", "multiple choice — choose correct image (A/B/C)", "describe the image in sentences (open writing)", "gap-fill with image clues", "odd one out — circle the different image", "sequence images in correct order", "true / false / not given based on image"],
      },
      {
        id: "topic",
        label: "Тема",
        icon: "📚",
        options: ["animals & nature", "food & drink", "transport & travel", "clothing & appearance", "health & body", "home & furniture", "jobs & workplaces", "daily routines & time"],
        freeText: true,
        placeholder: "Например: classroom objects, leisure activities…",
      },
      {
        id: "difficulty",
        label: "Уровень сложности",
        icon: "📊",
        options: ["A1 — high-frequency concrete vocabulary, 6 items", "A2 — everyday vocabulary, 8 items", "B1 — broader vocabulary range, 10 items", "B2 — nuanced vocabulary + context, 12 items", "C1 — academic/specialised vocabulary, 15 items"],
      },
      {
        id: "format",
        label: "Формат листа",
        icon: "📄",
        options: ["A4 with answer spaces — photocopiable", "A4 with answer grid at bottom — mark-scheme friendly", "two-column layout (image left, task right)", "test header with name / date / score fields"],
      },
    ],
    template: (v, ctx) =>
      `You are a professional language test designer and assessment specialist. Create the following illustrated assessment task:

TASK TYPE: ${v.taskType || "match image to word (12 items)"}
VOCABULARY TOPIC: ${v.topic || "food & drink"}
DIFFICULTY LEVEL: ${v.difficulty || "B1 — broader vocabulary range, 10 items"}
PAGE FORMAT: ${v.format || "test header with name / date / score fields"}

ASSESSMENT DESIGN REQUIREMENTS:
• Test header: Name: _______ Date: _______ Score: ___/___
• All images: consistent size, consistent style, unambiguous — one correct answer only
• Distractors (if MC): plausible, same category, not obviously wrong
• Items ordered from easier → harder within the task
• Answer spaces: appropriately sized for handwriting
• Mark scheme design: every item has exactly one correct answer; partial credit noted where applicable
• No cultural bias — images represent diverse, internationally familiar contexts
• Vocabulary items appropriate to specified CEFR level — no above-level surprises
• Grammar structures in any written instructions at or below level
• Images: minimum 3cm × 3cm each — visible after photocopying
• Total task completable in 10–15 minutes
• Teacher answer key included on a separate box at foot of page (for cutting off before distribution)${ctxLine(ctx)}`,
  },

  // 25 ── Game materials
  {
    id: "games",
    title: "Игровые материалы",
    emoji: "🎲",
    description: "Настолки, бинго, домино, спиннер — геймификация лексики и грамматики",
    badge: "🎯 Gamification",
    skillFocus: ["Vocabulary", "Grammar", "Speaking"],
    blocks: [
      {
        id: "gameType",
        label: "Тип игры",
        icon: "🎮",
        options: ["board game with language tasks on squares", "Bingo cards (5×5 grid)", "picture dominoes (match word + image)", "spinner with vocabulary / grammar categories", "'Who am I?' / 'What am I?' cards", "memory / snap card pairs", "snakes & ladders with language squares", "Taboo cards (describe without using key words)"],
      },
      {
        id: "languageFocus",
        label: "Языковой фокус",
        icon: "📚",
        options: ["target vocabulary revision", "grammar structure practice", "question formation (WH- questions)", "pronunciation / phonics", "conversation functions (agreeing, disagreeing)", "storytelling vocabulary", "collocations and phrases"],
        freeText: true,
        placeholder: "Например: irregular past tense forms…",
      },
      {
        id: "ageFormat",
        label: "Возраст и формат",
        icon: "👶",
        options: ["young learners — bright colours, simple rules, large text", "teenage learners — cooler design, competitive element", "adult learners — sophisticated design, strategy element", "mixed age group — universal design"],
      },
      {
        id: "players",
        label: "Число игроков",
        icon: "👥",
        options: ["2 players (pair work)", "3–4 players (small group)", "5–8 players (team game)", "whole class (class competition)"],
      },
    ],
    template: (v, ctx) =>
      `You are a specialist in gamified language learning materials design. Create the following game:

GAME TYPE: ${v.gameType || "board game with language tasks on squares"}
LANGUAGE LEARNING FOCUS: ${v.languageFocus || "target vocabulary revision"}
LEARNER AGE / DESIGN REGISTER: ${v.ageFormat || "teenage learners — cooler design, competitive element"}
NUMBER OF PLAYERS: ${v.players || "3–4 players (small group)"}

GAME DESIGN REQUIREMENTS:
• Rules printed on the game sheet — brief, clear, maximum 5 bullet points
• Visual design matches age group: engaging, non-patronising, high-energy for teens; friendly for young learners
• Language tasks embedded naturally: not interruptive, but central to game mechanics
• Balance: approximately equal mix of luck and language skill — prevents pure luck wins
• Game duration: designed for 15–20 minutes (standard language class activity slot)
• Replayability: tasks vary enough that the same game can be played multiple times
• Print-ready A3 (board game) or A4 (card game) — all elements on one sheet or clearly separated
• Include: game title, player count, time estimate, materials needed, language focus label
• Card games: crop marks included; cards minimum 6cm × 4cm
• All text at appropriate CEFR level — language in tasks is at or slightly above learner level
• Teacher instruction note on reverse / separate sheet${ctxLine(ctx)}`,
  },

  // 26 ── Cultural awareness
  {
    id: "culture",
    title: "Культурная осведомлённость",
    emoji: "🌐",
    description: "Визуальный материал для cross-cultural discussion — традиции, праздники, реалии",
    badge: "🏛️ Intercultural",
    skillFocus: ["Speaking", "Reading", "Culture"],
    blocks: [
      {
        id: "cultureTopic",
        label: "Культурная тема",
        icon: "🌍",
        options: ["national holidays & celebrations", "traditional food & cuisine", "architecture & urban landscapes", "fashion & cultural dress", "family structure & daily life", "sport & national identity", "music, arts & festivals", "school & education systems", "attitudes to time, space & politeness"],
        freeText: true,
        placeholder: "Например: British humour, American Thanksgiving…",
      },
      {
        id: "country",
        label: "Страна / регион",
        icon: "🗺️",
        options: ["UK (England / Scotland / Wales / N.Ireland)", "USA (regional diversity)", "Australia & New Zealand", "Canada", "French-speaking world", "German-speaking world", "Spanish-speaking world", "East Asian context", "Arabic-speaking world", "cross-cultural comparison (3+ countries)"],
        freeText: true,
        placeholder: "Например: the Caribbean, South Africa…",
      },
      {
        id: "visualFormat",
        label: "Визуальный формат",
        icon: "🖼️",
        options: ["rich scene illustration (typical day in the life)", "comparison grid (home culture vs target culture)", "cultural myth-busters poster (true/false facts)", "photo gallery style — 6 authentic-looking images", "map with cultural annotations", "quiz visual — «What do you know about…?»"],
      },
      {
        id: "discussionDepth",
        label: "Глубина обсуждения",
        icon: "💬",
        options: ["surface level — facts and descriptions (A1–B1)", "values and attitudes (B1–B2)", "critical intercultural comparison (B2–C1)", "stereotypes vs reality (C1–C2)"],
      },
    ],
    template: (v, ctx) =>
      `You are an intercultural communication specialist and EFL/MFL materials designer with expertise in culturally responsive pedagogy. Create the following intercultural visual material:

CULTURAL TOPIC: ${v.cultureTopic || "national holidays & celebrations"}
COUNTRY / REGION: ${v.country || "UK (England / Scotland / Wales / N.Ireland)"}
VISUAL FORMAT: ${v.visualFormat || "rich scene illustration (typical day in the life)"}
DISCUSSION DEPTH: ${v.discussionDepth || "values and attitudes (B1–B2)"}

INTERCULTURAL DESIGN REQUIREMENTS:
• Cultural representation is ACCURATE, RESPECTFUL, and avoids stereotypes and exoticisation
• Images show real people in natural situations — not costume/tourist-brochure style
• Diversity within the target culture is visible: not one monolithic representation
• Discussion prompts (if included) ask learners to COMPARE with their own culture — not judge
• Facts included (if any) are verifiable and current — no outdated or colonial framing
• Language used to discuss culture is appropriately hedged: «In many parts of the UK…» not «British people always…»
• Visual material invites genuine curiosity and empathy — not othering or fetishisation
• At bottom: 3–5 discussion questions moving from literal → inferential → personal connection
• Teacher notes on reverse: cultural briefing, potential sensitive points, extension activities
• Style: warm editorial illustration or documentary photography aesthetic — authentic feel${ctxLine(ctx)}`,
  },
];

// ─── Utility ──────────────────────────────────────────────────────────────────
function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text).catch(() => {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  });
}

// ─── Selector Pill ────────────────────────────────────────────────────────────
function SelectorPill({
  label,
  selected,
  onClick,
  size = "md",
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  size?: "sm" | "md";
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full font-medium border transition-all duration-150 cursor-pointer whitespace-nowrap ${
        size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"
      } ${
        selected
          ? "bg-[#b83227] text-white border-[#b83227] shadow-sm"
          : "bg-white text-[#5a3228] border-[#dbb8b0] hover:border-[#b83227] hover:text-[#b83227]"
      }`}
    >
      {label}
    </button>
  );
}

// ─── Block Card ───────────────────────────────────────────────────────────────
function BlockCard({
  block,
  value,
  onChange,
}: {
  block: PromptBlock;
  value: string;
  onChange: (v: string) => void;
}) {
  const [showInput, setShowInput] = useState(false);
  const [inputVal, setInputVal] = useState("");

  const handleOption = (opt: string) => {
    onChange(value === opt ? "" : opt);
    setShowInput(false);
  };

  const isCustom = value && !block.options.includes(value);

  return (
    <div className="bg-[#fdf7f2] border border-[#ebd8cc] rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2.5">
        <span className="text-base">{block.icon}</span>
        <span className="text-xs font-bold text-[#5a3228] uppercase tracking-wide">{block.label}</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {block.options.map((opt) => (
          <SelectorPill
            key={opt}
            label={opt}
            selected={value === opt}
            onClick={() => handleOption(opt)}
            size="sm"
          />
        ))}
        {block.freeText && (
          <button
            onClick={() => setShowInput(!showInput)}
            className="px-2.5 py-1 rounded-full text-xs font-medium border border-dashed border-[#b83227] text-[#b83227] hover:bg-[#b83227] hover:text-white transition-all duration-150 cursor-pointer"
          >
            ✏️ Своё…
          </button>
        )}
      </div>
      {isCustom && (
        <div className="mt-2 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#b83227] text-white rounded-full text-xs font-medium">
            {value}
            <button
              onClick={() => { onChange(""); setInputVal(""); }}
              className="ml-0.5 opacity-80 hover:opacity-100 cursor-pointer leading-none"
            >×</button>
          </span>
        </div>
      )}
      {block.freeText && showInput && (
        <div className="mt-2.5 flex gap-2">
          <input
            className="flex-1 border border-[#dbb8b0] rounded-lg px-3 py-1.5 text-xs text-[#3d1f18] bg-white focus:outline-none focus:ring-2 focus:ring-[#b83227]/50 focus:border-[#b83227]"
            placeholder={block.placeholder || "Введите значение…"}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && inputVal.trim()) {
                onChange(inputVal.trim());
                setShowInput(false);
              }
            }}
          />
          <button
            onClick={() => { if (inputVal.trim()) { onChange(inputVal.trim()); setShowInput(false); } }}
            className="px-3 py-1.5 bg-[#b83227] text-white rounded-lg text-xs font-semibold hover:bg-[#9a2920] transition-colors cursor-pointer"
          >ОК</button>
        </div>
      )}
    </div>
  );
}

// ─── Global Context Panel ─────────────────────────────────────────────────────
function GlobalContextPanel({
  ctx,
  onChange,
}: {
  ctx: GlobalContext;
  onChange: (c: GlobalContext) => void;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-md border border-[#e8d0c4] p-5 mb-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl bg-[#b83227] flex items-center justify-center text-white text-base font-bold flex-shrink-0">1</div>
        <div>
          <div className="font-extrabold text-[#3d1f18] text-base leading-tight">Настройте контекст урока</div>
          <div className="text-xs text-[#9a6a60] mt-0.5">Эти параметры автоматически вшиваются в каждый промпт — задайте один раз</div>
        </div>
        <div className="ml-auto hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fdf0eb] border border-[#e8c8bc] text-[#b83227] text-xs font-bold">
          🔒 Глобальные настройки
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Language */}
        <div>
          <div className="text-xs font-bold text-[#5a3228] uppercase tracking-wide mb-2">🌐 Целевой язык</div>
          <div className="flex flex-wrap gap-1.5">
            {LANGUAGES.map((l) => (
              <SelectorPill
                key={l}
                label={l}
                selected={ctx.language === l}
                onClick={() => onChange({ ...ctx, language: l })}
                size="sm"
              />
            ))}
          </div>
        </div>

        {/* Level */}
        <div>
          <div className="text-xs font-bold text-[#5a3228] uppercase tracking-wide mb-2">📊 Уровень по CEFR</div>
          <div className="flex flex-wrap gap-1.5">
            {LEVELS.map((l) => (
              <SelectorPill
                key={l}
                label={l}
                selected={ctx.level === l}
                onClick={() => onChange({ ...ctx, level: l })}
                size="sm"
              />
            ))}
          </div>
        </div>

        {/* Age group */}
        <div>
          <div className="text-xs font-bold text-[#5a3228] uppercase tracking-wide mb-2">👶 Возрастная группа</div>
          <div className="flex flex-wrap gap-1.5">
            {AGE_GROUPS.map((a) => (
              <SelectorPill
                key={a}
                label={a}
                selected={ctx.ageGroup === a}
                onClick={() => onChange({ ...ctx, ageGroup: a })}
                size="sm"
              />
            ))}
          </div>
        </div>

        {/* Class size */}
        <div>
          <div className="text-xs font-bold text-[#5a3228] uppercase tracking-wide mb-2">👥 Размер группы</div>
          <div className="flex flex-wrap gap-1.5">
            {CLASS_SIZES.map((s) => (
              <SelectorPill
                key={s}
                label={s}
                selected={ctx.classSize === s}
                onClick={() => onChange({ ...ctx, classSize: s })}
                size="sm"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Active summary */}
      {(ctx.language || ctx.level || ctx.ageGroup || ctx.classSize) && (
        <div className="mt-4 flex flex-wrap gap-2 items-center pt-3 border-t border-[#ebd8cc]">
          <span className="text-xs text-[#9a6a60] font-semibold">Активно:</span>
          {ctx.language && <span className="px-2.5 py-0.5 bg-[#b83227]/10 text-[#b83227] rounded-full text-xs font-medium">🌐 {langShort(ctx.language)}</span>}
          {ctx.level && <span className="px-2.5 py-0.5 bg-[#b83227]/10 text-[#b83227] rounded-full text-xs font-medium">📊 {ctx.level.split("—")[0].trim()}</span>}
          {ctx.ageGroup && <span className="px-2.5 py-0.5 bg-[#b83227]/10 text-[#b83227] rounded-full text-xs font-medium">👶 {ctx.ageGroup}</span>}
          {ctx.classSize && <span className="px-2.5 py-0.5 bg-[#b83227]/10 text-[#b83227] rounded-full text-xs font-medium">👥 {ctx.classSize}</span>}
          <button
            onClick={() => onChange({ language: "", level: "", ageGroup: "", classSize: "" })}
            className="ml-auto text-xs text-[#9a6a60] hover:text-[#b83227] cursor-pointer transition-colors"
          >
            Сбросить всё ×
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Skill Badge ──────────────────────────────────────────────────────────────
const skillColors: Record<string, string> = {
  Vocabulary: "bg-amber-50 text-amber-700 border-amber-200",
  Grammar: "bg-blue-50 text-blue-700 border-blue-200",
  Speaking: "bg-green-50 text-green-700 border-green-200",
  Writing: "bg-purple-50 text-purple-700 border-purple-200",
  Reading: "bg-rose-50 text-rose-700 border-rose-200",
  Listening: "bg-teal-50 text-teal-700 border-teal-200",
  Culture: "bg-orange-50 text-orange-700 border-orange-200",
  CLIL: "bg-indigo-50 text-indigo-700 border-indigo-200",
  "All skills": "bg-gray-50 text-gray-700 border-gray-200",
};

function SkillBadge({ skill }: { skill: string }) {
  const cls = skillColors[skill] || "bg-gray-50 text-gray-600 border-gray-200";
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${cls}`}>{skill}</span>
  );
}

// ─── Category Card ────────────────────────────────────────────────────────────
function CategoryCard({
  cat,
  index,
  isOpen,
  onToggle,
  ctx,
}: {
  cat: Category;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
  ctx: GlobalContext;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [prompt, setPrompt] = useState("");

  const handleChange = useCallback((blockId: string, val: string) => {
    setValues((prev) => ({ ...prev, [blockId]: val }));
  }, []);

  const generate = () => {
    const p = cat.template(values, ctx);
    setPrompt(p);
  };

  const copy = () => {
    copyToClipboard(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const reset = () => {
    setValues({});
    setPrompt("");
  };

  return (
    <div className={`bg-white rounded-2xl shadow-sm border transition-all duration-200 overflow-hidden ${isOpen ? "border-[#b83227]/30 shadow-md" : "border-[#e8d0c4]"}`}>
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 sm:p-5 text-left hover:bg-[#fdf7f2] transition-colors cursor-pointer group"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-[#c0392b] to-[#922b21] text-white flex items-center justify-center font-extrabold text-xs shadow-sm">
            {String(index + 1).padStart(2, "0")}
          </div>
          <span className="text-xl flex-shrink-0">{cat.emoji}</span>
          <div className="min-w-0">
            <div className="font-bold text-[#3d1f18] text-sm sm:text-base leading-tight truncate">{cat.title}</div>
            <div className="flex flex-wrap gap-1 mt-1">
              {cat.skillFocus.map((s) => <SkillBadge key={s} skill={s} />)}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 ml-3">
          <span className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#fdf0eb] border border-[#e8c8bc] text-[#b83227] text-xs font-semibold">
            {cat.badge}
          </span>
          <svg
            className={`w-4 h-4 text-[#b83227] transition-transform duration-200 flex-shrink-0 ${isOpen ? "rotate-180" : ""}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {/* Body */}
      {isOpen && (
        <div className="border-t border-[#ebd8cc] px-4 sm:px-5 pb-5 pt-4">
          <p className="text-xs text-[#7a4a40] mb-4 leading-relaxed">{cat.description}</p>

          {/* Parameter blocks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            {cat.blocks.map((block) => (
              <BlockCard
                key={block.id}
                block={block}
                value={values[block.id] || ""}
                onChange={(v) => handleChange(block.id, v)}
              />
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2.5 items-center">
            <button
              onClick={generate}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#c0392b] to-[#922b21] text-white rounded-xl font-bold text-sm hover:from-[#a93226] hover:to-[#7b241c] transition-all shadow-sm cursor-pointer"
            >
              ⚡ Сгенерировать промпт
            </button>
            <button
              onClick={reset}
              className="px-4 py-2.5 border border-[#dbb8b0] text-[#7a4a40] rounded-xl text-sm font-semibold hover:bg-[#fdf7f2] transition-colors cursor-pointer"
            >
              Сбросить
            </button>
            {!ctx.language && !ctx.level && (
              <span className="text-xs text-amber-600 flex items-center gap-1">
                <span>⚠️</span> Задайте контекст выше для максимально точного промпта
              </span>
            )}
          </div>

          {/* Result */}
          {prompt && (
            <div className="mt-4 rounded-xl overflow-hidden border border-[#ebd8cc]">
              <div className="flex items-center justify-between px-4 py-2.5 bg-[#fdf0eb] border-b border-[#ebd8cc]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#5a3228] uppercase tracking-wide">Готовый промпт</span>
                  {ctx.language && <span className="text-[10px] px-2 py-0.5 bg-[#b83227]/15 text-[#b83227] rounded-full font-semibold">{langShort(ctx.language)}</span>}
                  {ctx.level && <span className="text-[10px] px-2 py-0.5 bg-[#b83227]/15 text-[#b83227] rounded-full font-semibold">{ctx.level.split("—")[0].trim()}</span>}
                </div>
                <button
                  onClick={copy}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    copied
                      ? "bg-green-500 text-white"
                      : "bg-white border border-[#dbb8b0] text-[#b83227] hover:bg-[#b83227] hover:text-white hover:border-[#b83227]"
                  }`}
                >
                  {copied ? "✓ Скопировано!" : "📋 Копировать"}
                </button>
              </div>
              <div className="p-4 bg-[#fffaf7] font-mono text-xs text-[#2d1208] leading-relaxed whitespace-pre-wrap max-h-80 overflow-y-auto">
                {prompt}
              </div>
              <div className="px-4 py-2.5 bg-[#fdf0eb] border-t border-[#ebd8cc]">
                <p className="text-[10px] text-[#9a6a60] leading-relaxed">
                  💡 Вставьте промпт в <strong>Midjourney</strong>, <strong>DALL-E 3</strong>, <strong>Stable Diffusion</strong>, <strong>Adobe Firefly</strong>, <strong>Leonardo.ai</strong> или <strong>Ideogram</strong>. Для текстовых блоков подходит <strong>ChatGPT / Claude</strong>.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
const SKILL_FILTERS = ["Все", "Vocabulary", "Grammar", "Speaking", "Writing", "Reading", "Listening", "Culture", "CLIL"];

export default function App() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [skillFilter, setSkillFilter] = useState("Все");
  const [ctx, setCtx] = useState<GlobalContext>({
    language: "",
    level: "",
    ageGroup: "",
    classSize: "",
  });

  const filtered = categories.filter((c) => {
    const matchSearch =
      search === "" ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase()) ||
      c.badge.toLowerCase().includes(search.toLowerCase()) ||
      c.skillFocus.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchSkill =
      skillFilter === "Все" || c.skillFocus.includes(skillFilter);
    return matchSearch && matchSkill;
  });

  const ctxFilled = [ctx.language, ctx.level, ctx.ageGroup, ctx.classSize].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#f8ede5]">
      {/* ── Hero ── */}
      <div className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #c0392b 0%, #8b1a10 50%, #6d1209 100%)" }}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 80%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white/5 translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-white/5 -translate-x-1/2 translate-y-1/2" />

        <div className="relative max-w-5xl mx-auto px-4 py-10 sm:py-14 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-white/90 text-xs font-semibold mb-5 backdrop-blur-sm">
            🎓 Professional Prompt Constructor for Language Teachers
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white leading-tight mb-3 tracking-tight">
            AI-Конструктор промптов<br className="hidden sm:block" />
            <span className="text-[#f5c6c0]"> для учителя иностранного языка</span>
          </h1>
          <p className="text-white/75 text-sm sm:text-base max-w-2xl mx-auto mb-8 leading-relaxed">
            26 профессиональных инструментов. Выберите язык, уровень и активность — получите промпт уровня методиста и инженера по промптингу. Совместим с Midjourney, DALL-E, Stable Diffusion и ChatGPT.
          </p>

          <div className="flex flex-wrap justify-center gap-4 sm:gap-8 text-white/90">
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-white">26</div>
              <div className="text-xs text-white/70 mt-0.5">инструментов</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-white">14</div>
              <div className="text-xs text-white/70 mt-0.5">языков</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-white">7</div>
              <div className="text-xs text-white/70 mt-0.5">уровней CEFR</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-white">∞</div>
              <div className="text-xs text-white/70 mt-0.5">комбинаций</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Search + filter bar ── */}
      <div className="max-w-5xl mx-auto px-4 -mt-5 mb-5 relative z-10">
        <div className="bg-white rounded-2xl shadow-lg border border-[#e8d0c4] p-3 flex flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-2 flex-1 px-2">
            <svg className="w-4 h-4 text-[#b83227] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="8"/><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35"/>
            </svg>
            <input
              className="flex-1 text-sm text-[#3d1f18] bg-transparent focus:outline-none placeholder-[#c0a090]"
              placeholder="Поиск: раскраска, speaking, B2, grammar…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && <button onClick={() => setSearch("")} className="text-[#b09088] hover:text-[#b83227] cursor-pointer text-lg leading-none">×</button>}
          </div>
          <div className="flex flex-wrap gap-1.5 sm:border-l sm:border-[#ebd8cc] sm:pl-3">
            {SKILL_FILTERS.map((f) => (
              <SelectorPill key={f} label={f} selected={skillFilter === f} onClick={() => setSkillFilter(f)} size="sm" />
            ))}
          </div>
        </div>
      </div>

      {/* ── Main ── */}
      <div className="max-w-5xl mx-auto px-4 pb-16">
        {/* Global context — step 1 */}
        <div className="flex items-center gap-3 mb-3">
          <div className="h-px flex-1 bg-[#e8d0c4]" />
          <span className="text-xs font-bold text-[#9a6a60] uppercase tracking-widest">Шаг 1 — Контекст урока</span>
          <div className="h-px flex-1 bg-[#e8d0c4]" />
        </div>
        <GlobalContextPanel ctx={ctx} onChange={setCtx} />

        {/* Activity picker — step 2 */}
        <div className="flex items-center gap-3 mb-3">
          <div className="h-px flex-1 bg-[#e8d0c4]" />
          <span className="text-xs font-bold text-[#9a6a60] uppercase tracking-widest">
            Шаг 2 — Выберите активность
            {ctxFilled > 0 && <span className="ml-2 text-[#b83227]">({ctxFilled}/4 контекстов активны)</span>}
          </span>
          <div className="h-px flex-1 bg-[#e8d0c4]" />
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 text-[#9a6a60]">
            <div className="text-5xl mb-4">🔍</div>
            <div className="text-lg font-bold text-[#5a3228]">Ничего не найдено</div>
            <div className="text-sm mt-1">Попробуйте другой запрос или сбросьте фильтр</div>
            <button onClick={() => { setSearch(""); setSkillFilter("Все"); }} className="mt-4 px-4 py-2 bg-[#b83227] text-white rounded-xl text-sm font-semibold cursor-pointer hover:bg-[#9a2920] transition-colors">
              Сбросить фильтры
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((cat) => (
              <CategoryCard
                key={cat.id}
                cat={cat}
                index={categories.indexOf(cat)}
                isOpen={openId === cat.id}
                onToggle={() => setOpenId(openId === cat.id ? null : cat.id)}
                ctx={ctx}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Footer ── */}
      <div className="border-t border-[#e8d0c4] bg-white">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center text-xs text-[#9a6a60]">
            <div>
              <div className="font-bold text-[#5a3228] mb-1">🎯 Как пользоваться</div>
              <div>1. Задайте контекст урока → 2. Выберите активность → 3. Настройте параметры → 4. Скопируйте промпт</div>
            </div>
            <div>
              <div className="font-bold text-[#5a3228] mb-1">🤖 Совместимые сервисы</div>
              <div>Midjourney · DALL-E 3 · Stable Diffusion · Adobe Firefly · Leonardo.ai · Ideogram · ChatGPT · Claude</div>
            </div>
            <div>
              <div className="font-bold text-[#5a3228] mb-1">📚 Методическая база</div>
              <div>CEFR · CLT · TBLT · CLIL · Bloom's Taxonomy · Scaffolding theory</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
