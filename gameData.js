// ============================================================================
// DONNÉES DU JEU - Personnages, Anomalies, Quêtes, etc.
// ============================================================================

const CHARACTERS = {
  CHASSEUR: {
    name: "Le Chasseur",
    pvMax: 6,
    role: "Harceleur – Quêtes – Combat à distance",
    concept: "Spécialiste du contrôle spatial et de la pression indirecte.",
    skills: [
      "Peut attaquer : Territoires neutres, Joueurs adverses, Monstres de quête à une distance d'un biome",
      "Ne subit aucun dégât de riposte lors d'une attaque à distance",
      "+1 permanent lors des attaques contre les monstres de quête"
    ],
    style: "Tactique, opportuniste, faible en défense directe, extrêmement efficace pour générer des PDV via les quêtes.",
    questBonus: 1,
    noCounterDamage: true
  },
  MARCHAND: {
    name: "Le Marchand",
    pvMax: 6,
    role: "Économie – Monopoles – Fin de partie",
    concept: "Transforme l'or en levier stratégique et réduit l'impact du hasard.",
    skills: [
      "Gagne +4 or : en début de partie, à chaque passage par la case Départ",
      "Peut acheter des territoires neutres ou adverses contre de l'or (sans jet)",
      "Gagne +1 PDV supplémentaire par monopole de ressources"
    ],
    style: "Gestionnaire, sécurisant, extrêmement dangereux s'il n'est pas contenu."
  },
  HOMME_BETE: {
    name: "L'Homme-bête",
    pvMax: 10,
    role: "Berserker – Combat prolongé",
    concept: "Convertit sa vitalité en puissance brute.",
    skills: [
      "Peut augmenter son jet d'attaque en sacrifiant ses propres PV",
      "Se soigne jusqu'à 2 PV lorsqu'il réussit une attaque",
      "Inflige 1 dégât de riposte lorsqu'il est attaqué par un joueur adverse"
    ],
    style: "Agressif, résilient, très difficile à éliminer seul.",
    counterDamage: 1
  },
  CHEVALIER: {
    name: "Le Chevalier",
    pvMax: 10,
    role: "Conquête – Contrôle de carte",
    concept: "Chaque victoire militaire devient une expansion durable.",
    skills: [
      "Lors d'une attaque réussie contre un territoire adverse : → obtient directement le territoire",
      "+1 lors des attaques de territoires neutres",
      "+1 PDV supplémentaire par territoire lorsqu'il possède tous ceux d'un même biome"
    ],
    style: "Expansionniste, dominateur, puissant sur la durée."
  },
  VICAIRE: {
    name: "Le Vicaire",
    pvMax: 8,
    role: "Support – Optimisation – Contrôle indirect",
    concept: "Manipule la chance et stabilise les situations critiques.",
    skills: [
      "Peut relancer un dé de statistique en sacrifiant 1 ressource",
      "Peut appliquer une bénédiction à lui-même ou à un adversaire pour 2 ressources - Recharge : passage par la case Départ",
      "+1 PDV supplémentaire par quête accomplie"
    ],
    style: "Flexible, diplomatique, extrêmement fort en optimisation."
  },
  HERETIQUE: {
    name: "L'Hérétique",
    pvMax: 8,
    role: "Sabotage – Malédictions – Assassinat",
    concept: "Affaiblit avant d'achever.",
    skills: [
      "Choisit librement la statistique lors d'une attaque contre un joueur",
      "Peut infliger une malédiction en sacrifiant 3 PV - Recharge : passage par Départ",
      "Vole +1 PDV supplémentaire lorsqu'il tue un joueur maudit"
    ],
    style: "Cruel, calculateur, extrêmement punitif en duel.",
    chooseStat: true,
    killBonus: 1
  },
};

