// ============================================================================
// MOTEUR DE RÈGLES - SYSTÈME ÉVÉNEMENTIEL
// ============================================================================

// Types d'actions
const ACTION_TYPES = {
  MOVE: 'MOVE',
  ATTACK: 'ATTACK',
  COMBAT: 'COMBAT',
  QUEST_ATTEMPT: 'QUEST_ATTEMPT',
  TERRITORY_ATTACK: 'TERRITORY_ATTACK',
  TERRITORY_BUY: 'TERRITORY_BUY',
  EFFECT_APPLY: 'EFFECT_APPLY',
  REROLL: 'REROLL',
  TURN_START: 'TURN_START',
  PASS_START: 'PASS_START',
  KILL: 'KILL',
  SACRIFICE_HP: 'SACRIFICE_HP'
};

// Hooks disponibles
const HOOKS = {
  ON_TURN_START: 'onTurnStart',
  ON_PASS_START: 'onPassStart',
  ON_BEFORE_CHOOSE_STAT: 'onBeforeChooseStat',
  ON_AFTER_CHOOSE_STAT: 'onAfterChooseStat',
  ON_BEFORE_ROLL: 'onBeforeRoll',
  ON_AFTER_ROLL: 'onAfterRoll',
  ON_BEFORE_RESOLVE: 'onBeforeResolve',
  ON_AFTER_RESOLVE: 'onAfterResolve',
  ON_KILL: 'onKill',
  ON_QUEST_COMPLETE: 'onQuestComplete',
  ON_TERRITORY_CAPTURED: 'onTerritoryCaptured',
  ON_EFFECT_APPLY: 'onEffectApply',
  ON_COMPUTE_TOTALS: 'onComputeTotals',
  ON_VALIDATE: 'onValidate'
};

class RulesEngine {
  constructor() {
    this.characterRules = new Map();
    this.hooks = {};
    
    // Initialiser tous les hooks comme tableaux vides
    Object.values(HOOKS).forEach(hook => {
      this.hooks[hook] = [];
    });
  }

  // Enregistrer un module de règles de personnage
  registerCharacter(characterKey, rulesModule) {
    this.characterRules.set(characterKey, rulesModule);
    
    // Enregistrer tous les hooks du module
    Object.entries(rulesModule).forEach(([hookName, hookFn]) => {
      if (this.hooks[hookName]) {
        this.hooks[hookName].push({ characterKey, fn: hookFn });
      }
    });
  }

  // Déclencher un hook
  async triggerHook(hookName, ctx, gameState) {
    const handlers = this.hooks[hookName] || [];
    
    for (const handler of handlers) {
      // Vérifier si le handler s'applique au personnage acteur
      const actor = gameState.players[ctx.actorIndex];
      if (!actor || actor.characterKey !== handler.characterKey) {
        continue;
      }
      
      // Exécuter le handler
      await handler.fn(ctx, gameState);
    }
    
    return ctx;
  }

  // Valider une action
  validateAction(ctx, gameState) {
    const actor = gameState.players[ctx.actorIndex];
    
    // Vérifications communes
    if (!actor) {
      return { valid: false, reason: "Joueur invalide" };
    }

    // Vérifier le verrou d'attaque par tour
    if ([ACTION_TYPES.ATTACK, ACTION_TYPES.COMBAT, ACTION_TYPES.TERRITORY_ATTACK, ACTION_TYPES.QUEST_ATTEMPT].includes(ctx.type)) {
      if (actor.usedAttackDice) {
        return { valid: false, reason: "Jet d'attaque déjà utilisé ce tour" };
      }
    }

    // Déclencher hooks de validation spécifiques au personnage
    this.triggerHook(HOOKS.ON_VALIDATE, ctx, gameState);

    if (ctx.validationError) {
      return { valid: false, reason: ctx.validationError };
    }

    return { valid: true };
  }

