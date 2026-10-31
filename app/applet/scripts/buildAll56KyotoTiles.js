const fs = require('fs');
const { PixelCanvas } = require('./PixelCanvas');

const BUILDINGS = [
  {
    id: "b01_cottage_red",
    label: "Machiya Townhouse",
    doc: "Traditional two-story Kyoto machiya townhouse (latticed kōshi wood facade, curved slate kawara roof, and entrance stone lantern).",
    render: (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      // Main 2-story building
      c.drawIsoBox(-14, 14, -12, 12, 0, 16, { topColor: '#e0d5c1', swColor: '#d6c8b0', seColor: '#b0a088', hasLattice: true });
      // Ground floor awning (hisashi)
      c.drawCurvedJapaneseRoof(-16, 16, -14, 14, 16, 20, { eaveFlare: 2, orientation: 'sw' });
      // Second floor
      c.drawIsoBox(-11, 11, -10, 10, 20, 32, { topColor: '#e0d5c1', swColor: '#d6c8b0', seColor: '#b0a088', hasLattice: true });
      // Main upper curved roof
      c.drawCurvedJapaneseRoof(-14, 14, -13, 13, 32, 40, { eaveFlare: 3, orientation: 'sw' });
      // Stone lantern at entrance
      c.drawStoneLantern(16, 6, 0);
    }
  },
  {
    id: "b02_tudor_inn",
    label: "Chaya Tea House",
    doc: "Traditional Kyoto tea house (open wooden engawa verandas, red felt bench, tea kettle hearth, and lantern).",
    render: (c) => {
      c.drawGroundShadow(-18, 16, -15, 15);
      c.drawStonePaving(-16, 16, -14, 14);
      // Tea house main room
      c.drawIsoBox(-12, 12, -10, 10, 0, 16, { hasLattice: true });
      // Engawa veranda around building
      c.drawIsoBox(-16, 14, -14, 12, 0, 3, { topColor: '#8d6840', swColor: '#6c4c28', seColor: '#4a3218' });
      // Curved roof with deep eaves
      c.drawCurvedJapaneseRoof(-17, 17, -15, 15, 16, 26, { eaveFlare: 3, orientation: 'sw' });
      // Red outdoor tea bench
      const pB = c.toScreen(-6, 15, 0);
      for (let dx = -4; dx <= 4; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          c.setPixelHex(pB.sx + dx, pB.sy + dy, '#c92a2a');
        }
      }
      // Red parasol over bench
      const pP = c.toScreen(-6, 15, 10);
      c.setPixelHex(pP.sx, pP.sy, '#5c3a21');
      c.setPixelHex(pP.sx, pP.sy - 1, '#5c3a21');
      c.setPixelHex(pP.sx, pP.sy - 2, '#5c3a21');
      for (let dx = -5; dx <= 5; dx++) {
        c.setPixelHex(pP.sx + dx, pP.sy - 3, '#e03131');
      }
      c.drawStoneLantern(14, -8, 0);
    }
  },
  {
    id: "b03_blacksmith_forge",
    label: "Swordsmith Forge",
    doc: "Kyoto Katana swordsmith atelier (stone forge hearth, brick chimney, cooling water trough, anvil, and katana rack).",
    render: (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      // Forge workshop building
      c.drawIsoBox(-14, 8, -12, 10, 0, 18, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-16, 10, -14, 12, 18, 28, { eaveFlare: 2, orientation: 'sw' });
      // Stone chimney
      c.drawIsoBox(8, 14, -10, -4, 0, 32, { topColor: '#5c5f66', swColor: '#495057', seColor: '#343a40' });
      // Smoke puffs from chimney
      const pS = c.toScreen(11, -7, 33);
      c.setPixelHex(pS.sx, pS.sy - 1, '#adb5bd', 200);
      c.setPixelHex(pS.sx - 1, pS.sy - 3, '#ced4da', 180);
      c.setPixelHex(pS.sx + 1, pS.sy - 5, '#dee2e6', 150);
      // Cooling water basin
      c.drawIsoBox(4, 14, 4, 12, 0, 4, { topColor: '#339af0', swColor: '#5c5f66', seColor: '#495057' });
      // Anvil plinth
      const pA = c.toScreen(-4, 13, 0);
      c.setPixelHex(pA.sx, pA.sy, '#212529');
      c.setPixelHex(pA.sx, pA.sy - 1, '#495057');
    }
  },
  {
    id: "b04_windmill",
    label: "Suisha Watermill",
    doc: "Stream grain watermill with turning wooden wheel, grain chute, cedar mossy shingled roof, and flour bags.",
    render: (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-10, 14, -12, 12);
      // Mill house
      c.drawIsoBox(-10, 14, -10, 10, 0, 18, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-12, 16, -12, 12, 18, 28, { eaveFlare: 2, orientation: 'sw' });
      // Waterwheel on NW side
      c.drawWaterwheel(-14, 0, 0, 10);
      c.drawStoneLantern(14, 8, 0);
    }
  },
  {
    id: "b05_watermill",
    label: "Riverside Watermill",
    doc: "Riverside grain mill on stone pier foundation with double timber wheels and wooden sluice.",
    render: (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-12, 14, -12, 12);
      // Stone foundation
      c.drawIsoBox(-12, 12, -12, 12, 0, 6, { topColor: '#868e96', swColor: '#70777e', seColor: '#50565c' });
      // Mill structure
      c.drawIsoBox(-10, 10, -10, 10, 6, 22, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-13, 13, -13, 13, 22, 32, { eaveFlare: 3, orientation: 'sw' });
      // Dual waterwheels
      c.drawWaterwheel(-13, -4, 0, 8);
      c.drawWaterwheel(-13, 5, 0, 8);
    }
  },
  {
    id: "b06_bakery",
    label: "Wagashi Sweets Shop",
    doc: "Artisan confectionery shop with wagashi sweet boxes, festive red noren curtain, and tea bench.",
    render: (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      // Sweet shop building
      c.drawIsoBox(-12, 12, -10, 10, 0, 18, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-15, 15, -13, 13, 18, 28, { eaveFlare: 3, orientation: 'sw' });
      // Red Noren curtain at entrance
      const pN = c.toScreen(0, 11, 10);
      for (let dx = -5; dx <= 5; dx++) {
        c.setPixelHex(pN.sx + dx, pN.sy, '#e03131');
        c.setPixelHex(pN.sx + dx, pN.sy + 1, '#c92a2a');
        if (Math.abs(dx) % 3 === 0) c.setPixelHex(pN.sx + dx, pN.sy + 1, '#ffffff'); // mon crest
      }
      // Dango bench
      c.drawTatamiBench = (x, y) => {
        const p = c.toScreen(x, y, 0);
        for (let dx = -3; dx <= 3; dx++) c.setPixelHex(p.sx + dx, p.sy, '#c92a2a');
      };
      c.drawTatamiBench(12, 6);
      c.drawStoneLantern(14, -8, 0);
    }
  },
  {
    id: "b07_apothecary",
    label: "Kampo Herbal Shop",
    doc: "Traditional Eastern medicine apothecary with drying herb bundles, medicine jars, and brass mortar.",
    render: (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-12, 12, -10, 10, 0, 18, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-15, 15, -13, 13, 18, 28, { eaveFlare: 3, orientation: 'sw' });
      // Hanging herb bundles under eave
      const pH = c.toScreen(4, 12, 16);
      c.setPixelHex(pH.sx, pH.sy + 1, '#51cf66');
      c.setPixelHex(pH.sx + 2, pH.sy + 1, '#40c057');
      c.setPixelHex(pH.sx - 2, pH.sy + 1, '#2f9e44');
      // Ceramic medicine jars on display shelf
      c.drawIsoBox(8, 14, 4, 12, 0, 3, { topColor: '#e9ecef', swColor: '#ced4da', seColor: '#adb5bd' });
      c.drawStoneLantern(-12, 12, 0);
    }
  },
  {
    id: "b08_watchtower",
    label: "Hinomi Fire Watchtower",
    doc: "Tall Kyoto timber fire watchtower with bronze alarm bell, observation deck with curved hip roof, and ladder.",
    render: (c) => {
      c.drawGroundShadow(-12, 12, -12, 12);
      c.drawStonePaving(-10, 10, -10, 10);
      // 4 heavy timber corner stilts rising up
      const posts = [
        { x: -8, y: -8 }, { x: 8, y: -8 },
        { x: -8, y: 8 }, { x: 8, y: 8 }
      ];
      for (let z = 0; z <= 34; z++) {
        posts.forEach(p => {
          const pt = c.toScreen(p.x, p.y, z);
          c.setPixelHex(pt.sx, pt.sy, '#4a3220');
        });
        // Crossbeams at intervals
        if (z === 12 || z === 24 || z === 34) {
          c.drawIsoBox(-8, 8, -8, 8, z - 1, z, { topColor: '#8d6840', swColor: '#6c4c28', seColor: '#4a3218' });
        }
      }
      // Observation platform at z=34
      c.drawIsoBox(-10, 10, -10, 10, 34, 38, { topColor: '#8d6840', swColor: '#6c4c28', seColor: '#4a3218' });
      // Bronze fire alarm bell hanging in center
      const pBell = c.toScreen(0, 0, 40);
      c.setPixelHex(pBell.sx, pBell.sy, '#c29d38');
      c.setPixelHex(pBell.sx, pBell.sy + 1, '#9e7e28');
      // Roof over observation deck
      c.drawCurvedJapaneseRoof(-12, 12, -12, 12, 42, 50, { eaveFlare: 2, orientation: 'sw' });
    }
  },
  {
    id: "b09_chapel",
    label: "Buddhist Temple",
    doc: "Grand Buddhist temple sanctuary with double-tiered sweeping curved tile roof, incense burner, and stairs.",
    render: (c) => {
      c.drawGroundShadow(-18, 18, -16, 16);
      c.drawStonePaving(-16, 16, -14, 14);
      // Stone elevated podium
      c.drawIsoBox(-16, 16, -14, 14, 0, 5, { topColor: '#9aa0a6', swColor: '#7a8086', seColor: '#5a6066' });
      // First tier temple hall
      c.drawIsoBox(-13, 13, -11, 11, 5, 20, { hasLattice: true });
      // Lower sweeping roof
      c.drawCurvedJapaneseRoof(-17, 17, -15, 15, 20, 26, { eaveFlare: 4, orientation: 'sw' });
      // Upper sanctuary tier
      c.drawIsoBox(-9, 9, -7, 7, 26, 36, { hasLattice: true });
      // Grand upper curved roof
      c.drawCurvedJapaneseRoof(-14, 14, -12, 12, 36, 46, { eaveFlare: 4, orientation: 'sw' });
      // Courtyard bronze incense burner (kōro)
      const pK = c.toScreen(0, 15, 5);
      c.setPixelHex(pK.sx, pK.sy - 1, '#2b8a3e');
      c.setPixelHex(pK.sx, pK.sy - 2, '#20c997');
      // Stone lanterns
      c.drawStoneLantern(-14, 14, 5);
      c.drawStoneLantern(14, 14, 5);
    }
  },
  {
    id: "b10_wizard_tower",
    label: "Shinto Shrine",
    doc: "Vermilion lacquer Shinto sanctuary with sacred shimenawa rope, shide zig-zags, and vermilion torii gate.",
    render: (c) => {
      c.drawGroundShadow(-18, 18, -16, 16);
      c.drawStonePaving(-15, 15, -14, 14);
      // Shrine sanctuary in vermilion red
      c.drawIsoBox(-12, 12, -10, 8, 0, 18, {
        topColor: '#c92a2a', swColor: '#e03131', seColor: '#a61e1e', outlineColor: '#5c1010'
      });
      // Curved shrine roof with chigi finials
      c.drawCurvedJapaneseRoof(-15, 15, -13, 11, 18, 28, {
        roofLight: '#728ab8', roofMain: '#526894', roofShadow: '#384870', eaveFlare: 3, orientation: 'sw'
      });
      // Shinto Torii gate in foreground
      c.drawToriiGate(0, 14, 0, 12);
      // Sacred shimenawa rope under shrine eave
      const pS = c.toScreen(0, 8, 16);
      for (let dx = -4; dx <= 4; dx++) {
        c.setPixelHex(pS.sx + dx, pS.sy, '#f8f9fa');
      }
      c.drawStoneLantern(-12, 12, 0);
      c.drawStoneLantern(12, 12, 0);
    }
  },
  {
    id: "b11_carpenter_sawmill",
    label: "Miyadaiku Workshop",
    doc: "Master temple carpentry guildhall with giant cedar timber logs, mortise-and-tenon joints, and tool racks.",
    render: (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-14, 6, -10, 10, 0, 18, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-16, 8, -12, 12, 18, 28, { eaveFlare: 2, orientation: 'sw' });
      // Open timber log stack on right
      c.drawIsoBox(7, 14, -8, 8, 0, 8, { topColor: '#e599f7', topColor: '#d99b66', swColor: '#b87948', seColor: '#8a532d' });
      c.drawStoneLantern(14, 12, 0);
    }
  },
  {
    id: "b12_general_store",
    label: "Merchant Machiya",
    doc: "Grand double-front merchant townhouse with large hanging paper lantern, display goods crates, and noren curtains.",
    render: (c) => {
      c.drawGroundShadow(-18, 18, -15, 15);
      c.drawStonePaving(-16, 16, -13, 13);
      // Double width 2-story machiya
      c.drawIsoBox(-15, 15, -11, 11, 0, 16, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-17, 17, -13, 13, 16, 22, { eaveFlare: 2, orientation: 'sw' });
      c.drawIsoBox(-13, 13, -9, 9, 22, 34, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-16, 16, -12, 12, 34, 42, { eaveFlare: 3, orientation: 'sw' });
      // Large hanging paper lantern (Chōchin)
      const pL = c.toScreen(0, 12, 14);
      c.setPixelHex(pL.sx, pL.sy, '#ff6b6b');
      c.setPixelHex(pL.sx, pL.sy + 1, '#f03e3e');
      c.setPixelHex(pL.sx - 1, pL.sy, '#ff8787');
      c.setPixelHex(pL.sx + 1, pL.sy, '#c92a2a');
      // Goods crates on porch
      c.drawIsoBox(10, 15, 8, 13, 0, 5, { topColor: '#c4976c', swColor: '#a1784f', seColor: '#7a5530' });
    }
  },
  {
    id: "b13_barn_silo",
    label: "Kura Rice Storehouse",
    doc: "Traditional fireproof storehouse with brilliant white earthen walls, black lacquer base, and heavy barred doors.",
    render: (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      // Black lacquer foundation base (namako wall)
      c.drawIsoBox(-13, 13, -11, 11, 0, 6, { topColor: '#343a40', swColor: '#212529', seColor: '#141517' });
      // White thick earthen plaster walls
      c.drawIsoBox(-12, 12, -10, 10, 6, 26, { topColor: '#f8f9fa', swColor: '#e9ecef', seColor: '#ced4da', outlineColor: '#343a40' });
      // Heavy curved slate tile roof
      c.drawCurvedJapaneseRoof(-15, 15, -13, 13, 26, 36, { eaveFlare: 3, orientation: 'sw' });
      // Heavy black iron double doors
      const pD = c.toScreen(0, 10, 6);
      for (let dx = -3; dx <= 3; dx++) {
        for (let dh = 0; dh <= 8; dh++) {
          c.setPixelHex(pD.sx + dx, pD.sy - dh, '#212529');
        }
      }
      c.drawStoneLantern(14, 8, 0);
    }
  },
  {
    id: "b14_town_hall",
    label: "Nishiki Hall & Belltower",
    doc: "Grand civic pavilion with soaring double-tiered roof, covered colonnade, and ceremonial bronze bell.",
    render: (c) => {
      c.drawGroundShadow(-18, 18, -16, 16);
      c.drawStonePaving(-16, 16, -14, 14);
      // Base hall
      c.drawIsoBox(-15, 15, -12, 12, 0, 18, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-18, 18, -15, 15, 18, 25, { eaveFlare: 3, orientation: 'sw' });
      // Central belltower
      c.drawIsoBox(-7, 7, -7, 7, 25, 40, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-10, 10, -10, 10, 40, 48, { eaveFlare: 3, orientation: 'sw' });
      // Golden finial spire
      const pS = c.toScreen(0, 0, 49);
      c.setPixelHex(pS.sx, pS.sy, '#e2b448');
      c.setPixelHex(pS.sx, pS.sy - 1, '#f8d868');
      c.drawStoneLantern(-14, 14, 0);
      c.drawStoneLantern(14, 14, 0);
    }
  },
  {
    id: "b15_library_scholar",
    label: "Monastic Archive",
    doc: "Buddhist scriptural archive with paper shoji clerestory windows, scroll cabinets, and zen rock garden.",
    render: (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-13, 13, -11, 11, 0, 20, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-16, 16, -14, 14, 20, 30, { eaveFlare: 3, orientation: 'sw' });
      // Small zen gravel plot on SE corner
      c.drawIsoBox(6, 14, 6, 14, 0, 2, { topColor: '#f1f3f5', swColor: '#dee2e6', seColor: '#ced4da' });
      // Garden stone in gravel
      const pR = c.toScreen(10, 10, 2);
      c.setPixelHex(pR.sx, pR.sy, '#495057');
      c.drawStoneLantern(-12, 12, 0);
    }
  },
  {
    id: "b16_alchemist_workshop",
    label: "Chōchin Lantern Workshop",
    doc: "Artisan workshop with hanging red, white, and gold paper lanterns, bamboo frame splitters, and paint vats.",
    render: (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-12, 12, -10, 10, 0, 16, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-15, 15, -13, 13, 16, 26, { eaveFlare: 3, orientation: 'sw' });
      // Multiple colorful paper lanterns hanging under front eave
      const lanternCols = ['#ff6b6b', '#ffd43b', '#f8f9fa', '#ff6b6b'];
      lanternCols.forEach((col, i) => {
        const pL = c.toScreen(-6 + i * 4, 11, 14);
        c.setPixelHex(pL.sx, pL.sy, col);
        c.setPixelHex(pL.sx, pL.sy + 1, col);
      });
      c.drawStoneLantern(14, 8, 0);
    }
  },
  {
    id: "b17_twin_gatehouse",
    label: "Sanmon Temple Gate",
    doc: "Two-story monumental temple gatehouse with open central archway spanning path and sweeping gables.",
    render: (c) => {
      c.drawGroundShadow(-18, 18, -14, 14);
      c.drawStonePaving(-16, 16, -12, 12);
      // Left and right massive gate pillars
      c.drawIsoBox(-14, -4, -10, 10, 0, 18, { hasLattice: true });
      c.drawIsoBox(4, 14, -10, 10, 0, 18, { hasLattice: true });
      // Central open walkway between -4 and 4
      // Lower roof spanning both
      c.drawCurvedJapaneseRoof(-16, 16, -12, 12, 18, 24, { eaveFlare: 3, orientation: 'sw' });
      // Upper gallery tier
      c.drawIsoBox(-11, 11, -8, 8, 24, 34, { hasLattice: true });
      // Grand upper roof
      c.drawCurvedJapaneseRoof(-14, 14, -11, 11, 34, 44, { eaveFlare: 4, orientation: 'sw' });
      c.drawStoneLantern(-15, 12, 0);
      c.drawStoneLantern(15, 12, 0);
    }
  },
  {
    id: "b18_greenhouse_orangery",
    label: "Bonsai & Zen Pavilion",
    doc: "Open-sided tea pavilion overlooking raked white gravel zen rock garden, stone basin, and manicured pine.",
    render: (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      // Open tea pavilion on left
      c.drawIsoBox(-14, -2, -10, 10, 0, 16, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-16, 0, -12, 12, 16, 25, { eaveFlare: 2, orientation: 'sw' });
      // Raked zen rock garden on right
      c.drawIsoBox(1, 14, -8, 8, 0, 2, { topColor: '#f8f9fa', swColor: '#e9ecef', seColor: '#dee2e6' });
      // Bonsai Pine tree
      c.drawJapaneseTree(8, 0, 2, 'pine');
      c.drawStoneLantern(14, 12, 0);
    }
  },
  {
    id: "b19_lighthouse_dock",
    label: "Five-Story Pagoda",
    doc: "Symbolic five-tiered Buddhist pagoda with five sweeping curved roofs and golden finial spire (Gojūnotō).",
    render: (c) => {
      c.drawGroundShadow(-16, 16, -16, 16);
      c.drawStonePaving(-14, 14, -14, 14);
      // Tier 1
      c.drawIsoBox(-12, 12, -12, 12, 0, 12, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-15, 15, -15, 15, 12, 17, { eaveFlare: 3, orientation: 'sw' });
      // Tier 2
      c.drawIsoBox(-10, 10, -10, 10, 17, 26, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-13, 13, -13, 13, 26, 31, { eaveFlare: 3, orientation: 'sw' });
      // Tier 3
      c.drawIsoBox(-8, 8, -8, 8, 31, 39, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-11, 11, -11, 11, 39, 44, { eaveFlare: 3, orientation: 'sw' });
      // Tier 4
      c.drawIsoBox(-6, 6, -6, 6, 44, 51, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-9, 9, -9, 9, 51, 56, { eaveFlare: 3, orientation: 'sw' });
      // Tier 5
      c.drawIsoBox(-4, 4, -4, 4, 56, 62, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-7, 7, -7, 7, 62, 67, { eaveFlare: 3, orientation: 'sw' });
      // Golden finial spire (Sōrin)
      const pS = c.toScreen(0, 0, 68);
      for (let dh = 0; dh <= 6; dh++) {
        c.setPixelHex(pS.sx, pS.sy - dh, '#e2b448');
      }
      c.drawJapaneseTree(14, 10, 0, 'cherry');
    }
  },
  {
    id: "b20_noble_manor",
    label: "Samurai Residence",
    doc: "Lordly samurai estate with plastered perimeter wall, tiled nagayamon gatehouse, and pine courtyard.",
    render: (c) => {
      c.drawGroundShadow(-18, 18, -16, 16);
      c.drawStonePaving(-16, 16, -14, 14);
      // Main lord residence building
      c.drawIsoBox(-15, 10, -12, 4, 0, 18, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-17, 12, -14, 6, 18, 28, { eaveFlare: 3, orientation: 'sw' });
      // Enclosed courtyard wall with tile cap
      c.drawIsoBox(-15, 15, 10, 13, 0, 8, { topColor: '#343a40', swColor: '#f8f9fa', seColor: '#dee2e6' });
      // Gatehouse opening
      // Pine garden in courtyard
      c.drawJapaneseTree(6, 6, 0, 'pine');
      c.drawStoneLantern(-12, 12, 0);
    }
  }
];

