package dev.haatly.seed;

import java.util.List;

/** Demo catalog definition used by {@link DemoDataSeeder}. */
final class CatalogSeedData {
    private CatalogSeedData() {
    }

    record CategorySeed(String name, String icon, String accent, String accent2, String description) {
    }

    record VariantSeed(String name, String color, String size, double priceDelta, int stock) {
    }

    record ProductSeed(String name, String category, String brand, double price, Double compareAt, String emoji,
                       String shortDescription, String tags, boolean featured, List<VariantSeed> variants) {
    }

    static final List<CategorySeed> CATEGORIES = List.of(
            new CategorySeed("Electronics", "🎧", "#6366f1", "#a5b4fc", "Headphones, displays, wearables and everyday tech."),
            new CategorySeed("Home Office", "🖥️", "#0ea5e9", "#7dd3fc", "Desks, chairs and accessories for focused work."),
            new CategorySeed("Fashion", "👟", "#f43f5e", "#fda4af", "Everyday wear made to last."),
            new CategorySeed("Coffee & Kitchen", "☕", "#d97706", "#fcd34d", "Brew better coffee and cook with joy."),
            new CategorySeed("Beauty", "🧴", "#db2777", "#f9a8d4", "Clean skincare essentials."),
            new CategorySeed("Sports & Outdoors", "🏕️", "#059669", "#6ee7b7", "Gear for trails, gyms and weekends away."),
            new CategorySeed("Books & Stationery", "📚", "#7c3aed", "#c4b5fd", "Notebooks, pens and books worth keeping."),
            new CategorySeed("Gaming", "🎮", "#dc2626", "#fca5a5", "Controllers, headsets and peripherals for play."));

    static final List<String[]> BRANDS = List.of(
            new String[]{"Aurum Audio", "Warm, detailed sound engineered in small batches."},
            new String[]{"Lumen Labs", "Displays and cameras that make you look good."},
            new String[]{"Pulse Gear", "Performance gear for gamers and athletes."},
            new String[]{"Kestrel", "Precise input devices and wearables."},
            new String[]{"Nordlys", "Scandinavian-inspired workspace furniture."},
            new String[]{"Terra Trail", "Outdoor gear tested on real trails."},
            new String[]{"Loom & Co", "Organic basics and timeless wardrobe staples."},
            new String[]{"Brewcraft", "Specialty coffee tools for the home barista."},
            new String[]{"Mossy Home", "Calm, natural homeware."},
            new String[]{"Velora Skin", "Gentle, dermatologist-tested skincare."},
            new String[]{"Inkwell", "Paper, pens and books for thinkers."});

    private static List<VariantSeed> one(int stock) {
        return List.of(new VariantSeed("Standard", null, null, 0, stock));
    }

    private static List<VariantSeed> colors(int stock, String... colors) {
        return java.util.Arrays.stream(colors).map(c -> new VariantSeed(c, c, null, 0, stock)).toList();
    }

    private static List<VariantSeed> sizes(int stock, String... sizes) {
        return java.util.Arrays.stream(sizes).map(s -> new VariantSeed("Size " + s, null, s, 0, stock)).toList();
    }