  // Calculer les totaux (base + effets + bonus)
  computeTotal(player, statKey, ctx) {
    const baseStat = player.baseStats[statKey] || 0;
    const effectsBonus = player.effects
      .filter(e => e.stat === statKey)
      .reduce((sum, e) => sum + e.delta, 0);
    
    let total = baseStat + effectsBonus;
    
    // Ajouter les bonus contextuels (sera rempli par les hooks)
    if (ctx.bonuses && ctx.bonuses[statKey]) {
      total += ctx.bonuses[statKey];
    }
    
    return {
      baseStat,
      effectsBonus,
      total
    };
  }

  // Pipeline complète de résolution
  async resolveAction(ctx, gameState) {
    // 1. Valider
    const validation = this.validateAction(ctx, gameState);
    if (!validation.valid) {
      return { success: false, error: validation.reason, gameState };
    }

    // 2. Choisir stat (si nécessaire)
    if (ctx.needsStatChoice) {
      await this.triggerHook(HOOKS.ON_BEFORE_CHOOSE_STAT, ctx, gameState);
      
      if (!ctx.statKey) {
        // Stat aléatoire par défaut
        const stats = ['endurance', 'force', 'vitesse', 'perception', 'sagesse', 'intelligence'];
        ctx.statKey = stats[Math.floor(Math.random() * stats.length)];
      }
      
      await this.triggerHook(HOOKS.ON_AFTER_CHOOSE_STAT, ctx, gameState);
    }

    // 3. Lancer les dés
    await this.triggerHook(HOOKS.ON_BEFORE_ROLL, ctx, gameState);
    
    if (ctx.needsRoll) {
      ctx.rolls = ctx.rolls || {};
      ctx.rolls.actorDice = Math.floor(Math.random() * 10);
      
      if (ctx.targetIndex !== undefined) {
        ctx.rolls.defenderDice = Math.floor(Math.random() * 10);
      }
    }
    
    await this.triggerHook(HOOKS.ON_AFTER_ROLL, ctx, gameState);

    // 4. Calculer totaux
    ctx.bonuses = ctx.bonuses || {};
    await this.triggerHook(HOOKS.ON_COMPUTE_TOTALS, ctx, gameState);
    
    const actor = gameState.players[ctx.actorIndex];
    const actorStats = this.computeTotal(actor, ctx.statKey, ctx);
    
    ctx.computed = {
      actorBase: actorStats.baseStat,
      actorEffects: actorStats.effectsBonus,
      actorTotal: actorStats.total + (ctx.rolls?.actorDice || 0)
    };

    if (ctx.targetIndex !== undefined) {
      const target = gameState.players[ctx.targetIndex];
      const targetStats = this.computeTotal(target, ctx.statKey, ctx);
      
      ctx.computed.defenderBase = targetStats.baseStat;
      ctx.computed.defenderEffects = targetStats.effectsBonus;
      ctx.computed.defenderTotal = targetStats.total + (ctx.rolls?.defenderDice || 0);
    }

    // 5. Résoudre
    await this.triggerHook(HOOKS.ON_BEFORE_RESOLVE, ctx, gameState);
    
    // Logique de résolution selon le type
    this.resolveByType(ctx, gameState);
    
    await this.triggerHook(HOOKS.ON_AFTER_RESOLVE, ctx, gameState);

    // 6. Post-hooks (kill, etc.)
    if (ctx.targetKilled) {
      await this.triggerHook(HOOKS.ON_KILL, ctx, gameState);
    }

    if (ctx.questCompleted) {
      await this.triggerHook(HOOKS.ON_QUEST_COMPLETE, ctx, gameState);
    }

    if (ctx.territoryCaptured) {
      await this.triggerHook(HOOKS.ON_TERRITORY_CAPTURED, ctx, gameState);
    }

    // 7. Marquer le dé comme utilisé
    if ([ACTION_TYPES.ATTACK, ACTION_TYPES.COMBAT, ACTION_TYPES.TERRITORY_ATTACK, ACTION_TYPES.QUEST_ATTEMPT].includes(ctx.type)) {
      gameState.players[ctx.actorIndex].usedAttackDice = true;
    }

    return { success: true, ctx, gameState };
  }

