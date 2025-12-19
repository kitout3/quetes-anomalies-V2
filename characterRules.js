// ============================================================================
// MODULES DE RÈGLES PAR PERSONNAGE
// ============================================================================

// ============================================================================
// LE CHASSEUR - Portée, harcèlement, efficacité quêtes
// ============================================================================
const chasseurRules = {
  // Validation: attaque à distance (1 biome)
  onValidate(ctx, gameState) {
    if (ctx.type === 'COMBAT' || ctx.type === 'TERRITORY_ATTACK') {
      ctx.distance = ctx.distance || 0;
      // Le Chasseur peut attaquer à distance <= 1
      ctx.isRanged = ctx.distance > 0 && ctx.distance <= 1;
    }
  },

  // +1 permanent vs monstres de quête
  onComputeTotals(ctx, gameState) {
    if (ctx.type === 'QUEST_ATTEMPT') {
      ctx.bonuses = ctx.bonuses || {};
      ctx.bonuses[ctx.statKey] = (ctx.bonuses[ctx.statKey] || 0) + 1;
    }
    
    // +1 vs territoires à distance (si attaque à distance)
    if (ctx.type === 'TERRITORY_ATTACK' && ctx.isRanged) {
      ctx.bonuses = ctx.bonuses || {};
      ctx.bonuses[ctx.statKey] = (ctx.bonuses[ctx.statKey] || 0) + 1;
    }
  },

  // Aucune riposte lors d'attaque à distance
  onBeforeResolve(ctx, gameState) {
    if (ctx.isRanged) {
      ctx.noCounterDamage = true;
      ctx.noRiposte = true;
    }
  }
};

// ============================================================================
// LE MARCHAND - Économie, achat, monopoles
// ============================================================================
const marchandRules = {
  // +4 or au début de partie (géré dans setup)
  // +4 or à chaque passage Départ
  onPassStart(ctx, gameState) {
    const actor = gameState.players[ctx.actorIndex];
    actor.or = (actor.or || 0) + 4;
  },

  // Validation achat territoire
  onValidate(ctx, gameState) {
    if (ctx.type === 'TERRITORY_BUY') {
      const actor = gameState.players[ctx.actorIndex];
      const cost = ctx.territoryCost || 0;
      
      if (actor.or < cost) {
        ctx.validationError = `Or insuffisant (requis: ${cost}, disponible: ${actor.or})`;
      }
    }
  },

  // +1 PDV par monopole (calculé en scoring final)
  // Cette fonction doit être appelée lors du calcul des scores
  calculateMonopoleBonus(player, gameState) {
    // TODO: Implémenter la logique des monopoles quand le système de territoires sera en place
    const monopolesCount = 0; // À calculer
    return monopolesCount;
  }
};

// ============================================================================
// L'HOMME-BÊTE - Sacrifice PV, sustain, riposte
// ============================================================================
const hommeBeteRules = {
  // Le sacrifice de PV sera géré via une action SACRIFICE_HP avant le roll
  
  // Se soigne jusqu'à 2 PV en cas de victoire
  onAfterResolve(ctx, gameState) {
    if (ctx.actorWins && ['COMBAT', 'TERRITORY_ATTACK', 'QUEST_ATTEMPT'].includes(ctx.type)) {
      const actor = gameState.players[ctx.actorIndex];
      const healAmount = Math.min(2, actor.character.pvMax - actor.pvCurrent);
      
      if (healAmount > 0) {
        ctx.actorPVChange = (ctx.actorPVChange || 0) + healAmount;
        ctx.healed = healAmount;
      }
    }
  },

  // Riposte: 1 dégât quand attaqué par un joueur (sauf si attaque à distance du Chasseur)
  onAfterResolve(ctx, gameState) {
    // Ceci s'applique quand l'Homme-bête EST LA CIBLE
    if (ctx.type === 'COMBAT' && ctx.targetIndex !== undefined) {
      const target = gameState.players[ctx.targetIndex];
      
      // Si la cible est l'Homme-bête et l'attaquant a gagné
      if (target && target.character.counterDamage && ctx.actorWins && !ctx.noRiposte) {
        ctx.actorPVChange = (ctx.actorPVChange || 0) - target.character.counterDamage;
        ctx.riposteDamage = target.character.counterDamage;
      }
    }
  }
};

// ============================================================================
// LE CHEVALIER - Conquête, contrôle territorial
// ============================================================================
const chevalierRules = {
  // +1 vs territoires neutres
  onComputeTotals(ctx, gameState) {
    if (ctx.type === 'TERRITORY_ATTACK' && ctx.territoryNeutral) {
      ctx.bonuses = ctx.bonuses || {};
      ctx.bonuses[ctx.statKey] = (ctx.bonuses[ctx.statKey] || 0) + 1;
    }
  },

  // Victoire vs territoire adverse → capture directe
  onAfterResolve(ctx, gameState) {
    if (ctx.type === 'TERRITORY_ATTACK' && ctx.actorWins && !ctx.territoryNeutral) {
      ctx.territoryCaptured = true;
    }
  },

  // +1 PDV par territoire quand il possède tout un biome (calculé en scoring)
  calculateBiomeBonus(player, gameState) {
    // TODO: Implémenter la logique des biomes quand le système de territoires sera en place
    const completedBiomes = 0; // À calculer
    const territoriesCount = 0; // À calculer
    return territoriesCount;
  }
};

