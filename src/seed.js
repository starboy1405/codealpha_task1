const { db } = require('./db');

const CATEGORIES = [
  {
    name: 'Electronics',
    slug: 'electronics',
    tagline: 'Flagship audio, smart devices & precision computing',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Fashion',
    slug: 'fashion',
    tagline: 'Tailored essentials, contemporary silhouettes & footwear',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Home & Kitchen',
    slug: 'home-kitchen',
    tagline: 'Artisanal cookware, espresso craft & smart appliances',
    image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Beauty & Personal Care',
    slug: 'beauty-personal-care',
    tagline: 'Botanical skincare, luxury fragrances & grooming rituals',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Sports & Fitness',
    slug: 'sports-fitness',
    tagline: 'Performance gear, recovery tools & studio equipment',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    tagline: 'Chronographs, full-grain leather goods & eyewear',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Furniture & Decor',
    slug: 'furniture-decor',
    tagline: 'Sculptural seating, warm lighting & modern accents',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Books & Stationery',
    slug: 'books-stationery',
    tagline: 'Curated editions, fountain pens & tactile deskware',
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80'
  }
];

const RAW_CATALOG = {
  'Electronics': [
    ['Aether Pro ANC Wireless Headphones', 'AetherAudio', 14999, 18999, 'Studio-grade hybrid active noise cancellation with 45-hour battery life and spatial audio.', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', { Driver: '40mm Beryllium', Battery: '45 Hours', Bluetooth: 'v5.4 Multipoint', Weight: '254g' }, true, 'Bestseller'],
    ['Lumix UltraBook 14 OLED', 'VeloTech', 84990, 96990, 'Featherlight aerospace aluminum laptop with 2.8K 120Hz OLED display and all-day battery.', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80', { Display: '14" 2.8K OLED', Processor: '14-Core Ultra', RAM: '16GB LPDDR5X', Storage: '1TB NVMe SSD' }, true, 'Editor Pick'],
    ['NovaPhone 15 Pro 5G (256GB)', 'NovaMobile', 69999, 74999, 'Titanium frame smartphone with periscope telephoto lens, ProMotion display and 65W fast charge.', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80', { Display: '6.7" LTPO AMOLED', Camera: '50MP Triple', Battery: '5000 mAh', Storage: '256GB' }, true, 'New'],
    ['ChronoSmart Watch Series 9', 'PulseWear', 19499, 22999, 'Sapphire crystal AMOLED smartwatch with ECG, dual-band GPS and 7-day battery.', 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80', { Case: '44mm Titanium', WaterResistance: '5 ATM', Sensors: 'ECG, SpO2, HR', Battery: '7 Days' }, false, 'Trending'],
    ['Sonosfera 360° Smart Speaker', 'Sonosfera', 11999, 14499, 'Room-filling 360-degree acoustic architecture wrapped in acoustic woven fabric.', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80', { Output: '60W RMS', Connectivity: 'Wi-Fi 6, BT 5.3', Voice: 'Dual Far-Field Mic', Finish: 'Charcoal Linen' }, false, null],
    ['Keychronica K8 Pro Mechanical Keyboard', 'Keychronica', 8999, 10499, 'Hot-swappable wireless mechanical keyboard with PBT keycaps and CNC aluminum frame.', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', { Switches: 'Tactile Brown', Layout: '75% TKL', Connectivity: 'Tri-Mode Wireless', Keycaps: 'Double-shot PBT' }, false, null],
    ['Aperture X100 Mirrorless Camera', 'OptiCraft', 92499, 104999, '26MP APS-C retro-styled mirrorless camera with 4K 60fps 10-bit video and weather sealing.', 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80', { Sensor: '26.1MP X-Trans', Video: '4K 60fps', Stabilization: '5-Axis IBIS', Mount: 'X-Mount' }, false, 'Limited'],
    ['AeroBuds True Wireless ANC', 'AetherAudio', 6499, 7999, 'Compact pebble case earbuds with adaptive transparency and wireless charging.', 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80', { ANC: '42dB Hybrid', Playtime: '32 Hours Total', WaterRating: 'IPX5', Charging: 'USB-C & Qi' }, false, null],
    ['SlateTab Pro 11.5" Tablet', 'VeloTech', 38999, 44999, 'Ultra-thin creative tablet with stylus support, quad Dolby Atmos speakers and 144Hz screen.', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80', { Screen: '11.5" 144Hz', Storage: '256GB', Audio: 'Quad Speakers', Thickness: '5.8mm' }, false, null],
    ['Precision Ergo Wireless Mouse', 'Keychronica', 4999, 5999, '8000 DPI dark-glass tracking mouse with electromagnetic scroll wheel and USB-C.', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80', { DPI: '200 - 8000', Battery: '70 Days', Buttons: '7 Programmable', Devices: 'Up to 3' }, false, null],
    ['GaN 100W 4-Port Travel Charger', 'VoltEdge', 3499, 4299, 'Compact Gallium Nitride fast charger capable of powering two laptops simultaneously.', 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', { Power: '100W Max', Ports: '3x USB-C, 1x USB-A', Tech: 'GaN III', Safety: 'Surge & Thermal' }, false, null]
  ],
  'Fashion': [
    ['Merino Wool Tailored Overcoat', 'Maison Aurelia', 11999, 15999, 'Double-breasted Italian-cut overcoat crafted from ethically sourced merino wool blend.', 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80', { Fabric: '80% Merino, 20% Cashmere', Fit: 'Tailored Regular', Lining: 'Breathable Cupro', Care: 'Dry Clean' }, true, 'Luxury'],
    ['Oxford Crisp Linen Shirt', 'Savile Loom', 2699, 3499, 'Breathable European flax linen shirt with mother-of-pearl buttons and relaxed collar.', 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80', { Material: '100% European Linen', Weave: '145 GSM', Fit: 'Modern Slim', Collar: 'Button-Down' }, false, 'Bestseller'],
    ['Selvedge Indigo Denim Jeans', 'KuroDenim', 4299, 5499, '13oz Japanese shuttle-loom selvedge denim with natural stretch and antique brass rivets.', 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80', { Weight: '13oz Selvedge', Cut: 'Tapered Straight', Cotton: '98% Organic, 2% Elastane', Wash: 'Deep Indigo' }, false, null],
    ['Full-Grain Leather Chelsea Boots', 'Atelier Vane', 7499, 9499, 'Goodyear-welted ankle boots in burnished calfskin with cushioned leather insoles.', 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=800&q=80', { Upper: 'Full-Grain Calfskin', Sole: 'Crepe Rubber', Construction: 'Goodyear Welted', Origin: 'Handcrafted' }, true, 'Trending'],
    ['Silk-Blend Pleated Midi Dress', 'Maison Aurelia', 5899, 7499, 'Fluid silhouette midi dress with delicate knife pleats and concealed side zipper.', 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80', { Fabric: 'Mulberry Silk Blend', Length: 'Midi', Closure: 'Concealed Zip', Color: 'Midnight Plum' }, false, 'New'],
    ['Minimalist Court Leather Sneakers', 'Atelier Vane', 4999, 6299, 'Low-top Italian nappa leather sneakers with Ortholite footbed and tonal stitching.', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80', { Upper: 'Nappa Leather', Insole: 'Ortholite', Sole: 'Margom Cupsole', Color: 'Ivory White' }, false, null],
    ['Cashmere-Touch Ribbed Cardigan', 'Savile Loom', 3899, 4999, 'Fine-gauge knit cardigan with horn buttons, ideal for layering across seasons.', 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80', { Yarn: 'Combed Cotton-Cashmere', Gauge: '12-Gauge', Fit: 'Relaxed', Buttons: 'Natural Horn' }, false, null],
    ['Structured Vegan Tote Bag', 'Velvet & Co', 4599, 5999, 'Architectural everyday tote with padded 15" laptop sleeve and magnetic clasp.', 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80', { Material: 'Pebbled Vegan Leather', Capacity: '15" Laptop', Pockets: '4 Interior', Strap: 'Detachable Crossbody' }, false, null],
    ['Tailored Stretch Chino Trousers', 'Savile Loom', 2999, 3799, 'Wrinkle-resistant brushed twill chinos with hidden coin pocket and clean drape.', 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80', { Fabric: '97% Cotton Twill', Fit: 'Slim Tapered', Rise: 'Mid-Rise', Care: 'Machine Wash' }, false, null],
    ['Quilted Satin Bomber Jacket', 'KuroDenim', 5499, 6999, 'Lightweight insulated bomber with matte satin finish and brushed tricot pockets.', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80', { Shell: 'Matte Nylon Satin', Fill: 'Recycled Loft', Hardware: 'YKK Metal', Fit: 'Regular' }, false, null],
    ['Handloom Silk-Cotton Kurta Set', 'Vastra Heritage', 3499, 4499, 'Contemporary festive kurta woven in breathable Chanderi silk-cotton with subtle zari.', 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=800&q=80', { Fabric: 'Chanderi Silk-Cotton', Craft: 'Handloom', Includes: 'Kurta & Trousers', Fit: 'Comfort Straight' }, false, 'Festive']
  ],
  'Home & Kitchen': [
    ['Barista Pro Espresso Machine', 'CremaCraft', 29999, 35999, '15-bar Italian pump espresso maker with PID temperature control and commercial steam wand.', 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80', { Pressure: '15 Bar ULKA Pump', Boiler: 'Thermoblock PID', Portafilter: '58mm Stainless', Tank: '1.8L Removable' }, true, 'Bestseller'],
    ['Enameled Cast Iron Dutch Oven (4.5L)', 'Atelier Hearth', 6499, 8299, 'Heirloom-quality heavy cast iron cocotte for slow braising, sourdough baking and roasting.', 'https://images.unsplash.com/photo-1584990347449-a2d4c2c044c9?auto=format&fit=crop&w=800&q=80', { Capacity: '4.5 Litres', Material: '3-Coat Enamel Cast Iron', OvenSafe: 'Up to 260°C', Induction: 'Compatible' }, false, 'Editor Pick'],
    ['Damascus Steel Chef Knife (8")', 'SekiBlade', 4899, 6499, '67-layer VG-10 Damascus steel blade with ergonomic pakkawood handle and razor edge.', 'https://images.unsplash.com/photo-1593618998160-e34014e67546?auto=format&fit=crop&w=800&q=80', { Steel: '67-Layer VG-10', Hardness: '60 HRC', Length: '8 Inches', Handle: 'Stabilized Pakkawood' }, false, null],
    ['Digital Air Fryer Oven (6.5L)', 'VeloHome', 8499, 10999, '360° rapid air circulation fryer with viewing window, 10 presets and ceramic basket.', 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80', { Capacity: '6.5 Litres', Power: '1700W', Coating: 'PFOA-Free Ceramic', TempRange: '40°C - 200°C' }, false, 'Trending'],
    ['Artisan Stoneware Dinner Set (16-Pc)', 'KlayStudio', 5299, 6999, 'Matte speckled stoneware plates and bowls fired at high temperature for chip resistance.', 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80', { Pieces: '16 (Service for 4)', Material: 'Vitrified Stoneware', Dishwasher: 'Safe', Microwave: 'Safe' }, false, null],
    ['Gooseneck Pour-Over Electric Kettle', 'CremaCraft', 4499, 5499, 'Precision variable-temperature kettle with hold timer and balanced gooseneck spout.', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80', { Capacity: '900 ml', Power: '1200W Fast Boil', TempControl: '40°C - 100°C', Body: '304 Stainless Steel' }, false, null],
    ['HEPA-13 Smart Air Purifier', 'PureAura', 12999, 15999, 'Captures 99.97% of PM2.5, allergens and odors with whisper-quiet 22dB sleep mode.', 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80', { Coverage: 'Up to 450 sq.ft', Filter: '3-Stage True HEPA-13', CADR: '380 m³/h', Noise: '22dB - 48dB' }, false, null],
    ['Tri-Ply Stainless Cookware Set (5-Pc)', 'Atelier Hearth', 7999, 9999, 'Heavy-gauge tri-ply clad frypan, saucepan and kadai with riveted stay-cool handles.', 'https://images.unsplash.com/photo-1584990347955-2ecbc54c19d7?auto=format&fit=crop&w=800&q=80', { Construction: '3-Ply Clad', Pieces: '5 Pieces', Compatibility: 'Gas & Induction', Warranty: '10 Years' }, false, null],
    ['Borosilicate Glass Storage Jars (Set of 6)', 'KlayStudio', 1899, 2499, 'Airtight bamboo-lid pantry canisters for coffee beans, spices, pasta and dry fruits.', 'https://images.unsplash.com/photo-1584589167171-541ce45f1eea?auto=format&fit=crop&w=800&q=80', { Material: 'Borosilicate Glass', Lids: 'Silicone-Sealed Bamboo', Sizes: '500ml to 1500ml', BPAFree: 'Yes' }, false, null],
    ['High-Torque Nutri Blender 1000W', 'VeloHome', 4999, 6499, 'Pulverizes ice, nuts and smoothies in seconds with 2 Tritan travel jars.', 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=800&q=80', { Motor: '1000W Copper', Blades: '6-Fin Stainless', Jars: '2x 800ml Tritan', Speed: '24,000 RPM' }, false, null],
    ['Turkish Cotton Waffle Bathrobe', 'Loom & Linen', 2799, 3599, 'Spa-grade combed cotton waffle weave robe that softens with every wash.', 'https://images.unsplash.com/photo-1583845112203-29329902332e?auto=format&fit=crop&w=800&q=80', { Material: '100% Turkish Cotton', GSM: '360 GSM', Weave: 'Honeycomb Waffle', Fit: 'Unisex' }, false, null]
  ],
  'Beauty & Personal Care': [
    ['Botanical Vitamin C + Ferulic Serum', 'AuraBotanica', 1699, 2199, '15% stabilized L-ascorbic acid serum for luminous tone, collagen support and UV defense.', 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80', { Volume: '30 ml', KeyActives: '15% Vit C, Ferulic, Vit E', SkinType: 'All Skin Types', CrueltyFree: '100% Vegan' }, true, 'Bestseller'],
    ['Oud & Velvet Rose Eau de Parfum', 'Maison Sillage', 4999, 6299, 'Long-lasting extrait de parfum blending Bulgarian rose, smoked oud and warm amber.', 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80', { Volume: '100 ml', Concentration: '22% Extrait', Notes: 'Rose, Oud, Amber', Longevity: '10+ Hours' }, true, 'Luxury'],
    ['Barrier Repair Ceramide Moisturizer', 'AuraBotanica', 1299, 1599, 'Rich yet weightless 5-ceramide cream with squalane and hyaluronic acid.', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80', { Volume: '50 ml', Actives: '5 Ceramides, Squalane', Fragrance: 'Fragrance-Free', Texture: 'Whipped Cream' }, false, null],
    ['Ionic Pro Hair Dryer & Diffuser', 'LumiereSalon', 6999, 8999, '110,000 RPM brushless motor dryer with intelligent heat control to prevent frizz.', 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=800&q=80', { Motor: '110,000 RPM BLDC', Attachments: 'Magnetic Nozzle & Diffuser', Weight: '390g', HeatSettings: '4 Levels' }, false, 'Trending'],
    ['Precision Titanium Beard & Hair Trimmer', 'GroomLab', 3299, 4199, 'Waterproof Japanese steel blade trimmer with 40 length settings and 120-min runtime.', 'https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=800&q=80', { Blades: 'Self-Sharpening Titanium', Battery: '120 Mins Li-Ion', Waterproof: 'IPX7', Charging: 'USB-C' }, false, null],
    ['Rose Quartz Gua Sha & Roller Set', 'AuraBotanica', 1199, 1599, 'Hand-carved natural rose quartz facial sculpting tools for lymphatic drainage.', 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80', { Stone: '100% Natural Rose Quartz', Includes: 'Dual Roller + Gua Sha', Pouch: 'Velvet Travel Bag' }, false, null],
    ['Velvet Matte Lip Tint Trio', 'VelourParis', 1899, 2399, 'Weightless hydrating matte lip tints in Roseberry, Terracotta and Spiced Plum.', 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80', { Shades: '3 Full-Size Shades', Finish: 'Soft Velvet Matte', InfusedWith: 'Jojoba & Shea' }, false, 'New'],
    ['Moroccan Argan & Keratin Hair Elixir', 'LumiereSalon', 1099, 1399, 'Cold-pressed argan oil treatment that tames flyaways and adds mirror shine.', 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=800&q=80', { Volume: '100 ml', Origin: 'Cold-Pressed Argan', Silicones: 'Paraben & Sulfate Free' }, false, null],
    ['Sonic Silicone Facial Cleansing Brush', 'AuraBotanica', 2499, 3199, 'Ultra-hygienic medical-grade silicone pulsations for deep pore cleansing.', 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=800&q=80', { Modes: '8 Intensities', Material: 'Medical Silicone', Battery: '90 Uses/Charge', Waterproof: '100%' }, false, null],
    ['Cedarwood & Bergamot Beard Grooming Kit', 'GroomLab', 1599, 1999, 'Complete 4-piece kit with beard oil, balm, boar-bristle brush and cedar comb.', 'https://images.unsplash.com/photo-1503236823255-94609f598e71?auto=format&fit=crop&w=800&q=80', { Includes: 'Oil, Balm, Brush, Comb', Scent: 'Cedarwood & Bergamot', Packaging: 'Gift Box' }, false, null],
    ['Mineral Sheer SPF 50+ Sunscreen', 'AuraBotanica', 899, 1149, 'Zero white-cast broad spectrum UVA/UVB gel-cream enriched with niacinamide.', 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=800&q=80', { SPF: 'SPF 50+ PA++++', Volume: '50g', Finish: 'Dewy Invisible', WaterResistant: '80 Mins' }, false, null]
  ],
  'Sports & Fitness': [
    ['Adjustable Cast Iron Dumbbell Set (24kg)', 'ApexIron', 7999, 9999, 'Space-saving dial-select dumbbell replacing 15 weight pairs from 2.5kg to 24kg.', 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80', { Range: '2.5kg - 24kg', Increments: '15 Settings', Grip: 'Knurled Anti-Slip', Tray: 'Included' }, true, 'Bestseller'],
    ['Cork & Natural Rubber Yoga Mat (6mm)', 'ZenFlow', 2499, 3199, 'Antimicrobial sustainably harvested Portuguese cork top with high-density rubber base.', 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80', { Thickness: '6mm', Dimensions: '183cm x 66cm', Material: 'Cork + Natural Rubber', Strap: 'Cotton Carry Strap' }, false, 'Eco'],
    ['Deep-Tissue Percussion Massage Gun', 'RecoverPro', 5499, 6999, 'Whisper-quiet 45dB brushless percussive massager with 6 attachments and LED display.', 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80', { Speeds: '20 Levels (1200-3200 RPM)', Battery: '6 Hours', Heads: '6 Interchangeable', Case: 'Hard Travel Case' }, true, 'Trending'],
    ['Carbon-Plate Tempo Running Shoes', 'StrideX', 8999, 10999, 'Nitrogen-infused midsole road runners engineered for marathon speed and energy return.', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', { Weight: '215g (UK 8)', Drop: '8mm', Upper: 'Engineered Mesh', Plate: 'Full Carbon' }, false, 'New'],
    ['Insulated Vacuum Steel Flask (1L)', 'HydroPeak', 1199, 1499, 'Double-wall copper-lined flask keeping water icy for 24 hours and tea hot for 12.', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80', { Capacity: '1000 ml', Steel: '18/8 Food Grade', Finish: 'Powder-Coated Matte', Cap: 'Leakproof Straw + Loop' }, false, null],
    ['Fabric Resistance Booty & Strength Bands', 'ZenFlow', 999, 1399, 'Set of 3 non-slip woven cotton-latex bands (Light, Medium, Heavy) that never roll up.', 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?auto=format&fit=crop&w=800&q=80', { Levels: '15lb, 30lb, 45lb', Material: 'Cotton-Latex Weave', Washable: 'Yes' }, false, null],
    ['Weighted Speed Jump Rope (Bearings)', 'ApexIron', 899, 1199, '360° dual ball-bearing aluminum handles with tangle-free coated steel cable.', 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80', { Length: 'Adjustable 3m', Bearings: 'Dual ABEC-7', Handles: 'Anodized Aluminum' }, false, null],
    ['Pro Carbon-Fiber Badminton Racket', 'AeroSmash', 3999, 4999, 'Featherweight 82g head-heavy racket strung at 26 lbs for explosive smashes.', 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80', { Weight: '4U (82g)', Frame: 'High-Modulus Graphite', Tension: 'Up to 30 lbs', Cover: 'Full Thermal' }, false, null],
    ['Magnetic Resistance Spin Bike', 'StrideX', 24999, 29999, 'Belt-driven silent indoor cycling bike with 16kg flywheel and tablet mount.', 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80', { Flywheel: '16 kg', Drive: 'Silent Poly-V Belt', MaxLoad: '130 kg', Monitor: 'LCD Cadence & Cal' }, false, null],
    ['Gym Duffel Bag with Shoe Compartment', 'ApexIron', 2199, 2799, 'Water-repellent 40L weekender duffel with ventilated shoe tunnel and wet pocket.', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80', { Capacity: '40 Litres', Fabric: '900D Ripstop Nylon', Compartments: 'Shoe + Wet + Main' }, false, null],
    ['Neoprene Kettlebell (12kg)', 'ApexIron', 2299, 2899, 'Solid cast iron core encased in floor-protecting matte neoprene with wide handle.', 'https://images.unsplash.com/photo-1517963879433-6ad2b056d712?auto=format&fit=crop&w=800&q=80', { Weight: '12 kg', Core: 'Solid Cast Iron', Base: 'Flat Anti-Roll' }, false, null]
  ],
  'Accessories': [
    ['Horology Automatic Chronograph Watch', 'Vacheron & Sons', 16499, 21999, 'Exhibition caseback mechanical watch with sapphire glass and Italian leather strap.', 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80', { Movement: '21-Jewel Automatic', Crystal: 'Domed Sapphire', Case: '40mm 316L Steel', WaterResistance: '100m' }, true, 'Luxury'],
    ['Polarized Acetate Aviator Sunglasses', 'SolisOptics', 3299, 4199, 'Hand-finished Italian cellulose acetate frames with UV400 polarized CR-39 lenses.', 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80', { Frame: 'Mazzucchelli Acetate', Lenses: 'UV400 Polarized', Hinges: '5-Barrel German', Case: 'Hard Leather' }, false, 'Trending'],
    ['RFID-Safe Full-Grain Leather Wallet', 'Atelier Vane', 1899, 2499, 'Slim bifold wallet crafted from vegetable-tanned leather with 8 card slots.', 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80', { Leather: 'Vegetable-Tanned', Protection: 'RFID Shielded', Slots: '8 Cards + 2 Cash', Thickness: '9mm Slim' }, false, 'Bestseller'],
    ['Heritage Commuter Leather Backpack', 'Atelier Vane', 6999, 8999, 'Structured minimalist backpack fitting a 16" MacBook with luggage pass-through.', 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80', { Laptop: 'Up to 16"', Material: 'Nappa & Ballistic Nylon', Capacity: '20L', Zippers: 'YKK AquaGuard' }, true, 'Editor Pick'],
    ['Reversible Italian Leather Dress Belt', 'Atelier Vane', 2199, 2799, 'Twist-buckle reversible belt switching effortlessly between Cognac Tan and Jet Black.', 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80', { Width: '32mm', Buckle: 'Brushed Gunmetal', Colors: 'Black / Cognac', Sizes: '28 - 40 Waist' }, false, null],
    ['18K Gold-Plated Herringbone Necklace', 'LuminaJewels', 2899, 3699, 'Tarnish-resistant 18K gold vermeil flat snake chain designed for daily layering.', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80', { Material: '925 Sterling + 18K Vermeil', Length: '18 Inches', Waterproof: 'Yes', Clasp: 'Lobster Lock' }, false, 'New'],
    ['Cabin Hard-Shell Polycarbonate Luggage (55cm)', 'NomadCase', 7499, 9499, 'German Makrolon polycarbonate carry-on with Hinomoto 360° silent wheels and TSA lock.', 'https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=800&q=80', { Size: '55cm Cabin', Weight: '2.9 kg', Wheels: 'Hinomoto Silent', Lock: 'Integrated TSA' }, false, null],
    ['Cashmere-Blend Herringbone Scarf', 'Savile Loom', 2299, 2999, 'Soft woven winter scarf with hand-twisted fringes in warm oatmeal.', 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=800&q=80', { Blend: '70% Merino, 30% Cashmere', Dimensions: '190cm x 35cm', Origin: 'Woven Loom' }, false, null],
    ['AirTag & Key Organizer Leather Folio', 'Atelier Vane', 1299, 1699, 'Silent stainless-steel key stacker with dedicated AirTag pocket.', 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&w=800&q=80', { Capacity: '2 - 7 Keys', Material: 'Top-Grain Leather', Hardware: 'Brass' }, false, null],
    ['Silk Pocket Square & Tie Gift Box', 'Maison Aurelia', 1999, 2599, '100% Mulberry silk jacquard tie and matching hand-rolled pocket square.', 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=80', { Silk: '100% Mulberry', Width: '7.5cm Classic', Box: 'Presentation Box' }, false, null],
    ['Braided Leather & Steel Cuff Bracelet', 'LuminaJewels', 1499, 1899, 'Minimalist magnetic clasp bracelet in matte black steel and woven calfskin.', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80', { Length: '20.5cm', Clasp: 'Magnetic Bayonet', Steel: '316L Stainless' }, false, null]
  ],
  'Furniture & Decor': [
    ['Nordic Bouclé Accent Lounge Chair', 'NordForm', 18999, 23999, 'Curved solid-ash frame armchair upholstered in plush ivory Belgian bouclé fabric.', 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=800&q=80', { Frame: 'Kiln-Dried Ash Wood', Upholstery: 'Belgian Bouclé', Dimensions: '74 x 78 x 76 cm', Assembly: 'Tool-Free 5 Min' }, true, 'Editor Pick'],
    ['Minimalist Brass Arc Floor Lamp', 'LumiereLiving', 6999, 8999, 'Slender brushed-brass floor lamp with heavy Carrara marble base and warm LED bulb.', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80', { Height: '168 cm', Base: 'Natural Marble', Finish: 'Brushed Brass', Bulb: '2700K Warm LED Included' }, false, 'Trending'],
    ['Solid Teak & Travertine Coffee Table', 'NordForm', 14999, 18999, 'Sculptural low coffee table pairing honed travertine top with fluted teak base.', 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=800&q=80', { Top: 'Honed Travertine', Base: 'Solid Teak Wood', Diameter: '90 cm', Height: '38 cm' }, true, 'Luxury'],
    ['Ergonomic Mesh & Lumbar Task Chair', 'WorkNest', 13499, 16999, 'Breathable Korean mesh office chair with 4D armrests and synchro-tilt recline.', 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=800&q=80', { Lumbar: 'Dynamic Adaptive', Armrests: '4D Adjustable', Warranty: '5 Years', MaxWeight: '135 kg' }, false, 'Bestseller'],
    ['Hand-Tufted Wool Geometric Rug (5x7 ft)', 'Loom & Linen', 8499, 10999, 'Plush New Zealand wool area rug with subtle tonal relief texture.', 'https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=800&q=80', { Size: '5 x 7 Feet', Material: '100% Wool Pile', Backing: 'Organic Cotton', PileHeight: '14mm' }, false, null],
    ['Sculptural Ceramic Donut Vase Trio', 'KlayStudio', 2199, 2799, 'Matte terracotta-white Nordic ceramic vases suited for pampas grass or dried stems.', 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=800&q=80', { Pieces: '3 Assorted Heights', Finish: 'Raw Matte Ceramic', Watertight: 'Yes' }, false, null],
    ['Soy Wax Amber & Fig Scented Candle', 'Maison Sillage', 1299, 1699, 'Hand-poured wooden-wick candle in reusable smoked glass vessel (55-hour burn).', 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=800&q=80', { Weight: '300g', BurnTime: '55 Hours', Wax: '100% Natural Soy', Wick: 'Crackling Wood' }, false, 'New'],
    ['Floating Walnut Wall Bookshelf (Set of 2)', 'NordForm', 3499, 4499, 'Concealed-bracket solid walnut wall ledges with rounded architectural edges.', 'https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=800&q=80', { Wood: 'American Walnut', Length: '80 cm each', Load: '15 kg per shelf' }, false, null],
    ['Dimmable Touch Mushroom Table Lamp', 'LumiereLiving', 2799, 3499, 'Cordless rechargeable polycarbonate lamp with 3 warm color temperatures.', 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80', { Battery: '18 Hours Cordless', Dimming: 'Stepless Touch', Charging: 'USB-C' }, false, null],
    ['Framed Bauhaus Archival Art Prints (Set of 3)', 'GalleryPress', 3199, 3999, 'Museum-grade 300gsm giclée prints in solid oak frames with anti-glare acrylic.', 'https://images.unsplash.com/photo-1513519245088-029cb4458c23?auto=format&fit=crop&w=800&q=80', { Size: '3x (40 x 50 cm)', Frame: 'Solid Oak', Paper: '300gsm Hahnemühle' }, false, null],
    ['Velvet Cushion Covers & Feather Inserts (Pair)', 'Loom & Linen', 1899, 2499, 'Rich jewel-toned cotton velvet throw pillows with concealed brass zippers.', 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80', { Size: '45 x 45 cm', Fabric: 'Cotton Velvet', Inserts: 'Included' }, false, null]
  ],
  'Books & Stationery': [
    ['The Architecture of Minimalism (Hardcover)', 'FolioPress', 1899, 2499, 'Clothbound coffee-table monograph exploring 50 iconic contemporary residences.', 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80', { Pages: '320 Full-Color', Binding: 'Linen Hardcover', Dimensions: '24 x 30 cm', Language: 'English' }, true, 'Editor Pick'],
    ['Brass Precision Fountain Pen (Fine Nib)', 'Scriptorium', 2999, 3799, 'Machined solid brass fountain pen with German Schmidt iridium nib and converter.', 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=800&q=80', { Nib: 'German Schmidt Fine', Body: 'Solid C3600 Brass', InkSystem: 'Converter + Cartridge', Weight: '42g' }, false, 'Bestseller'],
    ['Italian Leather Lay-Flat Dotted Journal', 'Scriptorium', 1199, 1499, '240-page 120gsm fountain-pen friendly ivory paper bound in soft Siena leather.', 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=800&q=80', { Size: 'A5 (14.8 x 21 cm)', Paper: '120gsm Acid-Free', Pages: '240 Dotted', Bookmark: 'Dual Ribbon' }, false, 'Trending'],
    ['Atomic Systems & Deep Craft (Boxed Set)', 'FolioPress', 1499, 1999, 'Three-volume productivity and creative mastery hardcover collection.', 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80', { Volumes: '3 Books', Edition: 'Collector Slipcase', Format: 'Hardcover' }, false, null],
    ['Walnut & Felt Modular Desk Organizer', 'WorkNest', 2499, 3199, 'Magnetic modular tray, pen dock and phone stand crafted from oiled walnut.', 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=800&q=80', { Material: 'Walnut + Merino Felt', Modules: '4 Magnetic Pieces', Base: 'Non-Slip Cork' }, false, null],
    ['24-Shade Artist Watercolor Pan Set', 'Atelier Pigment', 2199, 2799, 'Lightfast honey-bound mineral watercolors in a compact enamel travel tin.', 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80', { Colors: '24 Half-Pans', Pigment: 'Artist Grade', Includes: 'Water Brush + Tin' }, false, 'New'],
    ['Wool Felt & Vegan Leather Desk Mat (90x40cm)', 'WorkNest', 1699, 2199, 'Large acoustic desk pad that frames your keyboard, mouse and notebook cleanly.', 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80', { Dimensions: '90 x 40 cm', Thickness: '4mm', Surface: 'Anti-Fray Merino Blend' }, false, null],
    ['Undated Weekly Executive Planner', 'Scriptorium', 999, 1299, 'Structured 52-week goal, habit and time-blocking planner with cloth spine.', 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=800&q=80', { Duration: '52 Weeks Undated', Paper: '110gsm Cream', Cover: 'Bookcloth Hardcover' }, false, null],
    ['Japanese Gel Ink Pen Set (0.38mm, 10-Pack)', 'Scriptorium', 799, 999, 'Ultra-fine archival pigment gel pens with smudge-free quick-dry ink.', 'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?auto=format&fit=crop&w=800&q=80', { Tip: '0.38mm Needle', Colors: '10 Muted Vintage Tones', Ink: 'Archival Pigment' }, false, null],
    ['Design of Everyday Objects (Illustrated)', 'FolioPress', 1299, 1699, 'Expanded illustrated edition on industrial design, ergonomics and timeless products.', 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=800&q=80', { Pages: '368', Binding: 'Sewn Paperback', Illustrations: '80+ Diagrams' }, false, null],
    ['Solid Brass Bookends (Pair)', 'NordForm', 1899, 2399, 'Heavyweight geometric brushed-brass bookends with felt-padded base.', 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=800&q=80', { Weight: '1.4 kg Pair', Material: 'Brushed Brass Finish', Base: 'Scratch-Free Felt' }, false, null]
  ]
};

function buildProducts() {
  const products = [];
  let counter = 1;
  for (const [category, items] of Object.entries(RAW_CATALOG)) {
    items.forEach((item, idx) => {
      const [name, brand, price, originalPrice, description, image, specs, featured, badge] = item;
      const id = `prod-${String(counter).padStart(3, '0')}`;
      const rating = Number((4.3 + ((counter * 7) % 7) * 0.1).toFixed(1));
      const numReviews = 18 + ((counter * 13) % 140);
      const popularity = 60 + ((counter * 11) % 40);
      const stock = counter % 19 === 0 ? 4 : 15 + ((counter * 5) % 40);

      products.push({
        id,
        name,
        brand,
        category,
        price,
        originalPrice,
        description,
        specs,
        image,
        gallery: [image],
        rating: Math.min(rating, 4.9),
        numReviews,
        popularity,
        stock,
        featured,
        badge,
        reviews: [
          {
            userId: 'user-demo-1',
            userName: 'Ananya Sharma',
            rating: 5,
            comment: 'Exceptional build quality and super fast delivery. Looks even better in person!',
            createdAt: new Date(Date.now() - 86400000 * (idx + 2)).toISOString()
          },
          {
            userId: 'user-demo-2',
            userName: 'Rohan Mehta',
            rating: 4,
            comment: 'Great value at this price point. Packaging was very premium.',
            createdAt: new Date(Date.now() - 86400000 * (idx + 6)).toISOString()
          }
        ],
        createdAt: new Date(Date.now() - 86400000 * counter).toISOString()
      });
      counter++;
    });
  }
  return products;
}

const DEFAULT_COUPONS = [
  {
    code: 'WELCOME10',
    type: 'percent',
    value: 10,
    minOrder: 999,
    maxDiscount: 2500,
    description: '10% off on orders above ₹999 (up to ₹2,500)',
    active: true
  },
  {
    code: 'SHOPEASE20',
    type: 'percent',
    value: 20,
    minOrder: 4999,
    maxDiscount: 5000,
    description: '20% off on orders above ₹4,999 (up to ₹5,000)',
    active: true
  },
  {
    code: 'FESTIVE500',
    type: 'flat',
    value: 500,
    minOrder: 2499,
    maxDiscount: 500,
    description: 'Flat ₹500 off on orders above ₹2,499',
    active: true
  }
];

async function seedIfEmpty() {
  const existingProducts = await db.getProducts();
  if (existingProducts.length === 0) {
    const products = buildProducts();
    await db.bulkInsertProducts(products);
    console.log(`Seeded ${products.length} products across 8 categories.`);
  }

  const existingCoupons = await db.getCoupons();
  if (existingCoupons.length === 0) {
    await db.bulkInsertCoupons(DEFAULT_COUPONS);
    console.log('Seeded default discount coupons.');
  }

  const demoCustomer = await db.getUserByEmail('arjun@shopease.in');
  if (!demoCustomer) {
    await db.createUser({
      id: 'user-demo-1',
      name: 'Arjun Kapoor',
      email: 'arjun@shopease.in',
      passwordHash: db.hashPassword('ShopEase@123'),
      role: 'customer',
      phone: '+91 98765 43210',
      addresses: [
        {
          id: 'addr-1',
          label: 'Home',
          fullName: 'Arjun Kapoor',
          phone: '+91 98765 43210',
          street: '42, Indiranagar 12th Main, HAL 2nd Stage',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560038',
          isDefault: true
        }
      ],
      wishlist: ['prod-001', 'prod-012', 'prod-056'],
      cart: [],
      createdAt: new Date().toISOString()
    });
  }

  const demoAdmin = await db.getUserByEmail('admin@shopease.in');
  if (!demoAdmin) {
    await db.createUser({
      id: 'user-admin-1',
      name: 'ShopEase Admin',
      email: 'admin@shopease.in',
      passwordHash: db.hashPassword('Admin@123'),
      role: 'admin',
      phone: '+91 90000 00001',
      addresses: [],
      wishlist: [],
      cart: [],
      createdAt: new Date().toISOString()
    });
  }

  const existingOrders = await db.getOrders();
  if (existingOrders.length === 0) {
    const now = Date.now();
    await db.createOrder({
      id: 'ord-sample-1',
      orderNumber: 'SE-2026-1042',
      userId: 'user-demo-1',
      customerName: 'Arjun Kapoor',
      customerEmail: 'arjun@shopease.in',
      items: [
        {
          productId: 'prod-001',
          name: 'Aether Pro ANC Wireless Headphones',
          price: 14999,
          image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
          quantity: 1
        },
        {
          productId: 'prod-058',
          name: 'RFID-Safe Full-Grain Leather Wallet',
          price: 1899,
          image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80',
          quantity: 1
        }
      ],
      shippingAddress: {
        fullName: 'Arjun Kapoor',
        phone: '+91 98765 43210',
        street: '42, Indiranagar 12th Main, HAL 2nd Stage',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560038'
      },
      paymentMethod: 'UPI (PhonePe / GPay)',
      couponCode: 'WELCOME10',
      subtotal: 16898,
      discount: 1690,
      shippingFee: 0,
      tax: 0,
      total: 15208,
      status: 'Shipped',
      timeline: [
        { status: 'Placed', note: 'Order received and verified', timestamp: new Date(now - 86400000 * 3).toISOString() },
        { status: 'Confirmed', note: 'Payment confirmed via UPI', timestamp: new Date(now - 86400000 * 2.8).toISOString() },
        { status: 'Packed', note: 'Quality checked and packed at Bengaluru Hub', timestamp: new Date(now - 86400000 * 2).toISOString() },
        { status: 'Shipped', note: 'Dispatched via BlueDart Express (AWB #BD89214)', timestamp: new Date(now - 86400000 * 1).toISOString() }
      ],
      createdAt: new Date(now - 86400000 * 3).toISOString()
    });
  }
}

if (require.main === module) {
  const { connectDB } = require('./db');
  connectDB().then(() => seedIfEmpty()).then(() => {
    console.log('Seed completed.');
    process.exit(0);
  });
}

module.exports = { CATEGORIES, seedIfEmpty };
