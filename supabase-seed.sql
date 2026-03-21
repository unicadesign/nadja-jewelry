-- ═══════════════════════════════════════════════
-- Seed default products
-- Run this in Supabase SQL Editor AFTER the schema
-- ═══════════════════════════════════════════════

INSERT INTO public.products (id, name, price, category, collection, stock, status, short_desc, images, materials, specs, care, shipping) VALUES
('luna-pendant', 'Luna Pendant', 148, 'ogrlice', 'Solstice Edit', 3, 'active',
 'Tanki polumesec belog porcelana, izvučen jednim povlačenjem gline. Tečno zlato prati unutrašnju krivinu — naneseno u jednoj kontinuiranoj sesiji i pečeno na 780°C tako da se zlato trajno veže u glazuru.',
 '{"card": "assets/products/luna-pendant/card.jpg", "gallery1": "", "gallery2": "", "gallery3": "", "gallery4": "", "story": ""}',
 '[{"label":"Privezak","text":"Fini beli porcelan (staklast, neporozan nakon pečenja)"},{"label":"Zlato","text":"Tečno 24-karatno zlato, pečeno na 780°C — trajno spojeno sa glazurom"},{"label":"Lanac","text":"Pozlaćeni mesing, 14k zlato preko jezgra od sterling srebra"},{"label":"Kopča","text":"Karabiner, pozlaćen"},{"label":"Dimenzije","text":"Privezak 3,2 × 1,1 cm · Težina 1,8 g"}]',
 '[{"label":"Čistoća zlata","text":"24k"},{"label":"Metoda pozlate","text":"Pečeno u peći"},{"label":"Veličina","text":"3,2 × 1,1 cm"},{"label":"Težina","text":"1,8 g"},{"label":"Lanac","text":"Pozlaćen"},{"label":"Izrađeno u","text":"Zagreb"},{"label":"Kolekcija","text":"Solstice"},{"label":"Svaki komad","text":"Jedinstven"}]',
 '{"intro":"Porcelan i pečeno zlato su veoma trajni — više nego prevučeni nakit. Ali kao i svi fini komadi, malo pažnje produžava im vek.","tips":["Skinite pre kupanja ili plivanja","Izbegavajte direktan kontakt sa parfemima i losionima","Čistite mekom suvom krpom","Čuvajte odvojeno da sprečite ogrebotine","Zlato neće potamneti niti izbledeti — pečeno je u peći, nije prevučeno"]}',
 '[{"label":"Obrada","text":"1–3 radna dana (svaki komad je pojedinačno umotan)"},{"label":"EU dostava","text":"3–5 radnih dana · Besplatno iznad €120"},{"label":"Međunarodno","text":"5–10 radnih dana · Praćena pošiljka"},{"label":"Povraćaj","text":"Besplatno u roku od 14 dana, nenošeno i u originalnom pakovanju"},{"label":"Po meri","text":"Porudžbine po meri su konačna prodaja"}]'),

('arc-earrings', 'Arc Earrings', 112, 'mindjuse', 'Solstice Edit', 2, 'active', '', '{"card": "assets/products/arc-earrings/card.jpg"}', '[]', '[]', '{}', '[]'),
('eclipse-pendant', 'Eclipse Pendant', 158, 'ogrlice', 'Solstice Edit', 5, 'active', '', '{"card": "assets/products/eclipse-pendant/card.jpg"}', '[]', '[]', '{}', '[]'),
('gilded-cuff', 'Gilded Cuff', 165, 'narukvice', 'Solstice Edit', 4, 'active', '', '{"card": "assets/products/gilded-cuff/card.jpg"}', '[]', '[]', '{}', '[]'),
('solstice-ring', 'Solstice Ring', 96, 'prstenje', 'Solstice Edit', 8, 'active', '', '{"card": "assets/products/solstice-ring/card.jpg"}', '[]', '[]', '{}', '[]'),
('dew-drop-necklace', 'Dew Drop Necklace', 134, 'ogrlice', 'Solstice Edit', 6, 'active', '', '{"card": "assets/products/dew-drop-necklace/card.jpg"}', '[]', '[]', '{}', '[]'),
('lumina-bracelet', 'Lumina Bracelet', 178, 'narukvice', 'Solstice Edit', 3, 'active', '', '{"card": "assets/products/lumina-bracelet/card.jpg"}', '[]', '[]', '{}', '[]'),
('crescent-studs', 'Crescent Studs', 89, 'mindjuse', 'Solstice Edit', 10, 'active', '', '{"card": "assets/products/crescent-studs/card.jpg"}', '[]', '[]', '{}', '[]'),
('void-pendant', 'Void Pendant', 142, 'ogrlice', 'Solstice Edit', 4, 'active', '', '{"card": "assets/products/void-pendant/card.png"}', '[]', '[]', '{}', '[]'),
('terra-ring', 'Terra Ring', 102, 'prstenje', 'Solstice Edit', 7, 'active', '', '{"card": "assets/products/terra-ring/card.jpg"}', '[]', '[]', '{}', '[]'),
('pebble-earrings', 'Pebble Earrings', 96, 'mindjuse', 'Solstice Edit', 5, 'active', '', '{"card": "assets/products/pebble-earrings/card.jpg"}', '[]', '[]', '{}', '[]'),
('wave-cuff', 'Wave Cuff', 145, 'narukvice', 'Solstice Edit', 3, 'active', '', '{"card": "assets/products/wave-cuff/card.jpg"}', '[]', '[]', '{}', '[]');
