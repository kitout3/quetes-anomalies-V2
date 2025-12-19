# 🚀 DÉMARRAGE RAPIDE - Architecture Modulaire

## ✅ VOUS AVEZ 5 FICHIERS

```
📁 Votre Projet
├── 📄 index.html           ← Chargeur principal (ouvrir dans navigateur)
├── 📦 gameData.js          ← PERSONNAGES, Anomalies, Quêtes
├── ⚙️ rulesEngine.js       ← Moteur de jeu (ne pas toucher)
├── 🎮 characterRules.js    ← Compétences des personnages
└── 🖥️ app.js               ← Interface utilisateur
```

---

## 🎯 POUR AJOUTER UN NOUVEAU PERSONNAGE

### 1️⃣ Ouvrir `gameData.js`

**Trouver la section `CHARACTERS`** et ajouter :

```javascript
const CHARACTERS = {
  CHASSEUR: { ... },
  MARCHAND: { ... },
  // ... autres personnages ...
  
  // ⬇️ AJOUTER ICI ⬇️
  MON_PERSO: {
    name: "Mon Personnage",
    pvMax: 8,
    role: "Rôle – Style de jeu",
    concept: "Description du concept.",
    skills: [
      "Compétence 1",
      "Compétence 2", 
      "Compétence 3"
    ],
    style: "Style de jeu."
  }
};
```

### 2️⃣ Ouvrir `characterRules.js`

**À la fin du fichier, ajouter :**

```javascript
// ============================================================================
// MON PERSONNAGE - Description
// ============================================================================
const monPersoRules = {
  // Passage case Départ : Gagner 5 or
  onPassStart(ctx, gameState) {
    const actor = gameState.players[ctx.actorIndex];
    actor.or = (actor.or || 0) + 5;
  },
  
  // Bonus +2 sur les quêtes
  onComputeTotals(ctx, gameState) {
    if (ctx.type === 'QUEST_ATTEMPT') {
      ctx.bonuses = ctx.bonuses || {};
      ctx.bonuses[ctx.statKey] = (ctx.bonuses[ctx.statKey] || 0) + 2;
    }
  },
  
  // Se soigne de 3 PV en victoire
  onAfterResolve(ctx, gameState) {
    if (ctx.actorWins) {
      const actor = gameState.players[ctx.actorIndex];
      const heal = Math.min(3, actor.character.pvMax - actor.pvCurrent);
      ctx.actorPVChange = (ctx.actorPVChange || 0) + heal;
    }
  }
};

// ⬇️ PUIS AJOUTER ICI ⬇️
const characterRulesModules = {
  CHASSEUR: chasseurRules,
  MARCHAND: marchandRules,
  HOMME_BETE: hommeBeteRules,
  CHEVALIER: chevalierRules,
  VICAIRE: vicaireRules,
  HERETIQUE: heretiqueRules,
  MON_PERSO: monPersoRules  // ← NE PAS OUBLIER !
};
```

### 3️⃣ C'est fini ! ✅

Ouvrir `index.html` dans le navigateur → Le nouveau personnage apparaît !

---

## 🎨 POUR AJOUTER UN SORT/POUVOIR

### Modifier un personnage existant

Ouvrir `characterRules.js` et modifier le module :

```javascript
const vicaireRules = {
  // ... hooks existants ...
  
  // ⬇️ AJOUTER UN NOUVEAU HOOK ⬇️
  onKill(ctx, gameState) {
    // Nouveau pouvoir : +3 PDV sur kill au lieu de +1
    ctx.pdvGained = (ctx.pdvGained || 0) + 3;
  }
};
```

---

## 📊 STRUCTURE VISUELLE

```
┌─────────────────────────────────────────────┐
│           index.html (Navigateur)           │
│  Charge tout dans le bon ordre ↓            │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│  gameData.js - DONNÉES STATIQUES            │
│  • CHARACTERS (définitions)                 │
│  • ANOMALIES, QUÊTES                        │
│  • Constantes, mappings                     │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│  rulesEngine.js - MOTEUR DE JEU             │
│  • Pipeline de résolution                   │
│  • Système de hooks                         │
│  • Gestion des actions                      │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│  characterRules.js - LOGIQUE MÉTIER         │
│  • chasseurRules                            │
│  • marchandRules                            │
│  • hommeBeteRules                           │
│  • chevalierRules                           │
│  • vicaireRules                             │
│  • heretiqueRules                           │
│  • characterRulesModules (export)           │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│  app.js - INTERFACE UTILISATEUR             │
│  • Composants React                         │
│  • Écrans du jeu                            │
│  • Logique UI                               │
└─────────────────────────────────────────────┘
```

---

## 🎯 QUI MODIFIE QUOI ?

| Rôle | Fichiers à modifier | Quand |
|------|-------------------|-------|
| **Game Designer** | `gameData.js` + `characterRules.js` | Ajouter personnage, équilibrer |
| **Développeur UI** | `app.js` | Modifier interface, nouveaux écrans |
| **Développeur Gameplay** | `characterRules.js` | Nouveaux pouvoirs, sorts |
| **Content Creator** | `gameData.js` | Anomalies, quêtes, textes |

