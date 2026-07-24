import { CdmChat } from "../../chat.mjs"
import { SYSTEM } from "../../config/system.mjs"
import { PnjUtils } from "../../utils.mjs"
import CabinetActorSheet from "./actor.mjs"

export default class PnjSheet extends CabinetActorSheet {
  static DEFAULT_OPTIONS = {
    classes: ["sheet-body", "pnj-sheet"],
    actions: {
      logoEmbellie: this._onEmbellieRoll,
    },
    position: {
      width: 500,
      height: 610,
    },
    window: {
      resizable: true,
    },
  };

  /**
   * Le type d'Actor qu'affiche cette Sheet
   * @type {string}
   */
  static actorType = "pnj"

  static PARTS = {
    header: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/pnj-header.hbs`,
    },
    leftnav: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/left-nav.hbs`,
    },
    combat: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/pnj-combat.hbs`,
    },
    sante: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/pnj-sante.hbs`,
    },
    details: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/pnj-details.hbs`,
    },
    description: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/pnj-description.hbs`,
    },
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.aspects = this.#formatAspects(context.actor.system.aspects)

    context.attributs = this.#formatAttributs(context.actor.system.attributs)
    context.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(context.actor.system.description, { async: false })

    // Acquis par ordre alpha et mise en forme de la description
    context.acquis = this.actor.items
      .filter((item) => item.type == "acquis")
      .sort(function (a, b) {
        return a.name.localeCompare(b.name)
      })
    context.acquis.forEach(async (element) => {
      element.system.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(element.system.description, { async: false })
    })
    context.armes = this.actor.items.filter((item) => item.type == "arme")
    context.armes.forEach(async (element) => {
      element.system.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(element.system.description, { async: false })
    })
    context.armures = this.actor.items.filter((item) => item.type == "armure")
    context.prot = {}
    SYSTEM.MEMBRES.forEach((element) => {
      context.prot[element] = this.actor.getProtection(element)
    })
    context.speciaux = this.actor.items.filter((item) => item.type == "grace" || item.type == "corruption" || item.type == "pouvoir")
    context.speciaux.forEach(async (element) => {
      element.system.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(element.system.description, { async: false })
    })

    context.combat = this.#formatCombat(context.actor.system.combat)
    context.malus = context.actor.system.malus

    context.opinions = SYSTEM.OPINIONS;

    context.tabs = this._getTabs(["details", "combat", "sante", "description"]);
    console.log("tabs:", context.tabs);

    return context
  }

  /**
   * Generates the data for the generic tab navigation template
   * @param {string[]} parts An array of named template parts to render
   * @returns {Record<string, Partial<ApplicationTab>>}
   * @protected
   */
  _getTabs(parts) {
    // If you have sub-tabs this is necessary to change
    const tabGroup = "primary";
    // Default tab for first time it's rendered this session
    if (!this.tabGroups[tabGroup]) this.tabGroups[tabGroup] = "details";
    return parts.reduce((tabs, partId) => {
      const tab = {
        cssClass: "",
        group: tabGroup,
        // Matches tab property to
        id: "",
        // FontAwesome Icon, if you so choose
        icon: "",
        // Run through localization
        tooltip: "CDM.pnjsheet.tabs.",
        active: false,
      };
      switch (partId) {
        case "header":
        case "leftnav":
        case "tabs":
          return tabs;
        case "details":
          tab.id = "details";
          tab.tooltip += "details";
          tab.icon = "fa-solid fa-chart-simple";
          break;
        case "combat":
          tab.id = "combat";
          tab.tooltip += "combat";
          tab.icon = "fa-solid fa-sword";
          break;
        case "sante":
          tab.id = "sante";
          tab.tooltip += "sante";
          tab.icon = "fa-solid fa-heart-pulse";
          break;
        case "description":
          tab.id = "description";
          tab.tooltip += "description";
          tab.icon = "fa-regular fa-clipboard";
          break;
      }
      if (this.tabGroups[tabGroup] === tab.id) {
        tab.cssClass += " active";
        tab.active = true;
      }
      tabs[partId] = tab;
      return tabs;
    }, {});
  }

  /** @override */
  async _preparePartContext(partId, context, options) {
    await super._preparePartContext(partId, context, options);
    switch (partId) {
      case "details":
        context.tab = context.tabs[partId];
        break;
      case "combat":
        context.tab = context.tabs[partId];
        break;
      case "sante":
        context.tab = context.tabs[partId];
        break;
      case "description":
        context.tab = context.tabs[partId];
        break;
    }
    return context;
  }

  /**
   * Format les aspects por les afficher sur la fiche
   * @param {object} aspects
   * @return {object[]}
   */
  #formatAspects(aspects) {
    return Object.values(SYSTEM.ASPECTS).map((cfg) => {
      const aspect = foundry.utils.deepClone(cfg)
      aspect.label = game.i18n.localize(aspect.label)
      aspect.trad = game.i18n.localize(aspect.trad)
      aspect.valeur = aspects[aspect.id].valeur
      return aspect
    })
  }

  /**
   * Format les attributs pour les afficher sur la fiche
   * @param {object} attributs
   * @return {object[]}
   */
  #formatAttributs(attributs) {
    return Object.values(SYSTEM.ATTRIBUTS).map((cfg) => {
      const attribut = foundry.utils.deepClone(cfg)
      attribut.label = game.i18n.localize(attribut.label)
      attribut.valeur = attributs[attribut.id].valeur
      return attribut
    })
  }

  /**
   * Format les actions de combat pour les afficher sur la fiche
   * @param {object} combat
   * @return {object[]}
   */
  #formatCombat(combats) {
    return Object.values(SYSTEM.COMBAT).map((cfg) => {
      const combat = foundry.utils.deepClone(cfg)
      combat.label = game.i18n.localize(combat.label)
      combat.valeur = combats[combat.id].valeur
      if (!combats[combat.id].hasLabelComplement || combats[combat.id].labelComplement !== "") {
        combat.afficherAction = true
      } else combat.afficherAction = false
      return combat
    })
  }

  /**
   * Jet d'embellie pour les PNJs spéciaux
   * @param {*} event
   */
  async _onEmbellieRoll(event, target) {
    event.preventDefault()
    event.stopPropagation()
    const roll = await new Roll("2d6").roll()
    const embellie = PnjUtils.detailsEmbellie(roll)
    const data = {
      actingCharName: this.actor.name,
      actingCharImg: this.actor.img,
      introText: game.i18n.format("CDM.DICECHATMESSAGE.embellie", { actingCharName: this.actor.name }),
      total: embellie.total,
      details: embellie.details,
      explosiveRoll: embellie.explosiveRoll,
      tooltip: embellie.tooltip,
      rollMode: "gmroll",
    }
    const rolls = [roll]
    if (embellie.explosiveRoll != null) rolls.push(embellie.explosiveRoll)
    let message = await new CdmChat(this.actor).withTemplate("systems/cabinet/templates/dice/embellie-pnj.hbs").withData(data).withRolls(rolls).create()
    await message.display()
  }

  /** @override */
  async _onDropItem(event, item) {
    if (["action"].includes(item.type)) return false;
    else return super._onDropItem(event, data)
  }
}
