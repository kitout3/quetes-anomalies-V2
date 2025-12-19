# 📁 ARCHITECTURE MODULAIRE - Guide Complet

## 🎯 STRUCTURE DES FICHIERS

```
votre-projet/
├── index.html              ← Point d'entrée (charge tout dans l'ordre)
├── gameData.js             ← Données : Personnages, Anomalies, Quêtes
├── rulesEngine.js          ← Moteur de règles (ne jamais modifier sauf bug)
├── characterRules.js       ← Règles par personnage (ajouter nouveaux persos ici)
└── app.js                  ← Application React (UI, composants, logique)
```

## 📦 CONTENU DE CHAQUE FICHIER

### **1. gameData.js** (Données statiques)
- ✅ `CHARACTERS` - Définition des 6 personnages
- ✅ `ANOMALIES` - Liste des cartes anomalies
- ✅ `QUETES` - Liste des cartes quêtes
- ✅ `STATISTIQUES` - Noms des stats
- ✅ `STAT_NAMES` - Mapping clés → noms
- ✅ `STAT_MAPPING` - Mapping noms → clés
- ✅ `RESOURCE_MAPPING` - Ressources du jeu
- ✅ `parseAnomaly()` - Parser une carte anomalie
- ✅ `parseQuest()` - Parser une carte quête

**Modifier ce fichier pour :**
- Ajouter un nouveau personnage
- Modifier les stats d'un personnage existant
- Ajouter des anomalies/quêtes
- Ajouter de nouvelles ressources

### **2. rulesEngine.js** (Moteur de jeu)
- ✅ `ACTION_TYPES` - Types d'actions possibles
- ✅ `HOOKS` - Points d'extension du jeu
- ✅ `RulesEngine` class - Gère le pipeline de résolution
- ✅ `rulesEngine` - Instance singleton

**NE PAS MODIFIER** sauf pour :
- Ajouter un nouveau type d'action
- Ajouter un nouveau hook
- Corriger un bug du moteur

### **3. characterRules.js** (Logique métier)
- ✅ `chasseurRules` - Règles du Chasseur
- ✅ `marchandRules` - Règles du Marchand
- ✅ `hommeBeteRules` - Règles de l'Homme-bête
- ✅ `chevalierRules` - Règles du Chevalier
- ✅ `vicaireRules` - Règles du Vicaire
- ✅ `heretiqueRules` - Règles de l'Hérétique
- ✅ `characterRulesModules` - Export de tous les modules

**Modifier ce fichier pour :**
- Ajouter un nouveau personnage
- Modifier les compétences d'un personnage
- Ajouter des sorts/pouvoirs

### **4. app.js** (Interface utilisateur)
- ✅ Storage (saveGame, loadGame, etc.)
- ✅ Composants React (HomeScreen, SetupScreen, etc.)
- ✅ Logique de jeu (tours, combats, quêtes)

**Modifier ce fichier pour :**
- Changer l'interface utilisateur
- Ajouter de nouveaux écrans
- Modifier la logique de gameplay

### **5. index.html** (Chargement)
- ✅ Charge React, Tailwind
- ✅ Charge les 4 fichiers JS **dans le bon ordre**
- ✅ Configure le viewport mobile

**Modifier ce fichier pour :**
- Changer le titre
- Ajouter des meta tags
- Changer l'ordre de chargement (ATTENTION !)

## 🆕 AJOUTER UN NOUVEAU PERSONNAGE

### Étape 1: Définir le personnage dans `gameData.js`

```javascript
// Dans CHARACTERS, ajouter :
NOUVEAU_PERSO: {
  name: "Le Nouveau",
  pvMax: 8,
  role: "Rôle – Spécialité – Style",
  concept: "Description du concept.",
  skills: [
    "Compétence 1",
    "Compétence 2",
    "Compétence 3"
  ],
  style: "Style de jeu.",
  // Flags spéciaux (optionnels) :
  questBonus: 1,           // Bonus sur les quêtes
  noCounterDamage: true,   // Pas de contre-dégât
  counterDamage: 1,        // Riposte X dégâts
  chooseStat: true,        // Choisir la stat en combat
  killBonus: 1             // Bonus PDV sur kill
}
```

### Étape 2: Créer les règles dans `characterRules.js`