// ============================================================================
// LE VICAIRE - Support, relance, bénédiction
// ============================================================================
const vicaireRules = {
  // Recharge bénédiction au passage Départ
  onPassStart(ctx, gameState) {
    const actor = gameState.players[ctx.actorIndex];
    
    // Réinitialiser le cooldown de bénédiction
    if (actor.skills) {
      const blessSkill = actor.skills.find(s => s.id === 'vicaire_bless');
      if (blessSkill) {
        blessSkill.available = true;
      }
    }
  },

  // Validation relance dé (coût 1 ressource)
  onValidate(ctx, gameState) {
    if (ctx.type === 'REROLL') {
      const actor = gameState.players[ctx.actorIndex];
      const resource = ctx.resourceUsed; // 'or', 'cuivre', 'argent', 'obsidienne'
      
      if (!resource || !actor[resource] || actor[resource] < 1) {
        ctx.validationError = `Ressource insuffisante pour relancer`;
      }
      
      if (ctx.alreadyRerolled) {
        ctx.validationError = `Vous ne pouvez relancer qu'une seule fois par action`;
      }
    }
    
    if (ctx.type === 'EFFECT_APPLY' && ctx.effectType === 'BLESS') {
      const actor = gameState.players[ctx.actorIndex];
      const totalResources = (actor.or || 0) + (actor.cuivre || 0) + (actor.argent || 0) + (actor.obsidienne || 0);
      
      if (totalResources < 2) {
        ctx.validationError = `Ressources insuffisantes (requis: 2)`;
      }
      
      const blessSkill = actor.skills?.find(s => s.id === 'vicaire_bless');
      if (blessSkill && !blessSkill.available) {
        ctx.validationError = `Bénédiction déjà utilisée (recharge au Départ)`;
      }
    }
  },

  // +1 PDV par quête accomplie
  onQuestComplete(ctx, gameState) {
    ctx.pdvGained = (ctx.pdvGained || 0) + 1;
  }
};

// ============================================================================
// L'HÉRÉTIQUE - Contrôle stat, malédiction, bonus kill
// ============================================================================
const heretiqueRules = {
  // Choisir librement la stat lors d'un combat vs joueur
  onBeforeChooseStat(ctx, gameState) {
    if (ctx.type === 'COMBAT') {
      ctx.canChooseStat = true;
      // L'UI devra demander au joueur de choisir la stat
      // ctx.statKey sera défini par l'UI
    }
  },

  // Recharge malédiction au passage Départ
  onPassStart(ctx, gameState) {
    const actor = gameState.players[ctx.actorIndex];
    
    // Réinitialiser le cooldown de malédiction
    if (actor.skills) {
      const curseSkill = actor.skills.find(s => s.id === 'heretique_curse');
      if (curseSkill) {
        curseSkill.available = true;
      }
    }
  },

  // Validation malédiction (coût 3 PV)
  onValidate(ctx, gameState) {
    if (ctx.type === 'EFFECT_APPLY' && ctx.effectType === 'CURSE') {
      const actor = gameState.players[ctx.actorIndex];
      
      if (actor.pvCurrent < 4) { // Doit avoir au moins 4 PV pour sacrifier 3
        ctx.validationError = `PV insuffisants (requis: 4 PV minimum)`;
      }
      
      const curseSkill = actor.skills?.find(s => s.id === 'heretique_curse');
      if (curseSkill && !curseSkill.available) {
        ctx.validationError = `Malédiction déjà utilisée (recharge au Départ)`;
      }
    }
  },

  // Bonus +1 PDV si kill d'une cible maudite
  onKill(ctx, gameState) {
    const target = gameState.players[ctx.targetIndex];
    
    // Vérifier si la cible est maudite
    const isCursed = target.effects?.some(e => e.type === 'CURSE' && e.source === 'HERETIQUE');
    
    if (isCursed) {
      ctx.pdvGained = (ctx.pdvGained || 0) + 1;
      ctx.cursedKillBonus = true;
    }
  }
};

// ============================================================================
// EXPORT
// ============================================================================
const characterRulesModules = {
  CHASSEUR: chasseurRules,
  MARCHAND: marchandRules,
  HOMME_BETE: hommeBeteRules,
  CHEVALIER: chevalierRules,
  VICAIRE: vicaireRules,
  HERETIQUE: heretiqueRules
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { characterRulesModules };
}