    static final List<ProductSeed> PRODUCTS = List.of(
            // Electronics
            new ProductSeed("Aurum Wave ANC Headphones", "Electronics", "Aurum Audio", 179, 229.0, "🎧",
                    "Adaptive noise cancelling, 40-hour battery and plush memory-foam cushions.",
                    "headphones, noise cancelling, bluetooth, travel, wireless", true, colors(24, "Midnight Black", "Sand")),
            new ProductSeed("Aurum Buds Pro", "Electronics", "Aurum Audio", 99, null, "🎵",
                    "Pocketable true-wireless earbuds with ANC and a wireless charging case.",
                    "earbuds, wireless, noise cancelling, workout", false, colors(40, "Pearl White", "Graphite")),
            new ProductSeed("Lumen 27\" 4K USB-C Monitor", "Electronics", "Lumen Labs", 329, 379.0, "🖥️",
                    "Color-accurate 4K IPS panel with 90W USB-C charging and a height-adjustable stand.",
                    "monitor, 4k, usb-c, display, home office", true, one(14)),
            new ProductSeed("Lumen 24\" FHD Monitor", "Electronics", "Lumen Labs", 149, null, "💻",
                    "Slim-bezel 1080p monitor with eye-care flicker-free backlight.",
                    "monitor, display, budget, home office", false, one(30)),
            new ProductSeed("Pulse 20K Power Bank", "Electronics", "Pulse Gear", 49, null, "🔋",
                    "20,000 mAh, 65W USB-C PD — charges a laptop on the go.",
                    "power bank, usb-c, travel, charging", false, one(60)),
            new ProductSeed("Kestrel Smartwatch S2", "Electronics", "Kestrel", 199, null, "⌚",
                    "AMOLED fitness watch with GPS, heart-rate and 10-day battery.",
                    "smartwatch, fitness tracker, gps, wearable", true,
                    List.of(new VariantSeed("41 mm", null, "41mm", 0, 18), new VariantSeed("45 mm", null, "45mm", 20, 12))),
            new ProductSeed("Aurum Mini Bluetooth Speaker", "Electronics", "Aurum Audio", 59, 79.0, "🔊",
                    "Rugged, waterproof speaker with surprisingly big sound.",
                    "speaker, bluetooth, waterproof, outdoor", false, colors(35, "Coral", "Slate")),
            new ProductSeed("Lumen 1080p Webcam", "Electronics", "Lumen Labs", 69, null, "📷",
                    "Auto-framing webcam with dual mics for crisp video calls.",
                    "webcam, video calls, home office, streaming", false, one(3)),
            // Home office
            new ProductSeed("Nordlys Standing Desk", "Home Office", "Nordlys", 349, 399.0, "🪵",
                    "Dual-motor sit-stand desk with memory presets and a solid oak-veneer top.",
                    "standing desk, desk, ergonomic, home office", true,
                    List.of(new VariantSeed("120 cm · Oak", "Oak", "120cm", 0, 9), new VariantSeed("140 cm · White", "White", "140cm", 40, 6))),
            new ProductSeed("Nordlys Ergonomic Chair", "Home Office", "Nordlys", 249, null, "🪑",
                    "Breathable mesh chair with adaptive lumbar support and 4D armrests.",
                    "ergonomic chair, office chair, home office", true, colors(11, "Graphite", "Mist")),
            new ProductSeed("Nordlys Arc LED Desk Lamp", "Home Office", "Nordlys", 45, null, "💡",
                    "Dimmable desk lamp with warm-to-cool color and a USB-C charging base.",
                    "desk lamp, lamp, lighting, study", false, one(50)),
            new ProductSeed("Kestrel Low-Profile Mechanical Keyboard", "Home Office", "Kestrel", 89, null, "⌨️",
                    "Wireless low-profile mechanical keyboard for Mac and Windows.",
                    "keyboard, mechanical, wireless, home office", false,
                    List.of(new VariantSeed("Tactile Brown", null, null, 0, 20), new VariantSeed("Linear Red", null, null, 0, 15))),
            new ProductSeed("Kestrel Silent Wireless Mouse", "Home Office", "Kestrel", 29, null, "🖱️",
                    "Whisper-quiet clicks, ergonomic shape and a 12-month battery.",
                    "mouse, wireless, silent, home office", false, colors(70, "Black", "Sage")),
            new ProductSeed("Nordlys Aluminium Laptop Stand", "Home Office", "Nordlys", 39, null, "📐",
                    "Raises your screen to eye level and folds flat for travel.",
                    "laptop stand, aluminium, ergonomic", false, one(45)),
            new ProductSeed("Nordlys Felt Desk Mat", "Home Office", "Nordlys", 25, null, "🟫",
                    "Merino felt desk mat that keeps your setup calm and quiet.",
                    "desk mat, felt, desk accessories", false, colors(40, "Charcoal", "Oat")),
            // Fashion
            new ProductSeed("Terra Trail Running Shoes", "Fashion", "Terra Trail", 119, 139.0, "👟",
                    "Responsive foam and a grippy outsole for road-to-trail runs.",
                    "running shoes, sneakers, running, fitness", true, sizes(10, "8", "9", "10", "11")),
            new ProductSeed("Loom & Co Everyday Hoodie", "Fashion", "Loom & Co", 59, null, "🧥",
                    "Heavyweight organic-cotton hoodie with a relaxed fit.",
                    "hoodie, organic cotton, loungewear", false, sizes(20, "S", "M", "L", "XL")),
            new ProductSeed("Loom & Co Organic Cotton Tee", "Fashion", "Loom & Co", 22, null, "👕",
                    "Soft, breathable everyday tee in GOTS-certified cotton.",
                    "t-shirt, tee, organic cotton, basics", false, sizes(40, "S", "M", "L", "XL")),
            new ProductSeed("Loom & Co Canvas Sneakers", "Fashion", "Loom & Co", 69, null, "🥿",
                    "Minimal low-top sneakers with a cushioned cork footbed.",
                    "sneakers, canvas, casual shoes", false, sizes(12, "8", "9", "10", "11")),
            new ProductSeed("Terra Trail Packable Rain Jacket", "Fashion", "Terra Trail", 129, null, "🧥",
                    "Waterproof, breathable shell that packs into its own pocket.",
                    "rain jacket, jacket, waterproof, hiking, travel", false, sizes(8, "S", "M", "L")),
            new ProductSeed("Loom & Co Leather Belt", "Fashion", "Loom & Co", 35, null, "🪢",
                    "Full-grain leather belt with a brushed brass buckle.",
                    "belt, leather, accessories, gift", false, sizes(25, "32", "34", "36")),
            // Coffee & kitchen
            new ProductSeed("Brewcraft Burr Coffee Grinder", "Coffee & Kitchen", "Brewcraft", 89, null, "⚙️",
                    "40 mm conical burrs with 30 grind settings from espresso to cold brew.",
                    "coffee grinder, burr grinder, coffee, barista", true, one(22)),
            new ProductSeed("Brewcraft Gooseneck Kettle", "Coffee & Kitchen", "Brewcraft", 69, 85.0, "🫖",
                    "Precision pour with temperature hold — made for pour-over.",
                    "kettle, gooseneck, pour-over, coffee, tea", false, colors(18, "Matte Black", "Steel")),
            new ProductSeed("Brewcraft Pour-Over Set", "Coffee & Kitchen", "Brewcraft", 39, null, "☕",
                    "Glass carafe, ceramic dripper and 100 filters to start brewing.",
                    "pour-over, coffee, dripper, gift", false, one(35)),
            new ProductSeed("Mossy Home Stoneware Mug Set", "Coffee & Kitchen", "Mossy Home", 34, null, "🍵",
                    "Four hand-glazed 350 ml mugs in earthy tones.",
                    "mug, mugs, stoneware, coffee, gift", false, one(40)),
            new ProductSeed("Brewcraft Espresso Machine Lite", "Coffee & Kitchen", "Brewcraft", 249, null, "🤎",
                    "Compact 15-bar espresso machine with a steam wand.",
                    "espresso machine, espresso, coffee, barista", false, one(0)),
            new ProductSeed("Mossy Home Linen Throw", "Coffee & Kitchen", "Mossy Home", 49, null, "🧺",
                    "Stonewashed linen throw — light in summer, cosy in winter.",
                    "throw, blanket, linen, home decor", false, colors(15, "Clay", "Fog")),
            // Beauty
            new ProductSeed("Velora Vitamin C Glow Serum", "Beauty", "Velora Skin", 28, null, "🍊",
                    "15% vitamin C serum that brightens and evens skin tone.",
                    "serum, vitamin c, skincare, glow", true, one(55)),
            new ProductSeed("Velora Hydra Moisturizer", "Beauty", "Velora Skin", 32, null, "💧",
                    "Lightweight gel-cream with hyaluronic acid and ceramides.",
                    "moisturizer, hydrating, skincare", false, one(48)),
            new ProductSeed("Velora Gentle Foam Cleanser", "Beauty", "Velora Skin", 18, null, "🫧",
                    "pH-balanced cleanser that never leaves skin tight.",
                    "cleanser, face wash, skincare", false, one(60)),
            new ProductSeed("Velora Mineral Sunscreen SPF 50", "Beauty", "Velora Skin", 24, null, "☀️",
                    "Invisible mineral sunscreen — no white cast.",
                    "sunscreen, spf, skincare, travel", false, one(4)),
            // Sports & outdoors
            new ProductSeed("Terra Trail 28L Daypack", "Sports & Outdoors", "Terra Trail", 79, null, "🎒",
                    "Weather-resistant daypack with a padded laptop sleeve.",
                    "backpack, daypack, hiking, travel, laptop bag", true, colors(26, "Forest", "Charcoal")),
            new ProductSeed("Terra Trail Insulated Bottle 750 ml", "Sports & Outdoors", "Terra Trail", 29, null, "🧴",
                    "Keeps drinks cold for 24 h or hot for 12 h.",
                    "water bottle, insulated bottle, hiking, gym, travel", false, colors(80, "Glacier", "Moss")),
            new ProductSeed("Pulse Grip Yoga Mat", "Sports & Outdoors", "Pulse Gear", 45, null, "🧘",
                    "6 mm non-slip natural rubber mat with alignment lines.",
                    "yoga mat, yoga, fitness, home gym", false, colors(30, "Sage", "Plum")),
            new ProductSeed("Pulse Adjustable Dumbbells", "Sports & Outdoors", "Pulse Gear", 189, 229.0, "🏋️",
                    "Quick-dial 2–24 kg dumbbells that replace 15 sets.",
                    "dumbbells, weights, home gym, fitness", true, one(7)),
            new ProductSeed("Terra Trail 2-Person Tent", "Sports & Outdoors", "Terra Trail", 199, null, "⛺",
                    "Freestanding, 2.1 kg backpacking tent that pitches in 3 minutes.",
                    "tent, camping, hiking, outdoor", false, one(9)),
            new ProductSeed("Pulse Resistance Bands Set", "Sports & Outdoors", "Pulse Gear", 25, null, "🟣",
                    "Five fabric bands from light to x-heavy with a carry pouch.",
                    "resistance bands, fitness, home gym, workout", false, one(65)),
            // Books & stationery
            new ProductSeed("Inkwell Dot Grid Notebook", "Books & Stationery", "Inkwell", 16, null, "📓",
                    "A5, 160 pages of 100 gsm fountain-pen-friendly paper.",
                    "notebook, journal, dot grid, stationery", false, colors(90, "Navy", "Terracotta")),
            new ProductSeed("Inkwell Fountain Pen", "Books & Stationery", "Inkwell", 42, null, "🖋️",
                    "Brass fountain pen with a smooth medium steel nib.",
                    "fountain pen, pen, writing, gift", false, one(0)),
            new ProductSeed("Designing Calm Systems (Hardcover)", "Books & Stationery", "Inkwell", 29, null, "📘",
                    "A practical guide to building software teams and systems that stay calm under load.",
                    "book, software, engineering, system design", true, one(33)),
            new ProductSeed("Inkwell 2027 Weekly Planner", "Books & Stationery", "Inkwell", 24, null, "🗓️",
                    "Undated-friendly weekly planner with goal and habit pages.",
                    "planner, organizer, stationery, productivity", false, one(44)),
            // Gaming
            new ProductSeed("Pulse Wireless Controller", "Gaming", "Pulse Gear", 59, null, "🎮",
                    "Hall-effect sticks, remappable back buttons and 30 h battery.",
                    "controller, gamepad, wireless, gaming", true, colors(28, "Carbon", "Arctic")),
            new ProductSeed("Pulse Gaming Headset 7.1", "Gaming", "Pulse Gear", 89, 109.0, "🎧",
                    "Virtual 7.1 surround, detachable boom mic and memory-foam pads.",
                    "gaming headset, headset, surround, gaming", false, one(19)),
            new ProductSeed("Pulse RGB Gaming Mouse", "Gaming", "Pulse Gear", 49, null, "🖱️",
                    "26K DPI optical sensor in a 59 g honeycomb shell.",
                    "gaming mouse, mouse, rgb, gaming", false, one(37)),
            new ProductSeed("Pulse 65% Gaming Keyboard", "Gaming", "Pulse Gear", 99, null, "⌨️",
                    "Hot-swappable 65% board with PBT keycaps and per-key RGB.",
                    "gaming keyboard, keyboard, mechanical, rgb, gaming", false, one(16)));
}