const ANOMALIES = ["Soignez 1 [Point de vie].","Soignez 2 [Point de vie].","Soignez 3 [Point de vie].","Soignez 4 [Point de vie].","Soignez 5 [Point de vie].","Soignez 6 [Point de vie].","Soignez 7 [Point de vie].","Soignez 8 [Point de vie].","Soignez 9 [Point de vie].","Perdez 1 [Point de vie].","Perdez 2 [Point de vie].","Perdez 3 [Point de vie].","Perdez 4 [Point de vie].","Perdez 5 [Point de vie].","Perdez 6 [Point de vie].","Perdez 7 [Point de vie].","Perdez 8 [Point de vie].","Perdez 9 [Point de vie].","Avancez de 1 [Case].","Avancez de 2 [Case].","Avancez de 3 [Case].","Avancez de 4 [Case].","Avancez de 5 [Case].","Avancez de 6 [Case].","Avancez de 7 [Case].","Avancez de 8 [Case].","Avancez de 9 [Case].","Reculez de 1 [Case].","Reculez de 2 [Case].","Reculez de 3 [Case].","Reculez de 4 [Case].","Reculez de 5 [Case].","Reculez de 6 [Case].","Reculez de 7 [Case].","Reculez de 8 [Case].","Reculez de 9 [Case].","Obtenez [Bénédiction] de [Endurance].","Obtenez [Bénédiction] de [Force].","Obtenez [Bénédiction] de [Agilité].","Obtenez [Bénédiction] de [Perception].","Obtenez [Bénédiction] de [Sagesse].","Obtenez [Bénédiction] de [Intelligence].","Obtenez [Malédiction] de [Endurance].","Obtenez [Malédiction] de [Force].","Obtenez [Malédiction] de [Agilité].","Obtenez [Malédiction] de [Perception].","Obtenez [Malédiction] de [Sagesse].","Obtenez [Malédiction] de [Intelligence].","Obtenez l'objet [Clefs de la prison].","Allez en [Prison].","Obtenez l'objet [Clefs de la prison].","Allez en [Prison].","Obtenez l'objet [Clefs de la prison].","Allez en [Prison].","Gagnez 8 [Pièce d'Or].","Gagnez 4 [Pièce d'Or].","Gagnez 6 [Ecorce Cuivrée].","Gagnez 3 [Ecorce Cuivrée].","Gagnez 4 [Sable Argenté].","Gagnez 2 [Sable Argenté].","Gagnez 2 [Roche Obsidienne].","Gagnez 1 [Roche Obsidienne].","Perdez 8 [Pièce d'Or].","Perdez 4 [Pièce d'Or].","Perdez 6 [Ecorce Cuivrée].","Perdez 3 [Ecorce Cuivrée].","Perdez 4 [Sable Argenté].","Perdez 2 [Sable Argenté].","Perdez 2 [Roche Obsidienne].","Perdez 1 [Roche Obsidienne]."];

