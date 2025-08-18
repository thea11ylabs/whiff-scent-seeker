# The Complete and Exhaustive Relational Accord-to-Note Mapping Dictionary
# This data structure models the relationships between core accords and their common modifications,
# incorporating every accord from the user-provided table.

exhaustive_relational_mapping = {
    "amber": {
        "description": "A warm, rich, and sensual accord based on a blend of resins, vanilla, and spices. Often called 'Oriental'.",
        "definitional_notes": [
            "labdanum",
            "benzoin",
            "vanilla",
            "peru balsam",
            "tolu balsam",
            "styrax",
        ],
        "common_partners": [
            "patchouli",
            "sandalwood",
            "rose",
            "spices (clove, cinnamon)",
            "tonka bean",
            "incense",
        ],
        "common_modifiers": {
            "balsamic": {
                "description": "Emphasizes the deep, sweet, resinous core of the amber accord.",
                "contributing_notes": [
                    "benzoin",
                    "tolu balsam",
                    "peru balsam",
                    "styrax",
                    "frankincense",
                ],
            },
            "floral": {
                "description": "A 'Floriental'. The amber base is lifted by a rich bouquet of flowers.",
                "contributing_notes": [
                    "ylang-ylang",
                    "jasmine",
                    "tuberose",
                    "carnation",
                    "rose",
                ],
            },
            "spicy": {
                "description": "Heightens the spicy facets, making it hotter and more vibrant.",
                "contributing_notes": [
                    "cinnamon",
                    "clove",
                    "nutmeg",
                    "cardamom",
                    "pepper",
                ],
            },
            "gourmand": {
                "description": "Pushes the vanilla and sweet facets into edible, dessert-like territory.",
                "contributing_notes": [
                    "caramel",
                    "cacao",
                    "ethyl maltol",
                    "coffee",
                    "rum",
                ],
            },
            "woody": {
                "description": "Grounds the amber accord with a robust, dry, and often smoky woody base.",
                "contributing_notes": [
                    "sandalwood",
                    "cedarwood",
                    "agarwood (oud)",
                    "guaiac wood",
                ],
            },
            "musky": {
                "description": "Adds a soft, skin-like sensuality that enhances the inherent warmth.",
                "contributing_notes": ["musk", "ambrette", "cashmeran"],
            },
        },
    },
    "aquatic": {
        "description": "An accord evoking sea spray, ocean breezes, or fresh rain. Built around synthetic molecules.",
        "definitional_notes": [
            "calone",
            "cascalone",
            "sea salt",
            "ozonic notes",
            "seaweed",
        ],
        "common_partners": ["ambergris", "ambroxan", "musk", "algae"],
        "common_modifiers": {
            "fruity": {
                "description": "Adds a watery, fresh fruit character.",
                "contributing_notes": ["melon", "watermelon", "cucumber", "yuzu"],
            },
            "aromatic": {
                "description": "Creates a 'marine Fougère' feel by blending sea notes with classic herbs.",
                "contributing_notes": ["lavender", "rosemary", "mint", "sage"],
            },
            "woody": {
                "description": "Evokes a 'driftwood' feel, giving the aquatic accord a solid, lasting base.",
                "contributing_notes": ["vetiver", "cedarwood", "sandalwood", "cypress"],
            },
            "citrus": {
                "description": "A sparkling, fresh-out-of-the-shower feel.",
                "contributing_notes": ["grapefruit", "bergamot", "lime"],
            },
            "metallic": {
                "description": "Adds a sharp, cold, and sometimes blood-like tang to the wateriness.",
                "contributing_notes": ["aldehydes", "violet leaf"],
            },
        },
    },
    "aromatic": {
        "description": "A fresh, herbal, and often camphoraceous accord based on culinary herbs. Synonymous with 'Herbal'.",
        "definitional_notes": [
            "lavender",
            "rosemary",
            "sage",
            "thyme",
            "mint",
            "artemisia",
            "basil",
        ],
        "common_partners": [
            "geranium",
            "juniper berry",
            "verbena",
            "oakmoss",
            "vetiver",
        ],
        "common_modifiers": {
            "fresh": {
                "description": "The typical 'sporty' fragrance feel, making it brighter and cleaner.",
                "contributing_notes": ["bergamot", "mint", "aquatic notes", "ambroxan"],
            },
            "spicy": {
                "description": "Adds warmth and a vibrant kick to the herbal structure.",
                "contributing_notes": ["cardamom", "coriander", "pepper"],
            },
            "woody": {
                "description": "Gives the herbs an earthy, robust base, forming a classic Fougère structure.",
                "contributing_notes": ["oakmoss", "vetiver", "pine", "cedarwood"],
            },
        },
    },
    "chypre": {
        "description": "A classic, sophisticated accord built on a specific structure of citrus top, floral heart, and mossy/woody base.",
        "definitional_notes": ["bergamot", "oakmoss", "labdanum", "patchouli"],
        "common_partners": ["rose", "jasmine", "vetiver", "musk"],
        "common_modifiers": {
            "fruity": {
                "description": "A modern interpretation, often called a 'Fruitchouli'.",
                "contributing_notes": ["peach", "plum", "blackcurrant", "raspberry"],
            },
            "floral": {
                "description": "The most classic Chypre, with a dominant, rich floral heart.",
                "contributing_notes": ["rose", "jasmine", "narcissus", "iris"],
            },
            "leather": {
                "description": "A darker, more austere interpretation.",
                "contributing_notes": ["isobutyl quinoline", "birch tar", "suederal"],
            },
            "green": {
                "description": "A sharp, bitter, and bracing version.",
                "contributing_notes": ["galbanum", "artemisia", "hyacinth"],
            },
            "animalic": {
                "description": "The vintage style, using animal-derived (now synthetic) notes for depth and darkness.",
                "contributing_notes": ["castoreum", "civet", "musk", "hyraceum"],
            },
        },
    },
    "citrus": {
        "description": "A bright, sparkling, and refreshing accord built around the essential oils of citrus fruits.",
        "definitional_notes": [
            "bergamot",
            "lemon",
            "orange",
            "grapefruit",
            "lime",
            "mandarin orange",
            "yuzu",
            "petitgrain",
        ],
        "common_partners": [
            "neroli",
            "verbena",
            "lemongrass",
            "elemi",
            "ginger",
            "basil",
        ],
        "common_modifiers": {
            "aromatic": {
                "description": "The classic 'Eau de Cologne' style, blending citrus with clean, herbal notes.",
                "contributing_notes": ["lavender", "rosemary", "thyme", "sage"],
            },
            "woody": {
                "description": "Gives the fleeting citrus notes a solid, lasting base.",
                "contributing_notes": [
                    "vetiver",
                    "cedarwood",
                    "ambroxan",
                    "iso e super",
                ],
            },
            "floral": {
                "description": "Softens the sharpness of the citrus with a heart of light, often white, florals.",
                "contributing_notes": [
                    "neroli",
                    "orange blossom",
                    "jasmine",
                    "freesia",
                ],
            },
            "spicy": {
                "description": "Adds a zesty, sharp kick behind the initial citrus burst.",
                "contributing_notes": ["ginger", "cardamom", "pink pepper"],
            },
        },
    },
    "floral": {
        "description": "The broadest fragrance family, centered on the scents of flowers.",
        "definitional_notes": [
            "rose",
            "jasmine",
            "tuberose",
            "ylang-ylang",
            "lily-of-the-valley",
            "iris",
            "gardenia",
            "carnation",
            "violet",
            "neroli",
            "orange blossom",
            "osmanthus",
            "peony",
        ],
        "common_partners": ["musk", "aldehydes", "sandalwood", "hedione", "peach"],
        "common_modifiers": {
            "powdery": {
                "description": "Creates a soft, cosmetic, and often nostalgic feel.",
                "contributing_notes": ["iris", "orris", "violet", "musk", "heliotrope"],
            },
            "fruity": {
                "description": "The ubiquitous 'Fruity-Floral', adding a juicy, sweet top note.",
                "contributing_notes": [
                    "peach",
                    "raspberry",
                    "blackcurrant",
                    "pear",
                    "litchi",
                ],
            },
            "aldehydic": {
                "description": "A classic style (e.g., Chanel No. 5), using aldehydes for a sparkling, abstract lift.",
                "contributing_notes": ["aldehydes", "bergamot", "neroli"],
            },
            "animalic": {
                "description": "Leverages the naturally indolic or 'skanky' aspect of certain white flowers.",
                "contributing_notes": ["indole", "jasmine", "tuberose", "civet"],
            },
            "tea": {
                "description": "Adds a serene, transparent, and slightly tannic quality to the floral bouquet.",
                "contributing_notes": ["green tea", "white tea", "jasmine tea"],
            },
            "oud": {
                "description": "A popular modern pairing, contrasting rich florals with dark, resinous oud.",
                "contributing_notes": ["agarwood (oud)", "rose", "saffron", "peony"],
            },
        },
    },
    "fougère": {
        "description": "A foundational masculine accord ('barbershop scent') based on the interplay of fresh, aromatic, and sweet notes.",
        "definitional_notes": ["lavender", "oakmoss", "coumarin", "tonka bean"],
        "common_partners": ["geranium", "vetiver", "bergamot", "sage", "patchouli"],
        "common_modifiers": {
            "aromatic": {
                "description": "The classic, original Fougère structure, emphasizing the fresh, clean, herbal top.",
                "contributing_notes": ["lavender", "rosemary", "sage", "geranium"],
            },
            "fresh": {
                "description": "A modern 'Aquatic Fougère', swapping darker base notes for bright, clean, marine elements.",
                "contributing_notes": ["aquatic notes", "mint", "ambroxan"],
            },
            "ambery": {
                "description": "An 'Oriental Fougère' with a warmer, sweeter, and spicier base.",
                "contributing_notes": [
                    "vanilla",
                    "amber",
                    "spices (cardamom, cinnamon)",
                ],
            },
        },
    },
    "fruity": {
        "description": "An accord focused on the scents of ripe, edible fruits, excluding citrus.",
        "definitional_notes": [
            "peach",
            "plum",
            "apricot",
            "raspberry",
            "strawberry",
            "blackcurrant",
            "fig",
            "apple",
            "pear",
            "pineapple",
            "litchi",
            "cherry",
        ],
        "common_partners": ["vanilla", "musk", "rose", "patchouli", "osmanthus"],
        "common_modifiers": {
            "floral": {
                "description": "The modern classic 'Fruity-Floral'.",
                "contributing_notes": ["rose", "jasmine", "peony", "freesia"],
            },
            "gourmand": {
                "description": "Makes the fruit explicitly edible, like a jam, syrup, or dessert.",
                "contributing_notes": ["caramel", "praline", "vanilla", "tonka bean"],
            },
            "chypre": {
                "description": "A modern 'Fruitchouli' that combines bright fruits with a deep, earthy patchouli base.",
                "contributing_notes": ["patchouli", "oakmoss", "bergamot"],
            },
        },
    },
    "gourmand": {
        "description": "An accord of explicitly edible, sweet, dessert-like notes.",
        "definitional_notes": [
            "vanilla",
            "caramel",
            "cacao",
            "coffee",
            "praline",
            "ethyl maltol",
            "almond",
            "tonka bean",
        ],
        "common_partners": [
            "patchouli",
            "spices (cinnamon)",
            "honey",
            "milk",
            "rum",
            "musk",
        ],
        "common_modifiers": {
            "fruity": {
                "description": "A sweet, jammy feel, like a fruit tart or preserve.",
                "contributing_notes": ["raspberry", "cherry", "plum"],
            },
            "spicy": {
                "description": "A 'speculoos' or 'chai latte' feel, adding warmth and complexity.",
                "contributing_notes": ["cinnamon", "clove", "ginger"],
            },
            "nutty": {
                "description": "Emphasizes the roasted, savory-sweet aspects of nuts.",
                "contributing_notes": ["almond", "hazelnut", "pistachio", "sesame"],
            },
        },
    },
    "green": {
        "description": "An accord evoking fresh-cut grass, crushed leaves, and green stems.",
        "definitional_notes": [
            "galbanum",
            "violet leaf",
            "fig leaf",
            "grass",
            "petitgrain",
            "tomato leaf",
        ],
        "common_partners": [
            "hyacinth",
            "lily-of-the-valley",
            "oakmoss",
            "vetiver",
            "narcissus",
        ],
        "common_modifiers": {
            "floral": {
                "description": "A 'Green Floral', where the sharpness is paired with bright, crisp flowers.",
                "contributing_notes": ["hyacinth", "narcissus", "lily-of-the-valley"],
            },
            "woody": {
                "description": "Grounds the volatile green notes with a solid, earthy, or mossy base.",
                "contributing_notes": ["vetiver", "cedarwood", "oakmoss"],
            },
            "tea": {
                "description": "Adds a serene, transparent, and tannic quality, like a freshly brewed green tea.",
                "contributing_notes": ["green tea", "matcha", "mate"],
            },
        },
    },
    "leather": {
        "description": "An accord that imitates the scent of tanned hides, from soft suede to smoky, animalic leather.",
        "definitional_notes": [
            "birch tar",
            "isobutyl quinoline",
            "suederal",
            "castoreum",
            "labdanum",
        ],
        "common_partners": [
            "saffron",
            "cade oil",
            "styrax",
            "tobacco",
            "oakmoss",
            "vetiver",
        ],
        "common_modifiers": {
            "fruity": {
                "description": "Softens the harshness of the leather with a sweet, jammy fruit note.",
                "contributing_notes": ["raspberry", "plum", "osmanthus"],
            },
            "floral": {
                "description": "A 'Floral Leather', creating a sophisticated contrast between soft flowers and tough leather.",
                "contributing_notes": ["iris", "violet", "jasmine"],
            },
            "smoky": {
                "description": "Emphasizes the 'Russian leather' style with powerful, dark, smoky notes.",
                "contributing_notes": ["birch tar", "cade oil", "incense"],
            },
            "animalic": {
                "description": "Boosts the raw, primal scent of the hide.",
                "contributing_notes": ["castoreum", "civet", "musk"],
            },
        },
    },
    "spicy": {
        "description": "An accord built around culinary spices. It can be divided into 'warm/sweet' and 'cool/fresh' spices.",
        "definitional_notes": [
            "cinnamon",
            "clove",
            "nutmeg",
            "cardamom",
            "pepper (black/pink)",
            "pimento",
        ],
        "common_partners": [
            "vanilla",
            "patchouli",
            "amber",
            "rose",
            "carnation",
            "frankincense",
        ],
        "common_modifiers": {
            "fresh": {
                "description": "Emphasizes the cool, zesty aspect of the spicy accord.",
                "contributing_notes": [
                    "ginger",
                    "cardamom",
                    "pink pepper",
                    "coriander",
                ],
            },
            "warm": {
                "description": "Emphasizes the sweet, deep, and resinous aspect.",
                "contributing_notes": ["cinnamon", "clove", "nutmeg", "vanilla"],
            },
            "woody": {
                "description": "Blends the spices with a dry, robust woody background.",
                "contributing_notes": ["sandalwood", "cedarwood", "patchouli"],
            },
        },
    },
    "woody": {
        "description": "An accord based on the scents of woods and mosses.",
        "definitional_notes": [
            "sandalwood",
            "cedarwood",
            "vetiver",
            "patchouli",
            "oakmoss",
            "agarwood (oud)",
            "guaiac wood",
            "pine",
        ],
        "common_partners": [
            "iris",
            "amber",
            "incense",
            "leather",
            "musk",
            "iso e super",
        ],
        "common_modifiers": {
            "oud": {
                "description": "Focuses intensely on the rich, resinous, smoky, and complex scent of agarwood.",
                "contributing_notes": [
                    "agarwood (oud)",
                    "saffron",
                    "rose",
                    "cypriol oil",
                ],
            },
            "balsamic": {
                "description": "Adds a sweet, deep, and resinous warmth to the woody structure.",
                "contributing_notes": [
                    "benzoin",
                    "peru balsam",
                    "fir balsam",
                    "vanilla",
                ],
            },
            "musky": {
                "description": "Adds a clean, soft, 'cashmere sweater' feel to the woods.",
                "contributing_notes": ["musk", "cashmeran", "ambrette"],
            },
            "smoky": {
                "description": "Adds a dark, burnt facet using incense or specific woody materials.",
                "contributing_notes": [
                    "birch tar",
                    "cade oil",
                    "incense",
                    "guaiac wood",
                ],
            },
        },
    },
    "creamy": {
        "description": "A smooth, milky, and soft accord built from lactonic, woody, and vanillic materials.",
        "definitional_notes": [
            "sandalwood",
            "lactonic notes",
            "milk",
            "coconut",
            "vanilla",
            "tonka bean",
            "cashmeran",
        ],
        "common_partners": ["ylang-ylang", "jasmine", "musk", "cedarwood", "amber"],
        "common_modifiers": {
            "gourmand": {
                "description": "Pushes the creamy facet into edible territory.",
                "contributing_notes": ["vanilla", "caramel", "praline", "tonka bean"],
            },
            "woody": {
                "description": "Grounds the lactonic smoothness in woods.",
                "contributing_notes": ["sandalwood", "cedarwood", "iso e super"],
            },
            "floral": {
                "description": "Soft, petal-like creaminess.",
                "contributing_notes": ["ylang-ylang", "jasmine", "orange blossom"],
            },
            "musky": {
                "description": "Clean, skin-like creamy softness.",
                "contributing_notes": ["white musk", "ambrette", "cashmeran"],
            },
        },
    },
    "earthy": {
        "description": "Damp soil and root-like facets evoking earth, moss, and roots.",
        "definitional_notes": [
            "vetiver",
            "patchouli",
            "oakmoss",
            "geosmin",
            "orris root",
            "truffle",
            "cypriol (nagarmotha)",
        ],
        "common_partners": ["cedarwood", "labdanum", "incense", "leather", "smoke"],
        "common_modifiers": {
            "smoky": {
                "description": "Burnt, charred earth impression.",
                "contributing_notes": ["birch tar", "guaiac wood", "incense"],
            },
            "green": {
                "description": "Leafy, bitter-green edge.",
                "contributing_notes": ["galbanum", "violet leaf", "fig leaf"],
            },
            "mossy": {
                "description": "Damp, forest-floor character.",
                "contributing_notes": ["oakmoss", "tree moss"],
            },
            "woody": {
                "description": "Roots and soil anchored in woods.",
                "contributing_notes": ["cedarwood", "sandalwood", "pine"],
            },
        },
    },
  "resinous": {
        "description": "Sticky, balsamic resins with incense-like depth and warmth.",
        "definitional_notes": [
            "frankincense (olibanum)",
            "myrrh",
            "benzoin",
            "labdanum",
            "elemi",
            "opopanax",
            "fir balsam",
        ],
        "common_partners": ["cedarwood", "amber", "vanilla", "incense", "patchouli"],
        "common_modifiers": {
            "smoky": {
                "description": "Burning resins and incense smoke.",
                "contributing_notes": ["incense", "guaiac wood", "birch tar"],
            },
            "balsamic": {
                "description": "Sweet balsamic roundness.",
                "contributing_notes": ["benzoin", "peru balsam", "tolu balsam"],
            },
            "sweet": {
                "description": "Vanillic, ambery resin sweetness.",
                "contributing_notes": ["vanilla", "tonka bean"],
            },
            "woody": {
                "description": "Resins fused with woods.",
                "contributing_notes": ["cedarwood", "sandalwood"],
            },
        },
    },
    "sweet": {
        "description": "A sugar-forward, candied or vanillic profile often associated with gourmands.",
        "definitional_notes": [
            "vanilla",
            "ethyl maltol",
            "tonka bean",
            "honey",
            "caramel",
            "sugar accord",
        ],
        "common_partners": ["fruits", "amber", "musk", "praline", "cocoa"],
        "common_modifiers": {
            "gourmand": {
                "description": "Dessert-like, edible sweetness.",
                "contributing_notes": ["caramel", "praline", "chocolate", "vanilla"],
            },
            "fruity": {
                "description": "Juicy, candied fruit sweetness.",
                "contributing_notes": ["raspberry", "strawberry", "cherry", "apple"],
            },
            "powdery": {
                "description": "Cosmetic, soft sweet veil.",
                "contributing_notes": ["heliotrope", "iris", "musk"],
            },
            "spicy": {
                "description": "Warm spice balancing the sugar.",
                "contributing_notes": ["cinnamon", "clove", "cardamom"],
            },
        },
    },
    "synthetic": {
        "description": "Abstract, modern-clean aura built around prominent aromachemicals.",
        "definitional_notes": [
            "ambroxan",
            "iso e super",
            "calone",
            "aldehydes",
            "hedione",
            "galaxolide (white musk)",
        ],
        "common_partners": ["citrus", "woody", "aquatic", "musk"],
        "common_modifiers": {
            "fresh": {
                "description": "Sparkling, airy modern freshness.",
                "contributing_notes": ["aldehydes", "bergamot", "lemon"],
            },
            "woody": {
                "description": "Transparent cedary-woody backbone.",
                "contributing_notes": ["iso e super", "cedarwood"],
            },
            "musky": {
                "description": "Clean, laundry-like finish.",
                "contributing_notes": ["white musks", "ambrette"],
            },
            "aquatic": {
                "description": "Watery, ozonic lift.",
                "contributing_notes": ["calone", "ozonic notes"],
            },
        },
    },
}


# --- Example of how to use this final, comprehensive dictionary ---
# This dictionary can be used to:
# 1. Identify which notes define each accord
# 2. Find common partner notes that work well with each accord
# 3. Understand how modifiers change the character of base accords
# 4. Build complex fragrance profiles by combining accords and modifiers