// Add procedural definitions for b21 to b56
for (let i = 21; i <= 56; i++) {
  const isSW = (i % 2 === 1);
  const orient = isSW ? 'sw' : 'se';
  const orientLabel = isSW ? '(SW)' : '(SE)';
  const idStr = `b${i < 10 ? '0' + i : i}`;

  let label, doc, renderFunc;

  if (i === 21 || i === 22) {
    label = `Yasaka Pagoda ${orientLabel}`;
    doc = `Three-tiered traditional Japanese cedar pagoda with sweeping shingled eaves, verandas, and bronze spire facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -16, 16);
      c.drawStonePaving(-14, 14, -14, 14);
      c.drawIsoBox(-11, 11, -11, 11, 0, 14, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-14, 14, -14, 14, 14, 20, { eaveFlare: 3, orientation: orient });
      c.drawIsoBox(-9, 9, -9, 9, 20, 32, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-12, 12, -12, 12, 32, 38, { eaveFlare: 3, orientation: orient });
      c.drawIsoBox(-7, 7, -7, 7, 38, 48, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-10, 10, -10, 10, 48, 55, { eaveFlare: 3, orientation: orient });
      const pS = c.toScreen(0, 0, 56);
      for (let dh = 0; dh <= 4; dh++) c.setPixelHex(pS.sx, pS.sy - dh, '#e2b448');
      c.drawJapaneseTree(14, 10, 0, isSW ? 'cherry' : 'maple');
      c.drawStoneLantern(-12, 12, 0);
    };
  } else if (i === 23 || i === 24) {
    label = `Courtyard Machiya ${orientLabel}`;
    doc = `L-shaped residential machiya townhouse with private tsuboniwa courtyard garden facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-13, 8, -11, 10, 0, 18, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-15, 10, -13, 12, 18, 28, { eaveFlare: 2, orientation: orient });
      c.drawJapaneseTree(12, 2, 0, 'pine');
      c.drawStoneLantern(14, 12, 0);
    };
  } else if (i === 25 || i === 26) {
    label = `Riverside Boat Dock ${orientLabel}`;
    doc = `Timber river mooring quay with roofed Takasebune cargo boat shed facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-12, 14, -12, 12);
      c.drawIsoBox(-12, 4, -10, 10, 0, 16, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-14, 6, -12, 12, 16, 24, { eaveFlare: 2, orientation: orient });
      // Moored wooden boat
      c.drawIsoBox(6, 15, -4, 10, 0, 4, { topColor: '#8d6840', swColor: '#6c4c28', seColor: '#4a3218' });
      c.drawStoneLantern(12, -10, 0);
    };
  } else if (i === 27 || i === 28) {
    label = `Kiyomizu Potter Studio ${orientLabel}`;
    doc = `Kyoto ceramic pottery studio with display shelves of glazed matcha tea bowls and vases facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-13, 10, -10, 10, 0, 18, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-15, 12, -12, 12, 18, 27, { eaveFlare: 2, orientation: orient });
      // Pottery jars
      c.drawIsoBox(10, 15, 4, 11, 0, 5, { topColor: '#ced4da', swColor: '#adb5bd', seColor: '#868e96' });
      c.drawStoneLantern(14, -8, 0);
    };
  } else if (i === 29 || i === 30) {
    label = `Tea Master Pavilion ${orientLabel}`;
    doc = `Sukiya-style refined tea pavilion with bamboo water spout, stepping stones, and zen garden facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-12, 6, -8, 8, 0, 16, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-14, 8, -10, 10, 16, 25, { eaveFlare: 3, orientation: orient });
      c.drawJapaneseTree(12, 4, 0, 'pine');
      c.drawStoneLantern(14, 12, 0);
    };
  } else if (i === 31 || i === 32) {
    label = `Mountain Guard Station ${orientLabel}`;
    doc = `Timber sekisho barrier gatehouse guarding the mountain road with observation deck facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-14, 14, -10, 10, 0, 18, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-16, 16, -12, 12, 18, 28, { eaveFlare: 3, orientation: orient });
      // Lookout tower
      c.drawIsoBox(-6, 6, -6, 6, 28, 38, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-8, 8, -8, 8, 38, 44, { eaveFlare: 2, orientation: orient });
      c.drawStoneLantern(14, 12, 0);
    };
  } else if (i === 33 || i === 34) {
    label = `Kitayama Timber Yard ${orientLabel}`;
    doc = `High-grade Kitayama cedar log storage yard with peeling sheds and stacked aromatic timber poles facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-14, 2, -10, 10, 0, 16, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-16, 4, -12, 12, 16, 25, { eaveFlare: 2, orientation: orient });
      // Stacked cedar poles
      c.drawIsoBox(5, 14, -8, 8, 0, 8, { topColor: '#e9a066', swColor: '#b87948', seColor: '#8a532d' });
      c.drawStoneLantern(14, 12, 0);
    };
  } else if (i === 35 || i === 36) {
    label = `Yakitori & Izakaya ${orientLabel}`;
    doc = `Cozy Kyoto tavern with red glowing paper lanterns, smoking grill, and cedar sake casks facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-13, 13, -10, 10, 0, 18, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-15, 15, -12, 12, 18, 27, { eaveFlare: 2, orientation: orient });
      // Hanging red lanterns
      const pL1 = c.toScreen(-4, 11, 14);
      c.setPixelHex(pL1.sx, pL1.sy, '#ff6b6b');
      const pL2 = c.toScreen(4, 11, 14);
      c.setPixelHex(pL2.sx, pL2.sy, '#ff6b6b');
      c.drawSakeBarrels(12, 6, 0);
      c.drawStoneLantern(-12, 12, 0);
    };
  } else if (i === 37 || i === 38) {
    label = `Riverboat Slipway ${orientLabel}`;
    doc = `Riverboat construction slipway with wooden river barge under construction on timber cribbing facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-14, 0, -10, 10, 0, 16, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-16, 2, -12, 12, 16, 25, { eaveFlare: 2, orientation: orient });
      // Boat hull on timbers
      c.drawIsoBox(2, 14, -6, 8, 0, 6, { topColor: '#a67c52', swColor: '#8d6840', seColor: '#6c4c28' });
      c.drawStoneLantern(14, 12, 0);
    };
  } else if (i === 39 || i === 40) {
    label = `Ryokan Inn ${orientLabel}`;
    doc = `Luxury traditional Kyoto hot-spring inn with sliding shoji screens, verandas, and pine garden facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-18, 18, -15, 15);
      c.drawStonePaving(-16, 16, -13, 13);
      c.drawIsoBox(-15, 15, -11, 11, 0, 18, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-17, 17, -13, 13, 18, 28, { eaveFlare: 3, orientation: orient });
      c.drawJapaneseTree(14, 8, 0, 'cherry');
      c.drawStoneLantern(-14, 12, 0);
    };
  } else if (i === 41 || i === 42) {
    label = `Noborigama Kiln ${orientLabel}`;
    doc = `Stepped climbing multi-chamber pottery kiln on earthen slope with open timber firing shed facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      // Stepped brick kiln chambers
      c.drawIsoBox(-14, -4, -8, 8, 0, 14, { topColor: '#d9480f', swColor: '#c92a2a', seColor: '#a61e1e' });
      c.drawIsoBox(-4, 6, -8, 8, 4, 18, { topColor: '#d9480f', swColor: '#c92a2a', seColor: '#a61e1e' });
      c.drawIsoBox(6, 14, -8, 8, 8, 22, { topColor: '#d9480f', swColor: '#c92a2a', seColor: '#a61e1e' });
      c.drawCurvedJapaneseRoof(-15, 15, -10, 10, 22, 28, { eaveFlare: 2, orientation: orient });
      c.drawStoneLantern(14, 12, 0);
    };
  } else if (i === 43 || i === 44) {
    label = `Thatched Minka ${orientLabel}`;
    doc = `Rustic Kyoto countryside farmhouse with steep kayabuki thatch roof and drying grain shelves facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-12, 12, -10, 10, 0, 14, { hasLattice: true });
      // Golden thatch roof
      c.drawCurvedJapaneseRoof(-15, 15, -13, 13, 14, 28, {
        roofLight: '#c9a868', roofMain: '#ab8c54', roofShadow: '#8a7042', roofDark: '#6e5630',
        eaveFlare: 3, orientation: orient
      });
      c.drawJapaneseTree(14, 8, 0, 'maple');
      c.drawStoneLantern(-12, 12, 0);
    };
  } else if (i === 45 || i === 46) {
    label = `Tokei Bell Tower ${orientLabel}`;
    doc = `Classical timber bell tower housing monumental bronze temple bell with swinging wooden log facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-12, 12, -10, 10, 0, 20, { hasLattice: true });
      // Hanging giant bell inside
      const pBell = c.toScreen(0, 0, 12);
      c.setPixelHex(pBell.sx, pBell.sy, '#4d7c68');
      c.setPixelHex(pBell.sx, pBell.sy + 1, '#365c4c');
      c.drawCurvedJapaneseRoof(-15, 15, -13, 13, 20, 30, { eaveFlare: 3, orientation: orient });
      c.drawStoneLantern(14, 12, 0);
    };
  } else if (i === 47 || i === 48) {
    label = `Sake Brewery ${orientLabel}`;
    doc = `Grand cedar sake brewery with green sugidama cedar ball, giant wooden brewing barrels, and white walls facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-18, 18, -15, 15);
      c.drawStonePaving(-16, 16, -13, 13);
      // Brewery building with white plaster walls
      c.drawIsoBox(-14, 14, -11, 11, 0, 20, {
        topColor: '#f8f9fa', swColor: '#e9ecef', seColor: '#ced4da', hasLattice: true
      });
      c.drawCurvedJapaneseRoof(-17, 17, -13, 13, 20, 30, { eaveFlare: 3, orientation: orient });
      // Green sugidama cedar ball over entrance
      const pBall = c.toScreen(0, 11, 16);
      c.setPixelHex(pBall.sx, pBall.sy, '#2b8a3e');
      c.setPixelHex(pBall.sx, pBall.sy + 1, '#2f9e44');
      // Stack of sake barrels
      c.drawSakeBarrels(12, 4, 0);
      c.drawStoneLantern(-14, 12, 0);
    };
  } else if (i === 49 || i === 50) {
    label = `Noh Theater Stage ${orientLabel}`;
    doc = `Classical timber Noh performance stage with cedar pillars, gabled roof, and polished cypress floor facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      // Open stage platform
      c.drawIsoBox(-12, 12, -10, 10, 0, 6, { topColor: '#e0c598', swColor: '#b89968', seColor: '#8a6e42' });
      // 4 corner pillars
      const pillars = [{ x: -11, y: -9 }, { x: 11, y: -9 }, { x: -11, y: 9 }, { x: 11, y: 9 }];
      pillars.forEach(p => {
        for (let z = 6; z <= 22; z++) {
          const pt = c.toScreen(p.x, p.y, z);
          c.setPixelHex(pt.sx, pt.sy, '#5c3a21');
        }
      });
      c.drawCurvedJapaneseRoof(-14, 14, -12, 12, 22, 32, { eaveFlare: 3, orientation: orient });
      c.drawStoneLantern(14, 12, 0);
    };
  } else if (i === 51 || i === 52) {
    label = `Tofu & Soba Workshop ${orientLabel}`;
    doc = `Kyoto artisan tofu and soba atelier with clear water basin, soybean mill, and drying noodle racks facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-13, 10, -10, 10, 0, 18, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-15, 12, -12, 12, 18, 27, { eaveFlare: 2, orientation: orient });
      // Water fountain basin
      c.drawIsoBox(10, 15, 4, 11, 0, 4, { topColor: '#4dabf7', swColor: '#70777e', seColor: '#50565c' });
      c.drawStoneLantern(14, -8, 0);
    };
  } else if (i === 53 || i === 54) {
    label = `Nishijin Weaving Mill ${orientLabel}`;
    doc = `Traditional Nishijin silk weaving workshop with wooden looms, colorful dyed silk thread spools, and fabric poles facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-14, 12, -10, 10, 0, 18, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-16, 14, -12, 12, 18, 28, { eaveFlare: 3, orientation: orient });
      // Hanging dyed silk banners (Indigo & Gold)
      const pS1 = c.toScreen(-4, 11, 12);
      c.setPixelHex(pS1.sx, pS1.sy, '#1c7ed6');
      c.setPixelHex(pS1.sx, pS1.sy + 1, '#1864ab');
      const pS2 = c.toScreen(4, 11, 12);
      c.setPixelHex(pS2.sx, pS2.sy, '#f59f00');
      c.setPixelHex(pS2.sx, pS2.sy + 1, '#e67700');
      c.drawStoneLantern(14, 12, 0);
    };
  } else { // 55, 56
    label = `Washi Paper Mill ${orientLabel}`;
    doc = `Traditional handmade washi paper mill with bamboo screen slurry vats and sun-drying wooden boards facing ${isSW ? 'southwest' : 'southeast'}.`;
    renderFunc = (c) => {
      c.drawGroundShadow(-16, 16, -14, 14);
      c.drawStonePaving(-14, 14, -12, 12);
      c.drawIsoBox(-14, 6, -10, 10, 0, 16, { hasLattice: true });
      c.drawCurvedJapaneseRoof(-16, 8, -12, 12, 16, 26, { eaveFlare: 2, orientation: orient });
      // White paper drying boards tilted in sun
      c.drawIsoBox(7, 14, -6, 8, 0, 10, { topColor: '#ffffff', swColor: '#f1f3f5', seColor: '#dee2e6' });
      c.drawStoneLantern(14, 12, 0);
    };
  }

  // Construct full building metadata
  const fullId = idStr + "_" + label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

  BUILDINGS.push({
    id: fullId, // wait, we must match the exact existing app tile ID!
    targetId: null, // will match below
    label,
    doc,
    render: renderFunc
  });
}

// Map the generated items to the exact 56 existing tile IDs
const fsOrig = fs.readFileSync('./src/studioEngine.js', 'utf8');
const jsonMatch = fsOrig.slice(fsOrig.indexOf('const TILES_DATA ='), fsOrig.indexOf('const TILES_DATA =') + 200000)
  .match(/const TILES_DATA\s*=\s*(\[[\s\S]*?\]);\s*(?:const|let|var|function)/);
let tiles;
if (jsonMatch) tiles = JSON.parse(jsonMatch[1]);
else {
  const sub = fsOrig.slice(fsOrig.indexOf('const TILES_DATA ='));
  tiles = eval(sub.slice('const TILES_DATA ='.length, sub.indexOf('];') + 1));
}
const origBuildings = tiles.filter(t => t.category === 'building');
console.log('Original buildings count in studioEngine.js:', origBuildings.length);

if (origBuildings.length !== 56) {
  throw new Error(`Expected 56 building tiles, found ${origBuildings.length}`);
}

const resultTiles = {};
const mappingList = [];

for (let idx = 0; idx < 56; idx++) {
  const orig = origBuildings[idx];
  const item = BUILDINGS[idx];
  console.log(`Rendering [${idx + 1}/56]: ${orig.id} -> "${item.label}"`);

  const canvas = new PixelCanvas(128, 128);
  item.render(canvas);

  const dataUri = canvas.toDataUri();
  resultTiles[orig.id] = {
    id: orig.id,
    label: item.label,
    doc: item.doc,
    dataUri: dataUri
  };

  mappingList.push({
    index: idx + 1,
    id: orig.id,
    oldLabel: orig.label,
    newLabel: item.label,
    doc: item.doc
  });
}

fs.writeFileSync('/tmp/kyoto_tiles_out.json', JSON.stringify({
  resultTiles,
  mappingList
}, null, 2));

console.log('Generated all 56 Kyoto building tiles successfully!');