**❌ NE JAMAIS TOUCHER :** `rulesEngine.js` (sauf bug critique)

---

## 🧪 TESTER VOS MODIFICATIONS

### Test rapide
1. Ouvrir `index.html` dans le navigateur
2. Ouvrir la console (F12)
3. Vérifier : `✅ Moteur de règles initialisé`
4. Créer une partie avec votre nouveau personnage
5. Tester ses compétences

### Debug
```javascript
// Dans characterRules.js, ajouter des logs :
onPassStart(ctx, gameState) {
  console.log('🏠 Passage Départ !', ctx);
  // ... votre code ...
}
```

---

## ⚡ HOOKS DISPONIBLES (Quick Ref)

```javascript
const monPersoRules = {
  // ⏰ Événements temporels
  onTurnStart(ctx, gameState) { },      // Début du tour
  onPassStart(ctx, gameState) { },      // Case Départ
  
  // 🎯 Pipeline d'action
  onValidate(ctx, gameState) { },       // Valider l'action
  onBeforeChooseStat(ctx, gameState) { }, // Avant choix stat
  onBeforeRoll(ctx, gameState) { },     // Avant jet de dé
  onAfterRoll(ctx, gameState) { },      // Après jet de dé
  onComputeTotals(ctx, gameState) { },  // Calcul bonus
  onBeforeResolve(ctx, gameState) { },  // Avant résolution
  onAfterResolve(ctx, gameState) { },   // Après résolution
  
  // 🎊 Événements spéciaux
  onKill(ctx, gameState) { },           // Sur kill
  onQuestComplete(ctx, gameState) { },  // Quête terminée
  onTerritoryCaptured(ctx, gameState) { } // Territoire capturé
};
```

---

## 📦 EXEMPLES CONCRETS

### Exemple 1 : Personnage qui gagne +10 or au Départ

```javascript
// gameData.js
RICHARD: {
  name: "Richard Cœur de Lion",
  pvMax: 9,
  role: "Économie – Combat",
  // ...
}

// characterRules.js
const richardRules = {
  onPassStart(ctx, gameState) {
    const actor = gameState.players[ctx.actorIndex];
    actor.or = (actor.or || 0) + 10; // +10 or !
  }
};

const characterRulesModules = {
  // ... autres
  RICHARD: richardRules
};
```

### Exemple 2 : Personnage qui double les dégâts

```javascript
const assassinRules = {
  onAfterResolve(ctx, gameState) {
    // Si combat et victoire
    if (ctx.type === 'COMBAT' && ctx.actorWins) {
      // Doubler les dégâts
      ctx.targetPVChange = ctx.targetPVChange * 2;
    }
  }
};
```

### Exemple 3 : Personnage qui se téléporte

```javascript
const mageRules = {
  onValidate(ctx, gameState) {
    // Peut attaquer à n'importe quelle distance
    if (ctx.type === 'COMBAT') {
      ctx.unlimitedRange = true;
    }
  }
};
```

---

## 🎁 BONUS : Structure pour nouveaux systèmes

### Ajouter des sorts globaux

**Créer `spells.js` :**

```javascript
const SPELLS = {
  FIREBALL: {
    name: "Boule de feu",
    cost: { or: 5 },
    damage: 3
  },
  HEAL: {
    name: "Soin",
    cost: { or: 3 },
    heal: 2
  }
};
```

**Dans `index.html`, ajouter :**

```html
<script src="gameData.js"></script>
<script src="spells.js"></script>  ← NOUVEAU
<script src="rulesEngine.js"></script>
```

### Ajouter des items

**Créer `items.js` :**

```javascript
const ITEMS = {
  SWORD: {
    name: "Épée magique",
    bonus: { force: 2 }
  },
  SHIELD: {
    name: "Bouclier",
    bonus: { endurance: 1 }
  }
};
```

---

## ✅ CHECKLIST AVANT COMMIT

- [ ] Testé dans le navigateur
- [ ] Console sans erreurs
- [ ] Nouveau personnage sélectionnable
- [ ] Compétences fonctionnent
- [ ] Pas de régression sur personnages existants

---

## 📚 DOCUMENTATION COMPLÈTE

➡️ **Lire `ARCHITECTURE.md`** pour le guide complet avec :
- Tous les hooks expliqués
- Ordre d'exécution
- Pièges à éviter
- Exemples avancés

---

## 🆘 PROBLÈMES COURANTS

### ❌ Personnage n'apparaît pas
→ Vérifier que vous l'avez ajouté dans `characterRulesModules`

### ❌ Compétence ne marche pas
→ Vérifier le type d'action dans le hook : `if (ctx.type === 'COMBAT')`

### ❌ Erreur "X is not defined"
→ Vérifier l'ordre de chargement dans `index.html`

### ❌ Page blanche
→ Ouvrir la console (F12) et regarder l'erreur

---

**Votre jeu est maintenant 100% modulaire ! 🎉**

**Temps pour ajouter un personnage : 10-15 minutes**
**Temps pour modifier une compétence : 2-5 minutes**