const QUETES = ["Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 6 en [Endurance] pour gagner 3 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 6 en [Force] pour gagner 3 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 6 en [Agilité] pour gagner 3 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 6 en [Perception] pour gagner 3 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 6 en [Sagesse] pour gagner 3 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 6 en [Intelligence] pour gagner 3 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 8 en [Endurance] pour gagner 4 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 8 en [Force] pour gagner 4 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 8 en [Agilité] pour gagner 4 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 8 en [Perception] pour gagner 4 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 8 en [Sagesse] pour gagner 4 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 8 en [Intelligence] pour gagner 4 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 10 en [Endurance] pour gagner 5 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 10 en [Force] pour gagner 5 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 10 en [Agilité] pour gagner 5 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 10 en [Perception] pour gagner 5 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 10 en [Sagesse] pour gagner 5 [Point de victoire].","Dans le territoire [Forêt aux arbres Cuivrés], éliminer la créature de difficulté 10 en [Intelligence] pour gagner 5 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 6 en [Endurance] pour gagner 3 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 6 en [Force] pour gagner 3 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 6 en [Agilité] pour gagner 3 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 6 en [Perception] pour gagner 3 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 6 en [Sagesse] pour gagner 3 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 6 en [Intelligence] pour gagner 3 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 8 en [Endurance] pour gagner 4 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 8 en [Force] pour gagner 4 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 8 en [Agilité] pour gagner 4 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 8 en [Perception] pour gagner 4 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 8 en [Sagesse] pour gagner 4 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 8 en [Intelligence] pour gagner 4 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 10 en [Endurance] pour gagner 5 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 10 en [Force] pour gagner 5 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 10 en [Agilité] pour gagner 5 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 10 en [Perception] pour gagner 5 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 10 en [Sagesse] pour gagner 5 [Point de victoire].","Dans le territoire [Désert aux sables Argentés], éliminer la créature de difficulté 10 en [Intelligence] pour gagner 5 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 6 en [Endurance] pour gagner 3 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 6 en [Force] pour gagner 3 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 6 en [Agilité] pour gagner 3 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 6 en [Perception] pour gagner 3 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 6 en [Sagesse] pour gagner 3 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 6 en [Intelligence] pour gagner 3 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 8 en [Endurance] pour gagner 4 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 8 en [Force] pour gagner 4 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 8 en [Agilité] pour gagner 4 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 8 en [Perception] pour gagner 4 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 8 en [Sagesse] pour gagner 4 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 8 en [Intelligence] pour gagner 4 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 10 en [Endurance] pour gagner 5 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 10 en [Force] pour gagner 5 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 10 en [Agilité] pour gagner 5 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 10 en [Perception] pour gagner 5 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 10 en [Sagesse] pour gagner 5 [Point de victoire].","Dans le territoire [Montagne aux roches Obsdiennes], éliminer la créature de difficulté 10 en [Intelligence] pour gagner 5 [Point de victoire].","Echanger 8 [Pièce d'Or] contre 2 [Point de victoire].","Echanger 4 [Pièce d'Or] contre 1 [Point de victoire].","Echanger 6 [Ecorce Cuivrée] contre 2 [Point de victoire].","Echanger 3 [Ecorce Cuivrée] contre 1 [Point de victoire].","Echanger 4 [Sable Argenté] contre 2 [Point de victoire].","Echanger 2 [Sable Argenté] contre 1 [Point de victoire].","Echanger 2 [Roche Obsidienne] contre 2 [Point de victoire].","Echanger 1 [Roche Obsidienne] contre 1 [Point de victoire].","Echanger 8 [Pièce d'Or] contre 2 [Point de victoire].","Echanger 4 [Pièce d'Or] contre 1 [Point de victoire].","Echanger 6 [Ecorce Cuivrée] contre 2 [Point de victoire].","Echanger 3 [Ecorce Cuivrée] contre 1 [Point de victoire].","Echanger 4 [Sable Argenté] contre 2 [Point de victoire].","Echanger 2 [Sable Argenté] contre 1 [Point de victoire].","Echanger 2 [Roche Obsidienne] contre 2 [Point de victoire].","Echanger 1 [Roche Obsidienne] contre 1 [Point de victoire]."];

const STATISTIQUES = ["Endurance","Force","Vitesse","Perception","Sagesse","Intelligence"];

const STAT_NAMES = {
  endurance: "Endurance",
  force: "Force",
  vitesse: "Vitesse",
  perception: "Perception",
  sagesse: "Sagesse",
  intelligence: "Intelligence"
};

const STAT_MAPPING = {
  "Endurance": "endurance",
  "Force": "force",
  "Agilité": "vitesse",
  "Perception": "perception",
  "Sagesse": "sagesse",
  "Intelligence": "intelligence"
};

