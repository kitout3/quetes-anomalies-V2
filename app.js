const { useState, useEffect } = React;
const { createRoot } = ReactDOM;

// ============================================================================
// STORAGE & GAME MANAGEMENT
// ============================================================================

const STORAGE_PREFIX = "quetes_anomalies_game_";
const GAMES_LIST_KEY = "quetes_anomalies_games_list";

function saveGame(gameId, gameData) {
  try {
    localStorage.setItem(STORAGE_PREFIX + gameId, JSON.stringify(gameData));
    updateGamesList(gameId, gameData);
  } catch (error) {
    console.error("Erreur sauvegarde:", error);
  }
}

function loadGame(gameId) {
  try {
    const data = localStorage.getItem(STORAGE_PREFIX + gameId);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error("Erreur chargement:", error);
    return null;
  }
}

function updateGamesList(gameId, gameData) {
  try {
    const list = getGamesList();
    const existingIndex = list.findIndex(g => g.id === gameId);
    
    const gameInfo = {
      id: gameId,
      name: `Partie ${gameData.playerCount} joueurs`,
      playerCount: gameData.playerCount,
      players: gameData.players.map(p => p.playerName),
      lastUpdate: Date.now(),
      step: gameData.step
    };

    if (existingIndex >= 0) {
      list[existingIndex] = gameInfo;
    } else {
      list.push(gameInfo);
    }

    localStorage.setItem(GAMES_LIST_KEY, JSON.stringify(list));
  } catch (error) {
    console.error("Erreur mise à jour liste:", error);
  }
}