  // Résolution selon le type d'action
  resolveByType(ctx, gameState) {
    switch (ctx.type) {
      case ACTION_TYPES.COMBAT:
        this.resolveCombat(ctx, gameState);
        break;
      case ACTION_TYPES.QUEST_ATTEMPT:
        this.resolveQuest(ctx, gameState);
        break;
      case ACTION_TYPES.TERRITORY_ATTACK:
        this.resolveTerritoryAttack(ctx, gameState);
        break;
      default:
        break;
    }
  }

  // Résolution combat joueur vs joueur
  resolveCombat(ctx, gameState) {
    const actor = gameState.players[ctx.actorIndex];
    const target = gameState.players[ctx.targetIndex];
    
    const difference = ctx.computed.actorTotal - ctx.computed.defenderTotal;
    
    ctx.difference = difference;
    ctx.actorWins = difference > 0;

    let actorPVChange = 0;
    let targetPVChange = 0;
    let pdvGained = 0;

    if (difference > 0) {
      // Victoire de l'attaquant
      const damage = Math.abs(difference);
      targetPVChange = -damage;
      
      const newTargetHP = Math.max(0, target.pvCurrent - damage);
      if (newTargetHP === 0) {
        ctx.targetKilled = true;
        pdvGained = 1; // Base kill reward
      }

      ctx.damage = damage;
      ctx.pdvGained = pdvGained;
    } else if (difference < 0) {
      // Défaite de l'attaquant
      if (!ctx.noCounterDamage) {
        actorPVChange = -1;
        ctx.counterDamage = 1;
      }
    } else {
      // Égalité
      ctx.draw = true;
    }

    // Appliquer les changements
    ctx.actorPVChange = actorPVChange;
    ctx.targetPVChange = targetPVChange;
  }

  // Résolution quête
  resolveQuest(ctx, gameState) {
    const actor = gameState.players[ctx.actorIndex];
    const difference = ctx.computed.actorTotal - ctx.difficulty;
    
    ctx.actorWins = difference >= 0;

    if (ctx.actorWins) {
      ctx.pdvGained = ctx.questPDV || 0;
      ctx.questCompleted = true;
    } else {
      const damage = Math.max(1, ctx.difficulty - ctx.computed.actorTotal);
      ctx.actorPVChange = -damage;
      ctx.damage = damage;
    }
  }

  // Résolution attaque territoire
  resolveTerritoryAttack(ctx, gameState) {
    const difference = ctx.computed.actorTotal - ctx.difficulty;
    
    ctx.actorWins = difference >= 0;

    if (ctx.actorWins) {
      ctx.territoryCaptured = true;
    } else {
      const damage = Math.max(1, ctx.difficulty - ctx.computed.actorTotal);
      ctx.actorPVChange = -damage;
      ctx.damage = damage;
    }
  }

  // Appliquer les changements au gameState
  applyChanges(ctx, gameState) {
    const actor = gameState.players[ctx.actorIndex];

    // PV de l'acteur
    if (ctx.actorPVChange) {
      actor.pvCurrent = Math.max(0, Math.min(actor.character.pvMax, actor.pvCurrent + ctx.actorPVChange));
    }

    // PV de la cible
    if (ctx.targetIndex !== undefined && ctx.targetPVChange) {
      const target = gameState.players[ctx.targetIndex];
      target.pvCurrent = Math.max(0, Math.min(target.character.pvMax, target.pvCurrent + ctx.targetPVChange));
    }

    // PDV
    if (ctx.pdvGained) {
      actor.pdv = (actor.pdv || 0) + ctx.pdvGained;
    }

    // Ressources
    if (ctx.resourceChanges) {
      Object.entries(ctx.resourceChanges).forEach(([resource, amount]) => {
        actor[resource] = Math.max(0, (actor[resource] || 0) + amount);
      });
    }

    return gameState;
  }
}

// Export singleton
const rulesEngine = new RulesEngine();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { rulesEngine, RulesEngine, ACTION_TYPES, HOOKS };
}