const RESOURCE_MAPPING = {
  "Pièce d'Or": { key: "or", displayName: "Pièces d'Or" },
  "Ecorce Cuivrée": { key: "cuivre", displayName: "Ecorce Cuivrée" },
  "Sable Argenté": { key: "argent", displayName: "Sable Argenté" },
  "Roche Obsidienne": { key: "obsidienne", displayName: "Roche Obsidienne" }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function parseAnomaly(text) {
  const healMatch = text.match(/Soignez (\d+) \[Point de vie\]/);
  if (healMatch) return { type: 'heal', amount: parseInt(healMatch[1]) };
  
  const damageMatch = text.match(/Perdez (\d+) \[Point de vie\]/);
  if (damageMatch) return { type: 'damage', amount: parseInt(damageMatch[1]) };
  
  const blessMatch = text.match(/Obtenez \[Bénédiction\] de \[(.+?)\]/);
  if (blessMatch) {
    const statKey = STAT_MAPPING[blessMatch[1]];
    return { type: 'bless', stat: statKey, statName: blessMatch[1] };
  }
  
  const curseMatch = text.match(/Obtenez \[Malédiction\] de \[(.+?)\]/);
  if (curseMatch) {
    const statKey = STAT_MAPPING[curseMatch[1]];
    return { type: 'curse', stat: statKey, statName: curseMatch[1] };
  }
  
  const gainOrMatch = text.match(/Gagnez (\d+) \[Pièce d'Or\]/);
  if (gainOrMatch) return { type: 'gainOr', amount: parseInt(gainOrMatch[1]) };
  
  const loseOrMatch = text.match(/Perdez (\d+) \[Pièce d'Or\]/);
  if (loseOrMatch) return { type: 'loseOr', amount: parseInt(loseOrMatch[1]) };
  
  const gainCuivreMatch = text.match(/Gagnez (\d+) \[Ecorce Cuivrée\]/);
  if (gainCuivreMatch) return { type: 'gainCuivre', amount: parseInt(gainCuivreMatch[1]) };
  
  const loseCuivreMatch = text.match(/Perdez (\d+) \[Ecorce Cuivrée\]/);
  if (loseCuivreMatch) return { type: 'loseCuivre', amount: parseInt(loseCuivreMatch[1]) };
  
  const gainArgentMatch = text.match(/Gagnez (\d+) \[Sable Argenté\]/);
  if (gainArgentMatch) return { type: 'gainArgent', amount: parseInt(gainArgentMatch[1]) };
  
  const loseArgentMatch = text.match(/Perdez (\d+) \[Sable Argenté\]/);
  if (loseArgentMatch) return { type: 'loseArgent', amount: parseInt(loseArgentMatch[1]) };
  
  const gainObsidienneMatch = text.match(/Gagnez (\d+) \[Roche Obsidienne\]/);
  if (gainObsidienneMatch) return { type: 'gainObsidienne', amount: parseInt(gainObsidienneMatch[1]) };
  
  const loseObsidienneMatch = text.match(/Perdez (\d+) \[Roche Obsidienne\]/);
  if (loseObsidienneMatch) return { type: 'loseObsidienne', amount: parseInt(loseObsidienneMatch[1]) };
  
  return { type: 'other', text };
}

function parseQuest(text) {
  const pdvMatch = text.match(/(\d+) \[Point de victoire\]/);
  const pdv = pdvMatch ? parseInt(pdvMatch[1]) : 0;
  
  const exchangeMatch = text.match(/Echanger (\d+) \[(.+?)\] contre/);
  if (exchangeMatch) {
    const amount = parseInt(exchangeMatch[1]);
    const resourceName = exchangeMatch[2];
    const resourceInfo = RESOURCE_MAPPING[resourceName];
    
    if (resourceInfo) {
      return {
        pdv: pdv,
        isExchange: true,
        isCombat: false,
        resourceKey: resourceInfo.key,
        resourceDisplayName: resourceInfo.displayName,
        resourceAmount: amount
      };
    }
  }
  
  const combatMatch = text.match(/éliminer la créature de difficulté (\d+) en \[(.+?)\]/);
  if (combatMatch) {
    const difficulty = parseInt(combatMatch[1]);
    const statName = combatMatch[2];
    const statKey = STAT_MAPPING[statName];
    
    return {
      pdv: pdv,
      isExchange: false,
      isCombat: true,
      difficulty: difficulty,
      stat: statKey,
      statName: statName
    };
  }
  
  return { pdv: pdv, isExchange: false, isCombat: false };
}