function getGamesList() {
  try {
    const data = localStorage.getItem(GAMES_LIST_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    return [];
  }
}

function deleteGame(gameId) {
  try {
    localStorage.removeItem(STORAGE_PREFIX + gameId);
    const list = getGamesList();
    const newList = list.filter(g => g.id !== gameId);
    localStorage.setItem(GAMES_LIST_KEY, JSON.stringify(newList));
  } catch (error) {
    console.error("Erreur suppression:", error);
  }
}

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

const STAT_NAMES = {endurance:"Endurance",force:"Force",vitesse:"Vitesse",perception:"Perception",sagesse:"Sagesse",intelligence:"Intelligence"};

const STAT_MAPPING = {"Endurance":"endurance","Force":"force","Agilité":"vitesse","Perception":"perception","Sagesse":"sagesse","Intelligence":"intelligence"};

const RESOURCE_MAPPING = {
  "Pièce d'Or": { key: "or", displayName: "Pièces d'Or" },
  "Ecorce Cuivrée": { key: "cuivre", displayName: "Ecorce Cuivrée" },
  "Sable Argenté": { key: "argent", displayName: "Sable Argenté" },
  "Roche Obsidienne": { key: "obsidienne", displayName: "Roche Obsidienne" }
};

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

function TurnBasedGameApp() {
  const [currentGameId, setCurrentGameId] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [currentPlayerSetup, setCurrentPlayerSetup] = useState(0);

  // Initialiser le moteur de règles
  useEffect(() => {
    Object.entries(characterRulesModules).forEach(([key, rules]) => {
      rulesEngine.registerCharacter(key, rules);
    });
    console.log("✅ Moteur de règles initialisé");
  }, []);

  useEffect(() => {
    if (currentGameId && gameState) {
      saveGame(currentGameId, gameState);
    }
  }, [gameState, currentGameId]);

  const startNewGame = () => {
    const newGameId = `game_${Date.now()}`;
    setCurrentGameId(newGameId);
    setGameState({
      step: 'setup',
      playerCount: 0,
      players: [],
      selectedCharacters: [],
      currentTurn: 0,
      drawnAnomalies: [],
      drawnQuetes: []
    });
  };

  const loadExistingGame = (gameId) => {
    const savedGame = loadGame(gameId);
    if (savedGame) {
      setCurrentGameId(gameId);
      setGameState(savedGame);
    }
  };

  const backToHome = () => {
    setCurrentGameId(null);
    setGameState(null);
    setCurrentPlayerSetup(0);
  };

  if (!currentGameId || !gameState) {
    return React.createElement(HomeScreen, { onNewGame: startNewGame, onLoadGame: loadExistingGame });
  }

  const handleSetupComplete = (count) => {
    setGameState({
      ...gameState,
      playerCount: count,
      step: 'select_characters',
      selectedCharacters: []
    });
  };

  const handleCharacterSelected = (characterKey, playerName) => {
    const newPlayers = [...gameState.players];
    
    // Créer skillsState selon le personnage
    const skillsState = [];
    if (characterKey === "VICAIRE") {
      skillsState.push({
        id: "vicaire_bless",
        name: "Bénédiction",
        description: "Applique une bénédiction (+2 stat) - Coût: 2 ressources",
        available: true,
        cooldownType: "PASS_START"
      });
    }
    if (characterKey === "HERETIQUE") {
      skillsState.push({
        id: "heretique_curse",
        name: "Malédiction",
        description: "Applique une malédiction (-2 stat) - Coût: 3 PV",
        available: true,
        cooldownType: "PASS_START"
      });
    }
    newPlayers[currentPlayerSetup] = {
      id: `player_${currentPlayerSetup}`,
      playerName: playerName,
      characterKey: characterKey,
      character: CHARACTERS[characterKey],
      pvCurrent: CHARACTERS[characterKey].pvMax,
      or: characterKey === "MARCHAND" ? 4 : 0,
      cuivre: 0,
      argent: 0,
      obsidienne: 0,
      pdv: 0,
      tourPlateau: 0,
      baseStats: null,
      effects: [],
      quests: [],
      skills: CHARACTERS[characterKey].skills.map((s, idx) => ({
        id: `skill_${idx}`,
        description: s,
        status: 'AVAILABLE'
      })),
      usedAttackDice: false,
      skillsState: skillsState
    };

    const newSelectedChars = [...gameState.selectedCharacters, characterKey];

    if (currentPlayerSetup < gameState.playerCount - 1) {
      setCurrentPlayerSetup(currentPlayerSetup + 1);
      setGameState({ ...gameState, players: newPlayers, selectedCharacters: newSelectedChars });
    } else {
      setGameState({ ...gameState, players: newPlayers, selectedCharacters: newSelectedChars, step: 'allocate_stats' });
      setCurrentPlayerSetup(0);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStatsAllocated = (stats) => {
    const newPlayers = [...gameState.players];
    newPlayers[currentPlayerSetup].baseStats = stats;

    if (currentPlayerSetup < gameState.playerCount - 1) {
      setCurrentPlayerSetup(currentPlayerSetup + 1);
      setGameState({ ...gameState, players: newPlayers });
    } else {
      setGameState({ ...gameState, players: newPlayers, step: 'play', currentTurn: 0 });
      setCurrentPlayerSetup(0);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateCurrentPlayer = (updates) => {
    const newPlayers = [...gameState.players];
    newPlayers[gameState.currentTurn] = { ...newPlayers[gameState.currentTurn], ...updates };
    setGameState({ ...gameState, players: newPlayers });
  };

  const updatePlayer = (playerIndex, updates) => {
    const newPlayers = [...gameState.players];
    newPlayers[playerIndex] = { ...newPlayers[playerIndex], ...updates };
    setGameState({ ...gameState, players: newPlayers });
  };

  const passStart = () => {
    const currentPlayer = gameState.players[gameState.currentTurn];
    
    const ctx = {
      type: "PASS_START",
      actorIndex: gameState.currentTurn
    };
    
    rulesEngine.triggerHook("onPassStart", ctx, gameState);
    
    updateCurrentPlayer({ tourPlateau: currentPlayer.tourPlateau + 1 });
    
    alert(`${currentPlayer.playerName} passe par la case Départ ! 🏠`);
  };

  const nextTurn = () => {
    const newPlayers = [...gameState.players];
    newPlayers[gameState.currentTurn].usedAttackDice = false;
    const nextTurnIndex = (gameState.currentTurn + 1) % gameState.playerCount;
    setGameState({ ...gameState, players: newPlayers, currentTurn: nextTurnIndex });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetGame = () => {
    if (confirm("Voulez-vous vraiment réinitialiser toute la partie ?")) {
      deleteGame(currentGameId);
      backToHome();
    }
  };

  if (gameState.step === 'setup') {
    return React.createElement(SetupScreen, { onComplete: handleSetupComplete });
  }

  if (gameState.step === 'select_characters') {
    return React.createElement(CharacterSelectScreen, {
      playerNumber: currentPlayerSetup + 1,
      totalPlayers: gameState.playerCount,
      selectedCharacters: gameState.selectedCharacters,
      onCharacterSelected: handleCharacterSelected
    });
  }

  if (gameState.step === 'allocate_stats') {
    const player = gameState.players[currentPlayerSetup];
    return React.createElement(StatAllocationScreen, {
      player: player,
      playerNumber: currentPlayerSetup + 1,
      totalPlayers: gameState.playerCount,
      onStatsAllocated: handleStatsAllocated
    });
  }

  if (gameState.step === 'play') {
    return React.createElement(TurnGameScreen, {
      gameState: gameState,
      setGameState: setGameState,
      updateCurrentPlayer: updateCurrentPlayer,
      updatePlayer: updatePlayer,
      passStart: passStart,
      nextTurn: nextTurn,
      onReset: resetGame,
      onBackToHome: backToHome
    });
  }

  return null;
}

function HomeScreen({ onNewGame, onLoadGame }) {
  const [gamesList, setGamesList] = useState([]);

  useEffect(() => {
    setGamesList(getGamesList());
  }, []);

  const handleDeleteGame = (gameId, e) => {
    e.stopPropagation();
    if (confirm("Supprimer cette partie ?")) {
      deleteGame(gameId);
      setGamesList(getGamesList());
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return React.createElement(
    "div",
    { className: "min-h-screen bg-gradient-to-br from-purple-900 to-blue-900 flex items-center justify-center p-6" },
    React.createElement(
      "div",
      { className: "bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full" },
      React.createElement("h1", { className: "text-4xl font-bold text-center mb-2 text-gray-800" }, "Quêtes d'Anomalies"),
      React.createElement("p", { className: "text-center text-gray-600 mb-8" }, "Sélectionnez ou créez une partie"),
      React.createElement(
        "button",
        {
          onClick: onNewGame,
          className: "w-full py-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold text-xl hover:from-purple-700 hover:to-blue-700 transition-colors shadow-lg mb-6"
        },
        "🆕 Nouvelle Partie"
      ),
      gamesList.length > 0 && React.createElement(
        "div",
        null,
        React.createElement("h2", { className: "text-xl font-bold text-gray-800 mb-4" }, "Parties Sauvegardées"),
        React.createElement(
          "div",
          { className: "space-y-3 max-h-96 overflow-y-auto" },
          gamesList.map(game => React.createElement(
            "div",
            {
              key: game.id,
              onClick: () => onLoadGame(game.id),
              className: "bg-gray-50 rounded-xl p-4 cursor-pointer hover:bg-gray-100 transition-colors border-2 border-gray-200 hover:border-purple-400"
            },
            React.createElement(
              "div",
              { className: "flex items-start justify-between" },
              React.createElement(
                "div",
                { className: "flex-1" },
                React.createElement("h3", { className: "font-bold text-gray-800 mb-1" }, game.name),
                React.createElement("p", { className: "text-sm text-gray-600 mb-2" }, game.players.join(', ')),
                React.createElement("p", { className: "text-xs text-gray-500" }, formatDate(game.lastUpdate))
              ),
              React.createElement(
                "button",
                {
                  onClick: (e) => handleDeleteGame(game.id, e),
                  className: "ml-3 px-3 py-1 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700"
                },
                "✕"
              )
            )
          ))
        )
      ),
      gamesList.length === 0 && React.createElement(
        "div",
        { className: "text-center py-8" },
        React.createElement("p", { className: "text-gray-500" }, "Aucune partie sauvegardée")
      )
    )
  );
}

function SetupScreen({ onComplete }) {
  const [count, setCount] = useState(2);

  return React.createElement(
    "div",
    { className: "min-h-screen bg-gradient-to-br from-purple-900 to-blue-900 flex items-center justify-center p-6" },
    React.createElement(
      "div",
      { className: "bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full" },
      React.createElement("h1", { className: "text-4xl font-bold text-center mb-2 text-gray-800" }, "Quêtes d'Anomalies"),
      React.createElement("p", { className: "text-center text-gray-600 mb-8" }, "Nouvelle Partie"),
      React.createElement(
        "div",
        { className: "mb-8" },
        React.createElement("label", { className: "block text-lg font-semibold text-gray-700 mb-4 text-center" }, "Nombre de joueurs"),
        React.createElement(
          "div",
          { className: "flex items-center justify-center gap-4 mb-6" },
          React.createElement(
            "button",
            {
              onClick: () => setCount(Math.max(1, count - 1)),
              className: "w-12 h-12 bg-purple-600 text-white rounded-full font-bold text-xl hover:bg-purple-700 transition-colors"
            },
            "-"
          ),
          React.createElement("div", { className: "text-6xl font-bold text-purple-600 w-20 text-center" }, count),
          React.createElement(
            "button",
            {
              onClick: () => setCount(Math.min(11, count + 1)),
              className: "w-12 h-12 bg-purple-600 text-white rounded-full font-bold text-xl hover:bg-purple-700 transition-colors"
            },
            "+"
          )
        ),
        React.createElement(
          "div",
          { className: "flex gap-2 flex-wrap justify-center" },
          [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(n => React.createElement(
            "button",
            {
              key: n,
              onClick: () => setCount(n),
              className: `w-10 h-10 rounded-lg font-semibold transition-colors ${count === n ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`
            },
            n
          ))
        )
      ),
      React.createElement(
        "button",
        {
          onClick: () => onComplete(count),
          className: "w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold text-lg hover:from-purple-700 hover:to-blue-700 transition-colors shadow-lg"
        },
        "Commencer la partie"
      )
    )
  );
}

function CharacterSelectScreen({ playerNumber, totalPlayers, selectedCharacters, onCharacterSelected }) {
  const [selectedChar, setSelectedChar] = useState(null);
  const [playerName, setPlayerName] = useState('');

  const handleSubmit = () => {
    if (selectedChar && playerName.trim()) {
      onCharacterSelected(selectedChar, playerName.trim());
      setSelectedChar(null);
      setPlayerName('');
    }
  };

  return React.createElement(
    "div",
    { className: "min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 p-6" },
    React.createElement(
      "div",
      { className: "max-w-6xl mx-auto" },
      React.createElement(
        "div",
        { className: "bg-white rounded-2xl shadow-lg p-6 mb-6" },
        React.createElement("h2", { className: "text-3xl font-bold text-center text-gray-800" }, `Joueur ${playerNumber} / ${totalPlayers}`),
        React.createElement(
          "div",
          { className: "mt-4" },
          React.createElement("label", { className: "block text-sm font-semibold text-gray-700 mb-2" }, "Nom du joueur"),
          React.createElement("input", {
            type: "text",
            value: playerName,
            onChange: (e) => setPlayerName(e.target.value),
            placeholder: "Entrez le nom du joueur...",
            className: "w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none text-lg"
          })
        )
      ),
      React.createElement("h3", { className: "text-2xl font-bold text-gray-800 mb-4 text-center" }, "Choisissez votre personnage"),
      React.createElement(
        "div",
        { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6" },
        Object.entries(CHARACTERS).map(([key, char]) => {
          const isSelected = selectedCharacters.includes(key);
          const isCurrentlySelected = selectedChar === key;
          return React.createElement(
            "div",
            {
              key: key,
              onClick: () => !isSelected && setSelectedChar(key),
              className: `bg-white rounded-xl shadow-lg p-4 transition-all ${isSelected ? 'opacity-40 cursor-not-allowed' : isCurrentlySelected ? 'ring-4 ring-purple-600 transform scale-105 cursor-pointer' : 'hover:shadow-xl cursor-pointer'}`
            },
            isSelected && React.createElement(
              "div",
              { className: "text-center mb-2" },
              React.createElement("span", { className: "bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold" }, "PRIS")
            ),
            React.createElement("h4", { className: "font-bold text-lg mb-2 text-gray-800" }, char.name),
            React.createElement("div", { className: "text-sm text-purple-600 font-semibold mb-2" }, `❤️ ${char.pvMax} PV`),
            React.createElement("div", { className: "text-sm text-gray-600 mb-2" }, React.createElement("strong", null, "Rôle:"), ` ${char.role}`),
            React.createElement("div", { className: "text-xs text-gray-500" }, char.concept)
          );
        })
      ),
      React.createElement(
        "button",
        {
          onClick: handleSubmit,
          disabled: !selectedChar || !playerName.trim(),
          className: `w-full py-4 rounded-xl font-bold text-lg transition-colors shadow-lg ${selectedChar && playerName.trim() ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`
        },
        "Valider le personnage"
      )
    )
  );
}

function StatAllocationScreen({ player, playerNumber, totalPlayers, onStatsAllocated }) {
  const MODIFIERS = [-2, -1, 0, 0, 1, 2];
  const [allocation, setAllocation] = useState({
    endurance: null,
    force: null,
    vitesse: null,
    perception: null,
    sagesse: null,
    intelligence: null
  });

  const isModifierUsed = (modifier) => {
    const usedCount = Object.values(allocation).filter(v => v === modifier).length;
    const totalCount = MODIFIERS.filter(m => m === modifier).length;
    return usedCount >= totalCount;
  };

  const handleModifierClick = (stat, modifier) => {
    if (allocation[stat] === modifier) {
      setAllocation({ ...allocation, [stat]: null });
    } else if (!isModifierUsed(modifier) || allocation[stat] !== null) {
      setAllocation({ ...allocation, [stat]: modifier });
    }
  };

  const isValid = Object.values(allocation).every(v => v !== null);

  const handleSubmit = () => {
    if (isValid) {
      onStatsAllocated(allocation);
    }
  };

  return React.createElement(
    "div",
    { className: "min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 p-6" },
    React.createElement(
      "div",
      { className: "max-w-3xl mx-auto" },
      React.createElement(
        "div",
        { className: "bg-white rounded-2xl shadow-lg p-6 mb-6" },
        React.createElement("h2", { className: "text-3xl font-bold text-center text-gray-800 mb-2" }, player.playerName),
        React.createElement("p", { className: "text-center text-gray-600 mb-1" }, player.character.name),
        React.createElement("p", { className: "text-center text-sm text-gray-500" }, `Joueur ${playerNumber} / ${totalPlayers}`)
      ),
      React.createElement(
        "div",
        { className: "bg-white rounded-2xl shadow-lg p-6 mb-6" },
        React.createElement("h3", { className: "text-xl font-bold text-gray-800 mb-4" }, "Répartition des modificateurs"),
        React.createElement("p", { className: "text-gray-600 mb-6" }, "Cliquez sur un rond pour assigner le modificateur à la statistique"),
        React.createElement(
          "div",
          { className: "space-y-4" },
          Object.entries(STAT_NAMES).map(([key, name]) => React.createElement(
            "div",
            { key: key, className: "bg-gray-50 rounded-lg p-4" },
            React.createElement("div", { className: "font-semibold text-gray-700 mb-3" }, name),
            React.createElement(
              "div",
              { className: "flex gap-2 justify-center" },
              MODIFIERS.map((mod, idx) => {
                const isSelected = allocation[key] === mod;
                const isDisabled = !isSelected && isModifierUsed(mod);
                return React.createElement(
                  "button",
                  {
                    key: idx,
                    onClick: () => handleModifierClick(key, mod),
                    disabled: isDisabled,
                    className: `w-14 h-14 rounded-full font-bold text-sm transition-all ${isSelected ? mod >= 0 ? 'bg-green-600 text-white ring-4 ring-green-300' : 'bg-red-600 text-white ring-4 ring-red-300' : isDisabled ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-white border-2 border-gray-300 text-gray-700 hover:border-purple-500 hover:bg-purple-50'}`
                  },
                  mod > 0 ? `+${mod}` : mod
                );
              })
            )
          ))
        ),
        React.createElement(
          "div",
          { className: "mt-6 p-4 bg-blue-50 rounded-lg" },
          React.createElement(
            "p",
            { className: "text-sm text-gray-700 text-center" },
            isValid ? React.createElement("span", { className: "text-green-600 font-bold" }, "✓ Tous les modificateurs sont assignés") : React.createElement("span", null, "Assignez tous les modificateurs pour continuer")
          )
        )
      ),
      React.createElement(
        "button",
        {
          onClick: handleSubmit,
          disabled: !isValid,
          className: `w-full py-4 rounded-xl font-bold text-lg transition-colors shadow-lg ${isValid ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`
        },
        "Valider la répartition"
      )
    )
  );
}

function TurnGameScreen({ gameState, setGameState, updateCurrentPlayer, updatePlayer, nextTurn, onReset, onBackToHome }) {
  const [activeTab, setActiveTab] = useState('anomalie');
  const currentPlayer = gameState.players[gameState.currentTurn];

  useEffect(() => {
    if (currentPlayer.pvCurrent === 0) {
      alert(`${currentPlayer.playerName} est mort ! Retour à la case départ.`);
      updateCurrentPlayer({ pvCurrent: currentPlayer.character.pvMax, effects: [] });
    }
  }, [currentPlayer.pvCurrent]);

  return React.createElement(
    "div",
    { className: "min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 flex flex-col" },
    React.createElement(
      "div",
      { className: "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg p-4" },
      React.createElement(
        "div",
        { className: "max-w-4xl mx-auto" },
        React.createElement("div", { className: "text-sm font-semibold mb-1" }, `JOUEUR ${gameState.currentTurn + 1}`),
        React.createElement(
          "div",
          { className: "flex items-center justify-between" },
          React.createElement(
            "div",
            null,
            React.createElement("h2", { className: "text-2xl font-bold" }, currentPlayer.playerName),
            React.createElement("p", { className: "text-sm opacity-90" }, currentPlayer.character.name)
          ),
          React.createElement(
            "div",
            { className: "text-right" },
            React.createElement("div", { className: "text-3xl font-bold" }, `${currentPlayer.pvCurrent}/${currentPlayer.character.pvMax}`),
            React.createElement("div", { className: "text-xs" }, "Points de Vie")
          )
        )
      )
    ),
    React.createElement(
      "div",
      { className: "bg-white shadow-md" },
      React.createElement(
        "div",
        { className: "max-w-4xl mx-auto overflow-x-auto" },
        React.createElement(
          "div",
          { className: "flex" },
          ['anomalie', 'quete', 'statistique', 'de', 'personnage'].map(tab => React.createElement(
            "button",
            {
              key: tab,
              onClick: () => setActiveTab(tab),
              className: `flex-shrink-0 px-6 py-3 font-semibold transition-colors border-b-4 ${activeTab === tab ? 'bg-blue-600 text-white border-blue-800' : 'bg-gray-100 text-gray-600 border-transparent hover:bg-gray-200'}`
            },
            tab === 'anomalie' && 'Anomalie',
            tab === 'quete' && 'Quête',
            tab === 'statistique' && 'Statistique',
            tab === 'de' && 'Dé',
            tab === 'personnage' && 'Personnage'
          ))
        )
      )
    ),
    React.createElement(
      "div",
      { className: "flex-1 overflow-y-auto" },
      React.createElement(
        "div",
        { className: "max-w-4xl mx-auto p-6" },
        React.createElement(
          "div",
          { className: "bg-white rounded-2xl shadow-lg p-6 mb-6" },
          activeTab === 'anomalie' && React.createElement(AnomalieTab, {
            player: currentPlayer,
            gameState: gameState,
            setGameState: setGameState,
            updateCurrentPlayer: updateCurrentPlayer
          }),
          activeTab === 'quete' && React.createElement(QueteTab, {
            player: currentPlayer,
            gameState: gameState,
            setGameState: setGameState,
            updateCurrentPlayer: updateCurrentPlayer
          }),
          activeTab === 'statistique' && React.createElement(StatistiqueTab, null),
          activeTab === 'de' && React.createElement(DeTab, {
            player: currentPlayer,
            gameState: gameState,
            updateCurrentPlayer: updateCurrentPlayer,
            updatePlayer: updatePlayer
          }),
          activeTab === 'personnage' && React.createElement(PersonnageTab, {
            player: currentPlayer,
            updateCurrentPlayer: updateCurrentPlayer
          })
        ),
        React.createElement(
          "div",
          { className: "grid grid-cols-2 gap-4 mb-4" },
          React.createElement(
            "button",
            {
              onClick: passStart,
              className: "py-4 bg-yellow-600 text-white rounded-xl font-bold text-lg hover:bg-yellow-700 transition-colors shadow-lg"
            },
            "🏠 Passage Départ"
          ),
          React.createElement(
            "button",
            {
              onClick: nextTurn,
              className: "py-4 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-xl font-bold text-lg hover:from-green-700 hover:to-teal-700 transition-colors shadow-lg"
            },
            "✓ Fin du tour"
          ),
          React.createElement(
            "button",
            {
              onClick: onBackToHome,
              className: "py-4 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 transition-colors shadow-lg"
            },
            "🏠 Accueil"
          ),
          React.createElement(
            "button",
            {
              onClick: onReset,
              className: "py-4 bg-red-600 text-white rounded-xl font-bold text-lg hover:bg-red-700 transition-colors shadow-lg"
            },
            "🔄 Supprimer"
          )
        )
      )
    )
  );
}

function AnomalieTab({ player, gameState, setGameState, updateCurrentPlayer }) {
  const [currentCard, setCurrentCard] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const drawCard = () => {
    const availableCards = ANOMALIES.filter((_, index) => !gameState.drawnAnomalies.includes(index));
    if (availableCards.length === 0) {
      alert("Toutes les anomalies ont été tirées !");
      return;
    }

    setIsAnimating(true);
    setCurrentCard(null);

    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * availableCards.length);
      const selectedCard = availableCards[randomIndex];
      const originalIndex = ANOMALIES.indexOf(selectedCard);

      setGameState({
        ...gameState,
        drawnAnomalies: [...gameState.drawnAnomalies, originalIndex]
      });

      setCurrentCard(selectedCard);
      setIsAnimating(false);

      const effect = parseAnomaly(selectedCard);
      applyEffect(effect);
    }, 300);
  };

  const applyEffect = (effect) => {
    if (effect.type === 'heal') {
      const newPV = Math.min(player.character.pvMax, player.pvCurrent + effect.amount);
      updateCurrentPlayer({ pvCurrent: newPV });
    } else if (effect.type === 'damage') {
      const newPV = Math.max(0, player.pvCurrent - effect.amount);
      updateCurrentPlayer({ pvCurrent: newPV });
    } else if (effect.type === 'bless') {
      const newEffect = {
        id: `effect_${Date.now()}`,
        type: 'BLESS',
        stat: effect.stat,
        delta: 2,
        name: `Bénédiction de ${effect.statName}`,
        description: 'Anomalie',
        createdAt: Date.now()
      };
      updateCurrentPlayer({ effects: [...player.effects, newEffect] });
    } else if (effect.type === 'curse') {
      const newEffect = {
        id: `effect_${Date.now()}`,
        type: 'CURSE',
        stat: effect.stat,
        delta: -2,
        name: `Malédiction de ${effect.statName}`,
        description: 'Anomalie',
        createdAt: Date.now()
      };
      updateCurrentPlayer({ effects: [...player.effects, newEffect] });
    } else if (effect.type === 'gainOr') {
      updateCurrentPlayer({ or: player.or + effect.amount });
    } else if (effect.type === 'loseOr') {
      updateCurrentPlayer({ or: Math.max(0, player.or - effect.amount) });
    } else if (effect.type === 'gainCuivre') {
      updateCurrentPlayer({ cuivre: player.cuivre + effect.amount });
    } else if (effect.type === 'loseCuivre') {
      updateCurrentPlayer({ cuivre: Math.max(0, player.cuivre - effect.amount) });
    } else if (effect.type === 'gainArgent') {
      updateCurrentPlayer({ argent: player.argent + effect.amount });
    } else if (effect.type === 'loseArgent') {
      updateCurrentPlayer({ argent: Math.max(0, player.argent - effect.amount) });
    } else if (effect.type === 'gainObsidienne') {
      updateCurrentPlayer({ obsidienne: player.obsidienne + effect.amount });
    } else if (effect.type === 'loseObsidienne') {
      updateCurrentPlayer({ obsidienne: Math.max(0, player.obsidienne - effect.amount) });
    }
  };

  const resetDeck = () => {
    if (confirm("Réinitialiser le deck d'anomalies ?")) {
      setGameState({ ...gameState, drawnAnomalies: [] });
      setCurrentCard(null);
    }
  };

  return React.createElement(
    "div",
    { className: "space-y-6" },
    React.createElement(
      "div",
      { className: "text-center" },
      React.createElement("h3", { className: "text-2xl font-bold text-gray-800 mb-2" }, "Anomalies"),
      React.createElement("p", { className: "text-gray-600" }, "Cartes restantes: ", React.createElement("strong", null, `${ANOMALIES.length - gameState.drawnAnomalies.length}`), " / ", ANOMALIES.length)
    ),
    React.createElement(
      "div",
      { className: `min-h-[200px] bg-gradient-to-r from-purple-600 to-purple-800 rounded-xl p-8 flex items-center justify-center transition-all ${isAnimating ? 'scale-95 opacity-50' : 'scale-100'}` },
      currentCard ? React.createElement("p", { className: "text-xl text-center text-white font-medium" }, currentCard) : React.createElement("p", { className: "text-gray-300 text-center italic" }, 'Cliquez sur "Tirer une anomalie"')
    ),
    React.createElement(
      "div",
      { className: "grid grid-cols-2 gap-4" },
      React.createElement(
        "button",
        {
          onClick: drawCard,
          disabled: isAnimating,
          className: "py-4 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors"
        },
        "Tirer une anomalie"
      ),
      React.createElement(
        "button",
        {
          onClick: resetDeck,
          className: "py-4 bg-gray-600 text-white rounded-xl font-semibold hover:bg-gray-700 transition-colors"
        },
        "Réinitialiser"
      )
    ),
    React.createElement(
      "div",
      { className: "bg-blue-50 rounded-xl p-4" },
      React.createElement("p", { className: "text-sm text-gray-700" }, React.createElement("strong", null, "ℹ️ Application automatique:")),
      React.createElement(
        "ul",
        { className: "text-xs text-gray-600 mt-2 space-y-1" },
        React.createElement("li", null, "• Soins/Dégâts → PV modifiés ✓"),
        React.createElement("li", null, "• Bénédictions → +2 à la stat ✓"),
        React.createElement("li", null, "• Malédictions → -2 à la stat ✓"),
        React.createElement("li", null, "• Ressources → Ajoutées/Retirées automatiquement ✓")
      )
    )
  );
}

function QueteTab({ player, gameState, setGameState, updateCurrentPlayer }) {
  const [currentCard, setCurrentCard] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showQuestChoice, setShowQuestChoice] = useState(false);
  const [pendingQuest, setPendingQuest] = useState(null);
  const [attemptResult, setAttemptResult] = useState(null);

  const drawCard = () => {
    const availableCards = QUETES.filter((_, index) => !gameState.drawnQuetes.includes(index));
    if (availableCards.length === 0) {
      alert("Toutes les quêtes ont été tirées !");
      return;
    }

    setIsAnimating(true);
    setCurrentCard(null);

    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * availableCards.length);
      const selectedCard = availableCards[randomIndex];
      const originalIndex = QUETES.indexOf(selectedCard);

      setGameState({
        ...gameState,
        drawnQuetes: [...gameState.drawnQuetes, originalIndex]
      });

      setCurrentCard(selectedCard);
      setIsAnimating(false);

      const newQuest = {
        id: `quest_${Date.now()}`,
        text: selectedCard,
        completed: false,
        createdAt: Date.now()
      };

      if (player.quests.length >= 2) {
        setPendingQuest(newQuest);
        setShowQuestChoice(true);
      } else {
        updateCurrentPlayer({ quests: [...player.quests, newQuest] });
      }
    }, 300);
  };

  const handleQuestChoice = (action, questIdToRemove = null) => {
    if (action === 'refuse') {
      setShowQuestChoice(false);
      setPendingQuest(null);
    } else if (action === 'replace') {
      const newQuests = player.quests.filter(q => q.id !== questIdToRemove);
      newQuests.push(pendingQuest);
      updateCurrentPlayer({ quests: newQuests });
      setShowQuestChoice(false);
      setPendingQuest(null);
    }
  };

  const resetDeck = () => {
    if (confirm("Réinitialiser le deck de quêtes ?")) {
      setGameState({ ...gameState, drawnQuetes: [] });
      setCurrentCard(null);
    }
  };

  const attemptQuest = (questId, questText) => {
    const quest = player.quests.find(q => q.id === questId);
    const questInfo = parseQuest(questText);

    if (!questInfo.isCombat) {
      alert("Cette quête ne nécessite pas de jet de dé !");
      return;
    }

    const statKey = questInfo.stat;
    const diceRoll = Math.floor(Math.random() * 10);
    const baseStat = player.baseStats[statKey] || 0;
    const effectsBonus = player.effects.filter(e => e.stat === statKey).reduce((sum, e) => sum + e.delta, 0);
    const questBonus = player.character.questBonus || 0;
    const total = diceRoll + baseStat + effectsBonus + questBonus;
    const difficulty = questInfo.difficulty;
    const success = total >= difficulty;

    setAttemptResult({
      stat: STAT_NAMES[statKey],
      diceRoll: diceRoll,
      baseStat: baseStat,
      effectsBonus: effectsBonus,
      questBonus: questBonus,
      total: total,
      difficulty: difficulty,
      success: success,
      pdv: questInfo.pdv
    });

    if (success) {
      const newQuests = player.quests.filter(q => q.id !== questId);
      updateCurrentPlayer({ quests: newQuests, pdv: player.pdv + questInfo.pdv });
      setTimeout(() => {
        alert(`✅ Quête réussie ! +${questInfo.pdv} PDV ajoutés.\n\nVous pouvez maintenant piocher une nouvelle quête !`);
        setAttemptResult(null);
      }, 2000);
    } else {
      const damage = Math.max(1, difficulty - total);
      updateCurrentPlayer({ pvCurrent: Math.max(0, player.pvCurrent - damage) });
      setTimeout(() => {
        alert(`❌ Quête échouée ! Vous prenez ${damage} dégâts.`);
        setAttemptResult(null);
      }, 2000);
    }
  };

  const toggleQuestComplete = (questId) => {
    const quest = player.quests.find(q => q.id === questId);
    if (!quest.completed) {
      const questInfo = parseQuest(quest.text);

      if (questInfo.isCombat) {
        alert("Utilisez le bouton 'Tenter' pour les quêtes de combat !");
        return;
      }

      if (questInfo.isExchange) {
        const playerResource = player[questInfo.resourceKey];

        if (playerResource < questInfo.resourceAmount) {
          alert(`❌ Vous n'avez pas assez de ${questInfo.resourceDisplayName} !\n\nRequis: ${questInfo.resourceAmount}\nDisponible: ${playerResource}`);
          return;
        }

        const newQuests = player.quests.filter(q => q.id !== questId);
        const updates = {
          quests: newQuests,
          pdv: player.pdv + questInfo.pdv,
          [questInfo.resourceKey]: player[questInfo.resourceKey] - questInfo.resourceAmount
        };
        updateCurrentPlayer(updates);
        alert(`✅ Quête terminée !\n\n-${questInfo.resourceAmount} ${questInfo.resourceDisplayName}\n+${questInfo.pdv} PDV\n\nVous pouvez maintenant piocher une nouvelle quête !`);
      }
    }
  };

  return React.createElement(
    "div",
    { className: "space-y-6" },
    React.createElement(
      "div",
      { className: "text-center" },
      React.createElement("h3", { className: "text-2xl font-bold text-gray-800 mb-2" }, "Quêtes"),
      React.createElement("p", { className: "text-gray-600" }, "Cartes restantes: ", React.createElement("strong", null, `${QUETES.length - gameState.drawnQuetes.length}`), " / ", QUETES.length)
    ),
    React.createElement(
      "div",
      { className: `min-h-[200px] bg-gradient-to-r from-green-600 to-green-800 rounded-xl p-8 flex items-center justify-center transition-all ${isAnimating ? 'scale-95 opacity-50' : 'scale-100'}` },
      currentCard ? React.createElement("p", { className: "text-lg text-center text-white font-medium" }, currentCard) : React.createElement("p", { className: "text-gray-300 text-center italic" }, 'Cliquez sur "Tirer une quête"')
    ),
    attemptResult && React.createElement(
      "div",
      { className: `bg-gradient-to-r ${attemptResult.success ? 'from-green-600 to-green-800' : 'from-red-600 to-red-800'} rounded-xl p-6 text-white` },
      React.createElement(
        "div",
        { className: "text-center mb-4" },
        React.createElement("div", { className: "text-2xl font-bold mb-2" }, attemptResult.success ? "✅ SUCCÈS" : "❌ ÉCHEC"),
        React.createElement("div", { className: "text-xl" }, attemptResult.stat),
        React.createElement("div", { className: "text-5xl font-bold my-2" }, attemptResult.total, " vs ", attemptResult.difficulty)
      ),
      React.createElement(
        "div",
        { className: "bg-white bg-opacity-20 rounded-lg p-4" },
        React.createElement(
          "div",
          { className: "flex justify-between mb-2" },
          React.createElement("span", null, "Dé :"),
          React.createElement("span", { className: "font-bold" }, attemptResult.diceRoll)
        ),
        React.createElement(
          "div",
          { className: "flex justify-between mb-2" },
          React.createElement("span", null, "Stat de base :"),
          React.createElement("span", { className: "font-bold" }, attemptResult.baseStat > 0 ? `+${attemptResult.baseStat}` : attemptResult.baseStat)
        ),
        React.createElement(
          "div",
          { className: "flex justify-between mb-2" },
          React.createElement("span", null, "États :"),
          React.createElement("span", { className: "font-bold" }, attemptResult.effectsBonus > 0 ? `+${attemptResult.effectsBonus}` : attemptResult.effectsBonus)
        ),
        attemptResult.questBonus > 0 && React.createElement(
          "div",
          { className: "flex justify-between mb-2" },
          React.createElement("span", null, "Bonus quête :"),
          React.createElement("span", { className: "font-bold" }, `+${attemptResult.questBonus}`)
        ),
        React.createElement(
          "div",
          { className: "border-t border-white border-opacity-30 pt-2 mt-2 flex justify-between" },
          React.createElement("span", { className: "font-bold" }, "TOTAL :"),
          React.createElement("span", { className: "font-bold text-2xl" }, attemptResult.total)
        ),
        React.createElement(
          "div",
          { className: "flex justify-between mt-2" },
          React.createElement("span", null, "Difficulté :"),
          React.createElement("span", { className: "font-bold" }, attemptResult.difficulty)
        )
      )
    ),
    showQuestChoice && pendingQuest && React.createElement(
      "div",
      { className: "bg-yellow-50 border-2 border-yellow-400 rounded-xl p-4" },
      React.createElement("h4", { className: "font-bold text-gray-800 mb-3" }, "⚠️ Limite de quêtes atteinte (2 max)"),
      React.createElement("p", { className: "text-sm text-gray-700 mb-4" }, React.createElement("strong", null, "Nouvelle quête:"), ` ${pendingQuest.text}`),
      React.createElement("p", { className: "text-sm text-gray-700 mb-4" }, "Choisissez une option :"),
      React.createElement(
        "div",
        { className: "space-y-2 mb-4" },
        player.quests.map(quest => React.createElement(
          "button",
          {
            key: quest.id,
            onClick: () => handleQuestChoice('replace', quest.id),
            className: "w-full text-left p-3 bg-white border-2 border-gray-300 rounded-lg hover:border-red-500 hover:bg-red-50 transition-colors"
          },
          React.createElement("p", { className: "text-xs text-gray-700" }, `Remplacer: ${quest.text}`)
        ))
      ),
      React.createElement(
        "button",
        {
          onClick: () => handleQuestChoice('refuse'),
          className: "w-full py-2 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700"
        },
        "Refuser la nouvelle quête"
      )
    ),
    React.createElement(
      "div",
      { className: "grid grid-cols-2 gap-4" },
      React.createElement(
        "button",
        {
          onClick: drawCard,
          disabled: isAnimating || showQuestChoice,
          className: "py-4 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors disabled:opacity-50"
        },
        "Tirer une quête"
      ),
      React.createElement(
        "button",
        {
          onClick: resetDeck,
          className: "py-4 bg-gray-600 text-white rounded-xl font-semibold hover:bg-gray-700 transition-colors"
        },
        "Réinitialiser"
      )
    ),
    React.createElement(
      "div",
      null,
      React.createElement("h4", { className: "text-lg font-bold text-gray-800 mb-3" }, `Mes quêtes (${player.quests.length}/2)`),
      player.quests.length === 0 ? React.createElement("p", { className: "text-gray-500 text-center py-4" }, "Aucune quête") : React.createElement(
        "div",
        { className: "space-y-2" },
        player.quests.map(quest => {
          const questInfo = parseQuest(quest.text);
          const isExchangeQuest = questInfo.isExchange;
          const isCombatQuest = questInfo.isCombat;
          const hasEnoughResources = isExchangeQuest ? player[questInfo.resourceKey] >= questInfo.resourceAmount : true;

          return React.createElement(
            "div",
            {
              key: quest.id,
              className: `rounded-lg p-3 border-2 ${isExchangeQuest && !hasEnoughResources ? 'bg-red-50 border-red-300' : 'bg-gray-50 border-gray-300'}`
            },
            React.createElement(
              "div",
              { className: "flex items-start gap-3" },
              React.createElement("input", {
                type: "checkbox",
                checked: false,
                onChange: () => toggleQuestComplete(quest.id),
                disabled: isCombatQuest,
                className: "mt-1 w-5 h-5 cursor-pointer disabled:opacity-50"
              }),
              React.createElement(
                "div",
                { className: "flex-1" },
                React.createElement("p", { className: "text-sm text-gray-700" }, quest.text),
                isExchangeQuest && React.createElement(
                  "p",
                  { className: `text-xs mt-1 font-semibold ${hasEnoughResources ? 'text-green-600' : 'text-red-600'}` },
                  hasEnoughResources ? `✓ Ressources disponibles (${player[questInfo.resourceKey]}/${questInfo.resourceAmount})` : `✗ Ressources insuffisantes (${player[questInfo.resourceKey]}/${questInfo.resourceAmount})`
                ),
                isCombatQuest && React.createElement("p", { className: "text-xs mt-1 font-semibold text-blue-600" }, `Difficulté: ${questInfo.difficulty} en ${questInfo.statName}`)
              ),
              isCombatQuest && React.createElement(
                "button",
                {
                  onClick: () => attemptQuest(quest.id, quest.text),
                  disabled: attemptResult !== null,
                  className: "ml-2 px-4 py-2 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-colors disabled:opacity-50 text-sm whitespace-nowrap"
                },
                "⚔️ Tenter"
              )
            )
          );
        })
      )
    ),
    React.createElement(
      "div",
      { className: "bg-green-50 rounded-xl p-4" },
      React.createElement("p", { className: "text-sm text-gray-700" }, React.createElement("strong", null, "ℹ️ Validation:")),
      React.createElement("p", { className: "text-xs text-gray-600 mt-2" }, "Quêtes d'échange: Cochez pour valider (ressources déduites automatiquement)"),
      React.createElement("p", { className: "text-xs text-gray-600" }, "Quêtes de combat: Cliquez sur 'Tenter' pour lancer le dé d'attaque")
    )
  );
}

function StatistiqueTab() {
  const [currentStat, setCurrentStat] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const drawStat = () => {
    setIsAnimating(true);
    setCurrentStat(null);

    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * STATISTIQUES.length);
      setCurrentStat(STATISTIQUES[randomIndex]);
      setIsAnimating(false);
    }, 300);
  };

  return React.createElement(
    "div",
    { className: "space-y-6" },
    React.createElement("h3", { className: "text-2xl font-bold text-center text-gray-800" }, "Statistique aléatoire"),
    React.createElement(
      "div",
      { className: `min-h-[200px] bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-8 flex items-center justify-center transition-all ${isAnimating ? 'scale-95 opacity-50' : 'scale-100'}` },
      currentStat ? React.createElement("p", { className: "text-4xl text-center text-white font-bold" }, currentStat) : React.createElement("p", { className: "text-gray-300 text-center italic" }, 'Cliquez sur "Tirer une statistique"')
    ),
    React.createElement(
      "button",
      {
        onClick: drawStat,
        disabled: isAnimating,
        className: "w-full py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
      },
      "Tirer une statistique"
    )
  );
}