```javascript
// Ajouter un nouveau module :
const nouveauPersoRules = {
  // Hook au début du tour
  onTurnStart(ctx, gameState) {
    // Logique au début du tour
  },
  
  // Hook au passage Départ
  onPassStart(ctx, gameState) {
    const actor = gameState.players[ctx.actorIndex];
    // Ex: Gagner de l'or, recharger compétence
    actor.or = (actor.or || 0) + 5;
  },
  
  // Hook avant choix de stat
  onBeforeChooseStat(ctx, gameState) {
    // Ex: Choisir librement la stat
    if (ctx.type === 'COMBAT') {
      ctx.canChooseStat = true;
    }
  },
  
  // Hook calcul des totaux
  onComputeTotals(ctx, gameState) {
    // Ex: Bonus sur certaines actions
    if (ctx.type === 'QUEST_ATTEMPT') {
      ctx.bonuses = ctx.bonuses || {};
      ctx.bonuses[ctx.statKey] = (ctx.bonuses[ctx.statKey] || 0) + 2;
    }
  },
  
  // Hook après résolution
  onAfterResolve(ctx, gameState) {
    // Ex: Se soigner en cas de victoire
    if (ctx.actorWins) {
      const actor = gameState.players[ctx.actorIndex];
      const healAmount = Math.min(3, actor.character.pvMax - actor.pvCurrent);
      ctx.actorPVChange = (ctx.actorPVChange || 0) + healAmount;
    }
  },
  
  // Hook sur kill
  onKill(ctx, gameState) {
    // Ex: Bonus PDV sur kill
    ctx.pdvGained = (ctx.pdvGained || 0) + 2;
  },
  
  // Hook validation
  onValidate(ctx, gameState) {
    // Ex: Vérifier ressources pour une action spéciale
    if (ctx.type === 'SPECIAL_ACTION') {
      const actor = gameState.players[ctx.actorIndex];
      if (actor.or < 10) {
        ctx.validationError = "Or insuffisant (requis: 10)";
      }
    }
  }
};

// Puis ajouter dans characterRulesModules :
const characterRulesModules = {
  CHASSEUR: chasseurRules,
  MARCHAND: marchandRules,
  HOMME_BETE: hommeBeteRules,
  CHEVALIER: chevalierRules,
  VICAIRE: vicaireRules,
  HERETIQUE: heretiqueRules,
  NOUVEAU_PERSO: nouveauPersoRules  // ← AJOUTER ICI
};
```

### Étape 3: Ajouter skillsState si nécessaire dans `app.js`

```javascript
// Dans handleCharacterSelected, fonction skillsState :
if (characterKey === 'NOUVEAU_PERSO') {
  skillsState.push({
    id: 'nouveau_skill',
    name: 'Super Pouvoir',
    description: 'Description - Coût: X ressources',
    available: true,
    cooldownType: 'PASS_START'
  });
}
```

## 🎨 AJOUTER UN NOUVEAU SORT/POUVOIR

### Pour un personnage existant

Dans `characterRules.js`, modifier le module du personnage :

```javascript
const vicaireRules = {
  // ... hooks existants ...
  
  // Ajouter un nouveau hook
  onBeforeRoll(ctx, gameState) {
    // Nouveau pouvoir : Peut doubler le dé 1x par partie
    const actor = gameState.players[ctx.actorIndex];
    
    if (actor.specialUsed?.doubleDice) {
      return; // Déjà utilisé
    }
    
    // Logique pour activer le pouvoir
    // (Nécessiterait un dialogue UI)
  }
};
```

### Pour un système global (sorts, items, etc.)

1. Créer un nouveau fichier `spells.js` :

```javascript
const SPELLS = {
  FIREBALL: {
    name: "Boule de feu",
    cost: { or: 5 },
    effect: (ctx, gameState) => {
      // Infliger 3 dégâts
      ctx.targetPVChange = (ctx.targetPVChange || 0) - 3;
    }
  },
  HEAL: {
    name: "Soin",
    cost: { or: 3 },
    effect: (ctx, gameState) => {
      // Soigner 2 PV
      const actor = gameState.players[ctx.actorIndex];
      const heal = Math.min(2, actor.character.pvMax - actor.pvCurrent);
      ctx.actorPVChange = (ctx.actorPVChange || 0) + heal;
    }
  }
};
```

2. Charger dans `index.html` :

```html
<script src="gameData.js"></script>
<script src="spells.js"></script>     ← NOUVEAU
<script src="rulesEngine.js"></script>
```

3. Utiliser dans `characterRules.js` ou `app.js`.

## 📋 HOOKS DISPONIBLES

### Hooks d'événements
- `onTurnStart` - Début du tour du joueur
- `onPassStart` - Passage case Départ
- `onKill` - Un joueur/monstre est tué
- `onQuestComplete` - Quête terminée
- `onTerritoryCaptured` - Territoire capturé
- `onEffectApply` - Effet (bénédiction/malédiction) appliqué