function DeTab({ player, gameState, updateCurrentPlayer, updatePlayer }) {
  const [moveResult, setMoveResult] = useState(null);
  const [attackResult, setAttackResult] = useState(null);
  const [combatMode, setCombatMode] = useState(null);
  const [selectedOpponent, setSelectedOpponent] = useState(null);
  const [combatStat, setCombatStat] = useState(null);
  const [combatResult, setCombatResult] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const rollMoveDice = () => {
    setIsAnimating(true);
    setMoveResult(null);

    setTimeout(() => {
      const result = Math.floor(Math.random() * 10);
      setMoveResult(result);
      setIsAnimating(false);
    }, 1200);
  };

  const rollAttackDice = () => {
    if (player.usedAttackDice) {
      alert("Vous avez déjà utilisé votre jet d'attaque ce tour !");
      return;
    }

    setIsAnimating(true);
    setAttackResult(null);

    setTimeout(() => {
      const statIndex = Math.floor(Math.random() * STATISTIQUES.length);
      const stat = STATISTIQUES[statIndex];
      const statKey = STAT_MAPPING[stat];

      setTimeout(() => {
        const diceRoll = Math.floor(Math.random() * 10);
        const baseStat = player.baseStats[statKey] || 0;
        const effectsBonus = player.effects.filter(e => e.stat === statKey).reduce((sum, e) => sum + e.delta, 0);
        const total = diceRoll + baseStat + effectsBonus;

        setAttackResult({
          stat: stat,
          statKey: statKey,
          diceRoll: diceRoll,
          baseStat: baseStat,
          effectsBonus: effectsBonus,
          total: total,
          characterName: player.character.name
        });

        updateCurrentPlayer({ usedAttackDice: true });
        setIsAnimating(false);
      }, 600);
    }, 600);
  };

  const startCombat = () => {
    if (player.usedAttackDice) {
      alert("Vous avez déjà utilisé votre jet d'attaque ce tour !");
      return;
    }
    setCombatMode('select_opponent');
  };

  const selectOpponent = (opponentIndex) => {
    setSelectedOpponent(opponentIndex);

    if (player.character.chooseStat) {
      setCombatMode('choose_stat');
    } else {
      const statIndex = Math.floor(Math.random() * STATISTIQUES.length);
      const stat = STATISTIQUES[statIndex];
      const statKey = STAT_MAPPING[stat];
      
      setCombatMode('rolling');
      setCombatStat({ stat: stat, statKey: statKey });
      executeCombat(opponentIndex, statKey, stat);
    }
  };

  const chooseCombatStat = (opponentIndex, statKey, statName) => {
    setCombatMode('rolling');
    setCombatStat({ stat: statName, statKey: statKey });
    executeCombat(opponentIndex, statKey, statName);
  };

  const executeCombat = (opponentIndex, statKey, statName) => {
    setIsAnimating(true);

    setTimeout(() => {
      const opponent = gameState.players[opponentIndex];
      const currentPlayerPV = player.pvCurrent;
      const opponentPV = opponent.pvCurrent;

      const attackerDice = Math.floor(Math.random() * 10);
      const defenderDice = Math.floor(Math.random() * 10);

      const attackerBase = player.baseStats[statKey] || 0;
      const attackerEffects = player.effects.filter(e => e.stat === statKey).reduce((sum, e) => sum + e.delta, 0);
      const attackerTotal = attackerDice + attackerBase + attackerEffects;

      const defenderBase = opponent.baseStats[statKey] || 0;
      const defenderEffects = opponent.effects.filter(e => e.stat === statKey).reduce((sum, e) => sum + e.delta, 0);
      const defenderTotal = defenderDice + defenderBase + defenderEffects;

      const difference = attackerTotal - defenderTotal;

      let result = {
        statName: statName,
        attacker: {
          name: player.playerName,
          dice: attackerDice,
          base: attackerBase,
          effects: attackerEffects,
          total: attackerTotal
        },
        defender: {
          name: opponent.playerName,
          dice: defenderDice,
          base: defenderBase,
          effects: defenderEffects,
          total: defenderTotal
        },
        difference: difference,
        attackerWins: difference > 0
      };

      // Préparer toutes les mises à jour
      let attackerPVChange = 0;
      let defenderPVChange = 0;
      let pdvGained = 0;

      if (difference > 0) {
        // Victoire de l'attaquant
        const damage = Math.abs(difference);
        defenderPVChange = -damage;
        const newDefenderHP = Math.max(0, opponentPV - damage);
        const defenderDied = newDefenderHP === 0;

        if (defenderDied) {
          pdvGained = 1;
          if (player.character.killBonus) {
            pdvGained += player.character.killBonus;
          }
        }

        // Riposte de l'Homme-bête
        if (opponent.character.counterDamage) {
          attackerPVChange -= opponent.character.counterDamage;
          result.riposteDamage = opponent.character.counterDamage;
        }

        result.damage = damage;
        result.defenderDied = defenderDied;
        result.bonusPDV = pdvGained;
      } else if (difference < 0) {
        // Défaite de l'attaquant
        if (!player.character.noCounterDamage) {
          attackerPVChange -= 1;
          result.counterDamage = 1;
        } else {
          result.noDamage = true;
        }
      } else {
        // Égalité
        result.draw = true;
      }

      // Appliquer TOUTES les mises à jour en UNE FOIS
      if (defenderPVChange !== 0) {
        const newDefenderHP = Math.max(0, opponentPV + defenderPVChange);
        updatePlayer(opponentIndex, { pvCurrent: newDefenderHP });
      }

      if (attackerPVChange !== 0 || pdvGained !== 0) {
        const newAttackerHP = Math.max(0, currentPlayerPV + attackerPVChange);
        const updates = { 
          pvCurrent: newAttackerHP,
          usedAttackDice: true
        };
        if (pdvGained > 0) {
          updates.pdv = player.pdv + pdvGained;
        }
        updateCurrentPlayer(updates);
      } else {
        // Aucun changement de PV/PDV mais on marque le dé comme utilisé
        updateCurrentPlayer({ usedAttackDice: true });
      }

      setCombatResult(result);
      setCombatMode('result');
      setIsAnimating(false);
    }, 1200);
  };

  const resetCombat = () => {
    setCombatMode(null);
    setSelectedOpponent(null);
    setCombatStat(null);
    setCombatResult(null);
  };

  const opponents = gameState.players.filter((_, idx) => idx !== gameState.currentTurn);

  if (combatMode === 'select_opponent') {
    return React.createElement(
      "div",
      { className: "space-y-6" },
      React.createElement("h3", { className: "text-2xl font-bold text-center text-gray-800" }, "⚔️ Combat - Sélection d'adversaire"),
      React.createElement(
        "div",
        { className: "space-y-3" },
        opponents.map((opp) => {
          const realIndex = gameState.players.findIndex(p => p.id === opp.id);
          return React.createElement(
            "button",
            {
              key: opp.id,
              onClick: () => selectOpponent(realIndex),
              className: "w-full p-4 bg-red-50 border-2 border-red-300 rounded-xl hover:bg-red-100 transition-colors text-left"
            },
            React.createElement(
              "div",
              { className: "flex justify-between items-center" },
              React.createElement(
                "div",
                null,
                React.createElement("div", { className: "font-bold text-gray-800" }, opp.playerName),
                React.createElement("div", { className: "text-sm text-gray-600" }, opp.character.name)
              ),
              React.createElement(
                "div",
                { className: "text-right" },
                React.createElement("div", { className: "text-2xl font-bold text-red-600" }, `${opp.pvCurrent}/${opp.character.pvMax}`),
                React.createElement("div", { className: "text-xs text-gray-500" }, "PV")
              )
            )
          );
        })
      ),
      React.createElement(
        "button",
        {
          onClick: resetCombat,
          className: "w-full py-3 bg-gray-600 text-white rounded-xl font-semibold hover:bg-gray-700"
        },
        "Annuler"
      )
    );
  }

  if (combatMode === 'choose_stat') {
    return React.createElement(
      "div",
      { className: "space-y-6" },
      React.createElement("h3", { className: "text-2xl font-bold text-center text-gray-800" }, "⚔️ Combat - Choix de la statistique"),
      React.createElement("p", { className: "text-center text-gray-600" }, "Adversaire : ", React.createElement("strong", null, gameState.players[selectedOpponent].playerName)),
      React.createElement(
        "div",
        { className: "grid grid-cols-2 gap-3" },
        Object.entries(STAT_NAMES).map(([key, name]) => React.createElement(
          "button",
          {
            key: key,
            onClick: () => chooseCombatStat(selectedOpponent, key, name),
            className: "py-4 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors"
          },
          name
        ))
      ),
      React.createElement(
        "button",
        {
          onClick: resetCombat,
          className: "w-full py-3 bg-gray-600 text-white rounded-xl font-semibold hover:bg-gray-700"
        },
        "Annuler"
      )
    );
  }

  if (combatMode === 'rolling') {
    return React.createElement(
      "div",
      { className: "space-y-6" },
      React.createElement("h3", { className: "text-2xl font-bold text-center text-gray-800" }, "⚔️ Combat en cours..."),
      React.createElement(
        "div",
        { className: "min-h-[200px] bg-gradient-to-r from-red-600 to-red-800 rounded-xl p-6 flex items-center justify-center" },
        React.createElement("p", { className: "text-white text-xl" }, "⚔️ Lancement du combat...")
      )
    );
  }

  if (combatMode === 'result' && combatResult) {
    return React.createElement(
      "div",
      { className: "space-y-6" },
      React.createElement("h3", { className: "text-2xl font-bold text-center text-gray-800" }, "⚔️ Résultat du Combat"),
      React.createElement(
        "div",
        { className: "bg-gray-100 rounded-xl p-4 mb-4" },
        React.createElement("div", { className: "text-center text-lg font-bold text-gray-700 mb-2" }, `Statistique : ${combatResult.statName}`)
      ),
      React.createElement(
        "div",
        { className: "grid grid-cols-2 gap-4 mb-4" },
        React.createElement(
          "div",
          { className: "bg-blue-50 border-2 border-blue-300 rounded-xl p-4" },
          React.createElement(
            "div",
            { className: "text-center mb-3" },
            React.createElement("div", { className: "font-bold text-gray-700" }, "Attaquant"),
            React.createElement("div", { className: "text-sm text-gray-600" }, combatResult.attacker.name)
          ),
          React.createElement(
            "div",
            { className: "space-y-1 text-sm" },
            React.createElement(
              "div",
              { className: "flex justify-between" },
              React.createElement("span", null, "Dé :"),
              React.createElement("span", { className: "font-bold" }, combatResult.attacker.dice)
            ),
            React.createElement(
              "div",
              { className: "flex justify-between" },
              React.createElement("span", null, "Base :"),
              React.createElement("span", { className: "font-bold" }, combatResult.attacker.base > 0 ? `+${combatResult.attacker.base}` : combatResult.attacker.base)
            ),
            React.createElement(
              "div",
              { className: "flex justify-between" },
              React.createElement("span", null, "États :"),
              React.createElement("span", { className: "font-bold" }, combatResult.attacker.effects > 0 ? `+${combatResult.attacker.effects}` : combatResult.attacker.effects)
            ),
            React.createElement(
              "div",
              { className: "border-t-2 border-blue-300 pt-1 mt-1 flex justify-between" },
              React.createElement("span", { className: "font-bold" }, "Total :"),
              React.createElement("span", { className: "font-bold text-xl text-blue-600" }, combatResult.attacker.total)
            )
          )
        ),
        React.createElement(
          "div",
          { className: "bg-red-50 border-2 border-red-300 rounded-xl p-4" },
          React.createElement(
            "div",
            { className: "text-center mb-3" },
            React.createElement("div", { className: "font-bold text-gray-700" }, "Défenseur"),
            React.createElement("div", { className: "text-sm text-gray-600" }, combatResult.defender.name)
          ),
          React.createElement(
            "div",
            { className: "space-y-1 text-sm" },
            React.createElement(
              "div",
              { className: "flex justify-between" },
              React.createElement("span", null, "Dé :"),
              React.createElement("span", { className: "font-bold" }, combatResult.defender.dice)
            ),
            React.createElement(
              "div",
              { className: "flex justify-between" },
              React.createElement("span", null, "Base :"),
              React.createElement("span", { className: "font-bold" }, combatResult.defender.base > 0 ? `+${combatResult.defender.base}` : combatResult.defender.base)
            ),
            React.createElement(
              "div",
              { className: "flex justify-between" },
              React.createElement("span", null, "États :"),
              React.createElement("span", { className: "font-bold" }, combatResult.defender.effects > 0 ? `+${combatResult.defender.effects}` : combatResult.defender.effects)
            ),
            React.createElement(
              "div",
              { className: "border-t-2 border-red-300 pt-1 mt-1 flex justify-between" },
              React.createElement("span", { className: "font-bold" }, "Total :"),
              React.createElement("span", { className: "font-bold text-xl text-red-600" }, combatResult.defender.total)
            )
          )
        )
      ),
      React.createElement(
        "div",
        { className: `rounded-xl p-6 text-white text-center ${combatResult.draw ? 'bg-gradient-to-r from-gray-600 to-gray-800' : combatResult.attackerWins ? 'bg-gradient-to-r from-green-600 to-green-800' : 'bg-gradient-to-r from-orange-600 to-orange-800'}` },
        combatResult.draw ? React.createElement(
          "div",
          null,
          React.createElement("div", { className: "text-3xl font-bold mb-2" }, "🤝 ÉGALITÉ"),
          React.createElement("div", { className: "text-xl" }, "Aucun dégât infligé")
        ) : combatResult.attackerWins ? React.createElement(
          "div",
          null,
          React.createElement("div", { className: "text-3xl font-bold mb-2" }, "✅ VICTOIRE"),
          React.createElement("div", { className: "text-xl mb-2" }, `${combatResult.attacker.name} inflige ${combatResult.damage} dégâts`),
          combatResult.defenderDied && React.createElement("div", { className: "text-lg mt-2" }, `💀 ${combatResult.defender.name} est mort !`, React.createElement("br", null), `+${combatResult.bonusPDV} PDV`),
          combatResult.riposteDamage && React.createElement("div", { className: "text-sm mt-2 bg-white bg-opacity-20 rounded p-2" }, `⚠️ Riposte : ${combatResult.attacker.name} prend ${combatResult.riposteDamage} dégâts`)
        ) : React.createElement(
          "div",
          null,
          React.createElement("div", { className: "text-3xl font-bold mb-2" }, "🛡️ ÉCHEC"),
          combatResult.noDamage ? React.createElement("div", { className: "text-xl" }, `${combatResult.attacker.name} ne prend pas de dégâts (Pouvoir)`) : React.createElement("div", { className: "text-xl" }, `${combatResult.attacker.name} prend ${combatResult.counterDamage} dégât`)
        )
      ),
      React.createElement(
        "button",
        {
          onClick: resetCombat,
          className: "w-full py-3 bg-gray-600 text-white rounded-xl font-semibold hover:bg-gray-700"
        },
        "Fermer"
      )
    );
  }

  return React.createElement(
    "div",
    { className: "space-y-6" },
    React.createElement("h3", { className: "text-2xl font-bold text-center text-gray-800" }, "Lancés de Dés"),
    React.createElement(
      "div",
      { className: "bg-white border-2 border-gray-300 rounded-xl p-6" },
      React.createElement("h4", { className: "text-lg font-bold text-gray-800 mb-4 text-center" }, "🎲 Dé de Déplacement"),
      React.createElement(
        "div",
        { className: "min-h-[150px] bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 flex flex-col items-center justify-center mb-4" },
        moveResult !== null ? React.createElement(
          React.Fragment,
          null,
          React.createElement("div", { className: "text-7xl font-bold text-white mb-2" }, moveResult),
          moveResult === 0 && React.createElement("div", { className: "text-xl font-bold text-yellow-300" }, "✨ Succès Critique ! ✨")
        ) : React.createElement("p", { className: "text-gray-300 text-center italic" }, "Lancer le dé de déplacement")
      ),
      React.createElement(
        "button",
        {
          onClick: rollMoveDice,
          disabled: isAnimating,
          className: "w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
        },
        "🎲 Lancer Déplacement (0-9)"
      )
    ),
    React.createElement(
      "div",
      { className: "bg-white border-2 border-gray-300 rounded-xl p-6" },
      React.createElement("h4", { className: "text-lg font-bold text-gray-800 mb-4 text-center" }, "⚔️ Dé d'Attaque"),
      player.usedAttackDice && React.createElement(
        "div",
        { className: "mb-4 p-3 bg-yellow-50 border-2 border-yellow-300 rounded-lg text-center" },
        React.createElement("p", { className: "text-sm font-semibold text-yellow-800" }, "⚠️ Jet d'attaque déjà utilisé ce tour")
      ),
      React.createElement(
        "div",
        { className: "min-h-[200px] bg-gradient-to-r from-red-600 to-red-800 rounded-xl p-6 flex flex-col items-center justify-center mb-4" },
        attackResult ? React.createElement(
          "div",
          { className: "w-full" },
          React.createElement(
            "div",
            { className: "text-center mb-4" },
            React.createElement("div", { className: "text-2xl font-bold text-yellow-300 mb-2" }, attackResult.stat),
            React.createElement("div", { className: "text-6xl font-bold text-white mb-4" }, attackResult.total)
          ),
          React.createElement(
            "div",
            { className: "bg-white bg-opacity-20 rounded-lg p-4 text-white" },
            React.createElement(
              "div",
              { className: "flex justify-between items-center mb-2" },
              React.createElement("span", { className: "text-sm" }, "Dé :"),
              React.createElement("span", { className: "font-bold text-lg" }, attackResult.diceRoll)
            ),
            React.createElement(
              "div",
              { className: "flex justify-between items-center mb-2" },
              React.createElement("span", { className: "text-sm" }, "Stat de base :"),
              React.createElement("span", { className: "font-bold" }, attackResult.baseStat > 0 ? `+${attackResult.baseStat}` : attackResult.baseStat)
            ),
            React.createElement(
              "div",
              { className: "flex justify-between items-center mb-2" },
              React.createElement("span", { className: "text-sm" }, "États (Béné/Malé) :"),
              React.createElement("span", { className: `font-bold ${attackResult.effectsBonus >= 0 ? 'text-green-300' : 'text-red-300'}` }, attackResult.effectsBonus > 0 ? `+${attackResult.effectsBonus}` : attackResult.effectsBonus)
            ),
            React.createElement(
              "div",
              { className: "border-t border-white border-opacity-30 pt-2 mt-2 flex justify-between items-center" },
              React.createElement("span", { className: "text-sm font-bold" }, "TOTAL :"),
              React.createElement("span", { className: "font-bold text-2xl text-yellow-300" }, attackResult.total)
            )
          )
        ) : React.createElement("p", { className: "text-gray-300 text-center italic" }, "Lancer le dé d'attaque")
      ),
      React.createElement(
        "button",
        {
          onClick: rollAttackDice,
          disabled: isAnimating || player.usedAttackDice,
          className: "w-full py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors disabled:opacity-50 mb-2"
        },
        "⚔️ Lancer Attaque (Stat + Dé)"
      ),
      React.createElement(
        "button",
        {
          onClick: startCombat,
          disabled: isAnimating || player.usedAttackDice || gameState.players.length < 2,
          className: "w-full py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors disabled:opacity-50"
        },
        "⚔️ Combat contre un joueur"
      ),
      React.createElement(
        "div",
        { className: "mt-4 p-3 bg-blue-50 rounded-lg" },
        React.createElement("p", { className: "text-xs font-bold text-gray-700 mb-2" }, "💡 Bonus de Pouvoir (à appliquer manuellement):"),
        React.createElement(
          "ul",
          { className: "text-xs text-gray-600 space-y-1" },
          player.character.name === "Le Chasseur" && React.createElement("li", null, "• +1 vs monstres de quête (déjà appliqué automatiquement)"),
          player.character.name === "Le Chasseur" && React.createElement("li", null, "• +1 vs territoires à distance (à ajouter manuellement)"),
          player.character.name === "Le Chevalier" && React.createElement("li", null, "• +1 vs territoires neutres (à ajouter manuellement)"),
          player.character.name === "L'Homme-bête" && React.createElement("li", null, "• Peut sacrifier des PV pour augmenter le jet"),
          (!["Le Chasseur", "Le Chevalier", "L'Homme-bête"].includes(player.character.name)) && React.createElement("li", null, "• Aucun bonus direct d'attaque")
        )
      )
    )
  );
}