### Hooks de pipeline
- `onValidate` - Valider si l'action est possible
- `onBeforeChooseStat` - Avant choix de stat
- `onAfterChooseStat` - Après choix de stat
- `onBeforeRoll` - Avant jet de dé
- `onAfterRoll` - Après jet de dé
- `onComputeTotals` - Calcul des bonus/totaux
- `onBeforeResolve` - Avant résolution (appliquer dégâts)
- `onAfterResolve` - Après résolution

### Ordre d'exécution

```
Action déclenchée
    ↓
1. onValidate
    ↓
2. onBeforeChooseStat
    ↓
3. onAfterChooseStat
    ↓
4. onBeforeRoll
    ↓
5. [Jet de dé]
    ↓
6. onAfterRoll
    ↓
7. onComputeTotals
    ↓
8. onBeforeResolve
    ↓
9. [Résolution]
    ↓
10. onAfterResolve
    ↓
11. onKill (si applicable)
12. onQuestComplete (si applicable)
13. onTerritoryCaptured (si applicable)
```

## 🧪 TESTER VOS MODIFICATIONS

### 1. Test personnage
```javascript
// Dans la console navigateur (F12) :
console.log(CHARACTERS.NOUVEAU_PERSO);
// Doit afficher la définition du personnage
```

### 2. Test règles
```javascript
console.log(characterRulesModules.NOUVEAU_PERSO);
// Doit afficher les hooks
```

### 3. Test en jeu
1. Créer nouvelle partie
2. Choisir le nouveau personnage
3. Vérifier stats initiales
4. Tester les compétences

## ⚠️ PIÈGES COURANTS

### ❌ Ordre de chargement incorrect
```html
<!-- MAUVAIS -->
<script src="app.js"></script>
<script src="gameData.js"></script>

<!-- BON -->
<script src="gameData.js"></script>
<script src="app.js"></script>
```

### ❌ Oublier d'ajouter dans characterRulesModules
```javascript
// Créer le module
const nouveauRules = { ... };

// OUBLIER ÇA = ne marchera pas :
const characterRulesModules = {
  ...,
  NOUVEAU_PERSO: nouveauRules  // ← NE PAS OUBLIER
};
```

### ❌ Hooks sans vérification de type
```javascript
// MAUVAIS - S'exécute tout le temps
onComputeTotals(ctx, gameState) {
  ctx.bonuses[ctx.statKey] += 2; // Appliqué partout !
}

// BON - Vérifier le contexte
onComputeTotals(ctx, gameState) {
  if (ctx.type === 'QUEST_ATTEMPT') { // Seulement sur quêtes
    ctx.bonuses[ctx.statKey] = (ctx.bonuses[ctx.statKey] || 0) + 2;
  }
}
```

## 📊 BÉNÉFICES DE L'ARCHITECTURE

### ✅ Séparation des responsabilités
- **gameData.js** : Contenu (facile à éditer pour game designers)
- **rulesEngine.js** : Logique (ne jamais toucher)
- **characterRules.js** : Gameplay (ajouter pouvoirs facilement)
- **app.js** : Interface (designers UI)

### ✅ Facilité d'ajout
- Nouveau personnage : 2 fichiers à modifier
- Nouveau sort : 1 fichier à créer + 1 ligne HTML
- Nouveaux items : même principe

### ✅ Testabilité
- Tester un personnage sans recharger tout
- Désactiver un personnage = retirer 2 lignes
- Copier/coller entre projets

### ✅ Collaboration
- Designer : gameData.js + characterRules.js
- Développeur UI : app.js
- Artiste : assets (non inclus ici)
- Aucun conflit Git !

## 🚀 WORKFLOW RECOMMANDÉ

### Ajouter un personnage
1. ✏️ Définir dans `gameData.js` (5 min)
2. ✏️ Coder règles dans `characterRules.js` (15-30 min)
3. ✏️ Ajouter UI si nécessaire dans `app.js` (10-20 min)
4. 🧪 Tester (10 min)
5. ✅ Commit

### Modifier un personnage
1. ✏️ Trouver dans `characterRules.js`
2. ✏️ Modifier le hook concerné
3. 🧪 Tester
4. ✅ Commit

### Debug
1. 🔍 Console navigateur (F12)
2. 🔍 Vérifier "✅ Moteur de règles initialisé"
3. 🔍 Tester hooks avec `console.log` dans `characterRules.js`
4. 🔍 Vérifier `ctx` dans les hooks

## 📚 RESSOURCES

- **Hook reference** : Voir section "Hooks disponibles"
- **Exemples** : Lire les 6 personnages existants
- **Contexte (ctx)** : Voir `rulesEngine.js` ligne 15-30

Votre jeu est maintenant **100% modulaire et extensible** ! 🎉