function PersonnageTab({ player, updateCurrentPlayer }) {
  const [showAddEffect, setShowAddEffect] = useState(false);
  const [newEffect, setNewEffect] = useState({
    type: 'BLESS',
    stat: 'endurance',
    name: '',
    description: ''
  });

  const adjustPV = (delta) => {
    const newPV = Math.max(0, Math.min(player.character.pvMax, player.pvCurrent + delta));
    updateCurrentPlayer({ pvCurrent: newPV });
  };

  const resetPV = () => {
    updateCurrentPlayer({ pvCurrent: player.character.pvMax });
  };

  const addEffect = () => {
    if (!newEffect.name.trim()) {
      alert("Veuillez donner un nom à l'état");
      return;
    }

    const effect = {
      id: `effect_${Date.now()}`,
      type: newEffect.type,
      stat: newEffect.stat,
      delta: newEffect.type === 'BLESS' ? 2 : -2,
      name: newEffect.name.trim(),
      description: newEffect.description.trim(),
      createdAt: Date.now()
    };

    updateCurrentPlayer({ effects: [...player.effects, effect] });
    setNewEffect({ type: 'BLESS', stat: 'endurance', name: '', description: '' });
    setShowAddEffect(false);
  };

  const removeEffect = (effectId) => {
    if (confirm("Supprimer cet état ?")) {
      updateCurrentPlayer({ effects: player.effects.filter(e => e.id !== effectId) });
    }
  };

  return React.createElement(
    "div",
    { className: "space-y-6" },
    React.createElement(
      "div",
      { className: "text-center" },
      React.createElement("h2", { className: "text-3xl font-bold text-gray-800" }, player.character.name),
      React.createElement("p", { className: "text-gray-600" }, player.playerName)
    ),
    React.createElement(
      "div",
      { className: "bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl p-6 text-white" },
      React.createElement(
        "div",
        { className: "text-center mb-4" },
        React.createElement("div", { className: "text-sm font-semibold mb-2" }, "Points de Vie"),
        React.createElement("div", { className: "text-5xl font-bold" }, `${player.pvCurrent} / ${player.character.pvMax}`)
      ),
      React.createElement(
        "div",
        { className: "grid grid-cols-3 gap-2" },
        React.createElement(
          "button",
          {
            onClick: () => adjustPV(-1),
            className: "bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg py-3 font-semibold text-lg"
          },
          "-1"
        ),
        React.createElement(
          "button",
          {
            onClick: resetPV,
            className: "bg-white text-red-600 rounded-lg py-3 font-semibold text-sm"
          },
          "Reset"
        ),
        React.createElement(
          "button",
          {
            onClick: () => adjustPV(1),
            className: "bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg py-3 font-semibold text-lg"
          },
          "+1"
        )
      )
    ),
    React.createElement(
      "div",
      { className: "bg-gradient-to-r from-amber-500 to-yellow-500 rounded-2xl p-6 text-white" },
      React.createElement("h3", { className: "text-xl font-bold mb-4 text-center" }, "Ressources & Progression"),
      React.createElement(
        "div",
        { className: "grid grid-cols-2 gap-3" },
        React.createElement(
          "div",
          { className: "bg-white bg-opacity-20 rounded-lg p-3" },
          React.createElement("div", { className: "text-sm font-semibold mb-2 text-center" }, "🪙 Or"),
          React.createElement("div", { className: "text-3xl font-bold text-center mb-2" }, player.or),
          React.createElement(
            "div",
            { className: "flex gap-2" },
            React.createElement(
              "button",
              {
                onClick: () => updateCurrentPlayer({ or: Math.max(0, player.or - 1) }),
                className: "flex-1 bg-white bg-opacity-20 hover:bg-opacity-30 rounded py-2 font-semibold"
              },
              "-1"
            ),
            React.createElement(
              "button",
              {
                onClick: () => updateCurrentPlayer({ or: player.or + 1 }),
                className: "flex-1 bg-white bg-opacity-20 hover:bg-opacity-30 rounded py-2 font-semibold"
              },
              "+1"
            )
          )
        ),
        React.createElement(
          "div",
          { className: "bg-white bg-opacity-20 rounded-lg p-3" },
          React.createElement("div", { className: "text-sm font-semibold mb-2 text-center" }, "🌳 Cuivre"),
          React.createElement("div", { className: "text-3xl font-bold text-center mb-2" }, player.cuivre),
          React.createElement(
            "div",
            { className: "flex gap-2" },
            React.createElement(
              "button",
              {
                onClick: () => updateCurrentPlayer({ cuivre: Math.max(0, player.cuivre - 1) }),
                className: "flex-1 bg-white bg-opacity-20 hover:bg-opacity-30 rounded py-2 font-semibold"
              },
              "-1"
            ),
            React.createElement(
              "button",
              {
                onClick: () => updateCurrentPlayer({ cuivre: player.cuivre + 1 }),
                className: "flex-1 bg-white bg-opacity-20 hover:bg-opacity-30 rounded py-2 font-semibold"
              },
              "+1"
            )
          )
        ),
        React.createElement(
          "div",
          { className: "bg-white bg-opacity-20 rounded-lg p-3" },
          React.createElement("div", { className: "text-sm font-semibold mb-2 text-center" }, "🏜️ Argent"),
          React.createElement("div", { className: "text-3xl font-bold text-center mb-2" }, player.argent),
          React.createElement(
            "div",
            { className: "flex gap-2" },
            React.createElement(
              "button",
              {
                onClick: () => updateCurrentPlayer({ argent: Math.max(0, player.argent - 1) }),
                className: "flex-1 bg-white bg-opacity-20 hover:bg-opacity-30 rounded py-2 font-semibold"
              },
              "-1"
            ),
            React.createElement(
              "button",
              {
                onClick: () => updateCurrentPlayer({ argent: player.argent + 1 }),
                className: "flex-1 bg-white bg-opacity-20 hover:bg-opacity-30 rounded py-2 font-semibold"
              },
              "+1"
            )
          )
        ),
        React.createElement(
          "div",
          { className: "bg-white bg-opacity-20 rounded-lg p-3" },
          React.createElement("div", { className: "text-sm font-semibold mb-2 text-center" }, "⛰️ Obsidienne"),
          React.createElement("div", { className: "text-3xl font-bold text-center mb-2" }, player.obsidienne),
          React.createElement(
            "div",
            { className: "flex gap-2" },
            React.createElement(
              "button",
              {
                onClick: () => updateCurrentPlayer({ obsidienne: Math.max(0, player.obsidienne - 1) }),
                className: "flex-1 bg-white bg-opacity-20 hover:bg-opacity-30 rounded py-2 font-semibold"
              },
              "-1"
            ),
            React.createElement(
              "button",
              {
                onClick: () => updateCurrentPlayer({ obsidienne: player.obsidienne + 1 }),
                className: "flex-1 bg-white bg-opacity-20 hover:bg-opacity-30 rounded py-2 font-semibold"
              },
              "+1"
            )
          )
        ),
        React.createElement(
          "div",
          { className: "bg-white bg-opacity-20 rounded-lg p-3" },
          React.createElement("div", { className: "text-sm font-semibold mb-2 text-center" }, "🏆 PDV"),
          React.createElement("div", { className: "text-3xl font-bold text-center mb-2" }, player.pdv),
          React.createElement(
            "div",
            { className: "flex gap-2" },
            React.createElement(
              "button",
              {
                onClick: () => updateCurrentPlayer({ pdv: Math.max(0, player.pdv - 1) }),
                className: "flex-1 bg-white bg-opacity-20 hover:bg-opacity-30 rounded py-2 font-semibold"
              },
              "-1"
            ),
            React.createElement(
              "button",
              {
                onClick: () => updateCurrentPlayer({ pdv: player.pdv + 1 }),
                className: "flex-1 bg-white bg-opacity-20 hover:bg-opacity-30 rounded py-2 font-semibold"
              },
              "+1"
            )
          )
        ),
        React.createElement(
          "div",
          { className: "bg-white bg-opacity-20 rounded-lg p-3" },
          React.createElement("div", { className: "text-sm font-semibold mb-2 text-center" }, "🎲 Tour"),
          React.createElement("div", { className: "text-3xl font-bold text-center mb-2" }, player.tourPlateau),
          React.createElement(
            "div",
            { className: "flex gap-2" },
            React.createElement(
              "button",
              {
                onClick: () => updateCurrentPlayer({ tourPlateau: Math.max(0, player.tourPlateau - 1) }),
                className: "flex-1 bg-white bg-opacity-20 hover:bg-opacity-30 rounded py-2 font-semibold"
              },
              "-1"
            ),
            React.createElement(
              "button",
              {
                onClick: () => updateCurrentPlayer({ tourPlateau: player.tourPlateau + 1 }),
                className: "flex-1 bg-white bg-opacity-20 hover:bg-opacity-30 rounded py-2 font-semibold"
              },
              "+1"
            )
          )
        )
      )
    ),
    React.createElement(
      "div",
      null,
      React.createElement("h3", { className: "text-xl font-bold text-gray-800 mb-3" }, "Statistiques"),
      React.createElement(
        "div",
        { className: "space-y-2" },
        Object.entries(STAT_NAMES).map(([key, name]) => {
          const base = player.baseStats[key] || 0;
          const effectsBonus = player.effects.filter(e => e.stat === key).reduce((sum, e) => sum + e.delta, 0);
          const total = base + effectsBonus;

          return React.createElement(
            "div",
            { key: key, className: "bg-gray-50 rounded-lg p-3 flex items-center justify-between" },
            React.createElement("span", { className: "font-semibold text-gray-700" }, name),
            React.createElement(
              "div",
              { className: "flex items-center gap-3" },
              React.createElement("span", { className: "text-sm text-gray-500" }, `Base: ${base > 0 ? `+${base}` : base}`),
              effectsBonus !== 0 && React.createElement("span", { className: `text-sm ${effectsBonus > 0 ? 'text-green-600' : 'text-red-600'}` }, `États: ${effectsBonus > 0 ? `+${effectsBonus}` : effectsBonus}`),
              React.createElement("span", { className: `font-bold text-lg ${total >= 0 ? 'text-green-600' : 'text-red-600'}` }, `= ${total > 0 ? `+${total}` : total}`)
            )
          );
        })
      )
    ),
    React.createElement(
      "div",
      null,
      React.createElement(
        "div",
        { className: "flex items-center justify-between mb-3" },
        React.createElement("h3", { className: "text-xl font-bold text-gray-800" }, `États actifs (${player.effects.length})`),
        React.createElement(
          "button",
          {
            onClick: () => setShowAddEffect(!showAddEffect),
            className: "px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 text-sm"
          },
          showAddEffect ? '✕ Annuler' : '+ Ajouter'
        )
      ),
      showAddEffect && React.createElement(
        "div",
        { className: "bg-gray-50 rounded-xl p-4 mb-4" },
        React.createElement(
          "div",
          { className: "space-y-3" },
          React.createElement(
            "div",
            { className: "grid grid-cols-2 gap-2" },
            React.createElement(
              "button",
              {
                onClick: () => setNewEffect({ ...newEffect, type: 'BLESS' }),
                className: `py-2 rounded-lg font-semibold ${newEffect.type === 'BLESS' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700'}`
              },
              "✨ Bénédiction (+2)"
            ),
            React.createElement(
              "button",
              {
                onClick: () => setNewEffect({ ...newEffect, type: 'CURSE' }),
                className: `py-2 rounded-lg font-semibold ${newEffect.type === 'CURSE' ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700'}`
              },
              "💀 Malédiction (-2)"
            )
          ),
          React.createElement(
            "select",
            {
              value: newEffect.stat,
              onChange: (e) => setNewEffect({ ...newEffect, stat: e.target.value }),
              className: "w-full px-3 py-2 border-2 border-gray-300 rounded-lg"
            },
            Object.entries(STAT_NAMES).map(([key, name]) => React.createElement("option", { key: key, value: key }, name))
          ),
          React.createElement("input", {
            type: "text",
            value: newEffect.name,
            onChange: (e) => setNewEffect({ ...newEffect, name: e.target.value }),
            placeholder: "Nom de l'état",
            className: "w-full px-3 py-2 border-2 border-gray-300 rounded-lg"
          }),
          React.createElement("textarea", {
            value: newEffect.description,
            onChange: (e) => setNewEffect({ ...newEffect, description: e.target.value }),
            placeholder: "Description (optionnel)",
            rows: "2",
            className: "w-full px-3 py-2 border-2 border-gray-300 rounded-lg"
          }),
          React.createElement(
            "button",
            {
              onClick: addEffect,
              className: "w-full py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700"
            },
            "Ajouter l'état"
          )
        )
      ),
      player.effects.length === 0 ? React.createElement("p", { className: "text-gray-500 text-center py-4" }, "Aucun état actif") : React.createElement(
        "div",
        { className: "space-y-2" },
        player.effects.map(effect => React.createElement(
          "div",
          {
            key: effect.id,
            className: `rounded-lg p-3 ${effect.type === 'BLESS' ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'}`
          },
          React.createElement(
            "div",
            { className: "flex items-start justify-between" },
            React.createElement(
              "div",
              { className: "flex-1" },
              React.createElement(
                "div",
                { className: "flex items-center gap-2 mb-1" },
                React.createElement("span", { className: "font-bold text-gray-800" }, `${effect.type === 'BLESS' ? '✨' : '💀'} ${effect.name}`)
              ),
              React.createElement("p", { className: "text-sm text-gray-600" }, `${STAT_NAMES[effect.stat]}: ${effect.delta > 0 ? `+${effect.delta}` : effect.delta}`),
              effect.description && React.createElement("p", { className: "text-xs text-gray-500 mt-1" }, effect.description)
            ),
            React.createElement(
              "button",
              {
                onClick: () => removeEffect(effect.id),
                className: "ml-2 px-3 py-1 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700"
              },
              "Supprimer"
            )
          )
        ))
      )
    ),
    React.createElement(
      "div",
      null,
      React.createElement("h3", { className: "text-xl font-bold text-gray-800 mb-3" }, "Capacités"),
      React.createElement(
        "div",
        { className: "bg-blue-50 rounded-xl p-4" },
        React.createElement("p", { className: "text-sm text-gray-600 mb-3" }, React.createElement("strong", null, "Rôle:"), ` ${player.character.role}`),
        React.createElement("p", { className: "text-sm text-gray-700 mb-4 italic" }, player.character.concept),
        React.createElement(
          "div",
          { className: "space-y-2" },
          player.character.skills.map((skill, idx) => React.createElement("div", { key: idx, className: "text-sm text-gray-700 bg-white rounded p-2" }, `• ${skill}`))
        ),
        React.createElement("p", { className: "text-xs text-gray-600 mt-4 italic" }, React.createElement("strong", null, "Style:"), ` ${player.character.style}`)
      )
    ),
    React.createElement(
      "div",
      null,
      React.createElement("h3", { className: "text-xl font-bold text-gray-800 mb-3" }, `Compétences (${player.skills.length})`),
      React.createElement(
        "div",
        { className: "space-y-2" },
        player.skills.map(skill => React.createElement(
          "div",
          { key: skill.id, className: "bg-gray-50 rounded-lg p-3 flex items-center justify-between" },
          React.createElement("p", { className: "text-sm text-gray-700 flex-1" }, skill.description),
          React.createElement(
            "button",
            {
              onClick: () => {
                const newSkills = player.skills.map(s => s.id === skill.id ? { ...s, status: s.status === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE' } : s);
                updateCurrentPlayer({ skills: newSkills });
              },
              className: `ml-3 px-3 py-1 rounded-lg font-semibold text-xs ${skill.status === 'AVAILABLE' ? 'bg-green-600 text-white' : 'bg-gray-400 text-white'}`
            },
            skill.status === 'AVAILABLE' ? 'Dispo' : 'Indispo'
          )
        ))
      )
    ),
    React.createElement(
      "div",
      null,
      React.createElement("h3", { className: "text-xl font-bold text-gray-800 mb-3" }, `Mes quêtes (${player.quests.length}/2)`),
      player.quests.length === 0 ? React.createElement("p", { className: "text-gray-500 text-center py-4" }, "Aucune quête") : React.createElement(
        "div",
        { className: "space-y-2" },
        player.quests.map(quest => React.createElement(
          "div",
          {
            key: quest.id,
            className: `rounded-lg p-3 border-2 ${quest.completed ? 'bg-green-50 border-green-300' : 'bg-gray-50 border-gray-300'}`
          },
          React.createElement(
            "div",
            { className: "flex items-start gap-3" },
            React.createElement("input", {
              type: "checkbox",
              checked: quest.completed,
              onChange: () => {
                const newQuests = player.quests.map(q => q.id === quest.id ? { ...q, completed: !q.completed } : q);
                updateCurrentPlayer({ quests: newQuests });
              },
              className: "mt-1 w-5 h-5 cursor-pointer"
            }),
            React.createElement("p", { className: `text-sm flex-1 ${quest.completed ? 'line-through text-gray-500' : 'text-gray-700'}` }, quest.text)
          )
        ))
      )
    )
  );
}

const root = createRoot(document.getElementById('root'));
root.render(React.createElement(TurnBasedGameApp));
