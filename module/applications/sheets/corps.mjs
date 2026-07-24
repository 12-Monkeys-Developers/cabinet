import { SYSTEM } from "../../config/system.mjs";
import { ComedienUtils, CabinetUtils } from "../../utils.mjs";
import CabinetActorSheet from "./actor.mjs";

export default class CorpsSheet extends CabinetActorSheet {
  /** @override */
  constructor(object, options = {}) {
    super(object, options);
    Hooks.on("updateActor", async (document, change, options, userId) => this.render());
  }

  static DEFAULT_OPTIONS = {
    classes: ["sheet-body", "corps-sheet"],
    actions: {
      logoAction: this._onActionRoll,
    },
    position: {
      width: 550,
      height: 600,
    },
    window: {
      resizable: true,
    },
  };

  /**
   * Le type d'Actor qu'affiche cette Sheet
   * @type {string}
   */
  static actorType = "corps";

  static PARTS = {
    header: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/corps-header.hbs`,
    },
    leftnav: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/left-nav.hbs`,
    },
    combat: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/corps-combat.hbs`,
    },
    sante: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/corps-sante.hbs`,
    },
    details: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/corps-details.hbs`,
    },
    notes: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/tab-notes.hbs`,
    },
  };
  /*
  static TABS = {
  primary: {
    tabs: [{ id: "details" }, { id: "combat" }, { id: "sante" }, { id: "notes" }],
    initial: "details", // Set the initial tab
  },
};*/

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.attributs = this.#formatAttributs(context.actor.system.attributs);

    context.comedien = {
      name: "Pas de contrôle",
      img: null,
    };
    const cabinet = CabinetUtils.cabinet();

    if (cabinet) {
      const comedien = ComedienUtils.actuel();
      if (comedien) {
        context.comedien.name = comedien.name;
        context.comedien.img = comedien.img;
        context.corruptions = comedien.items.filter((item) => item.type == "corruption");
        context.corruptions.forEach(async (element) => {
          element.system.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(element.system.description, { async: false });
        });
        // Les actions de combat sont sur le corps mais visible uniquement s'il y a un comédien
        context.combat = this.#formatCombat(this.actor.items.filter((item) => item.type == "action" && item.system.categorie === "combat"));
      }
    }
    context.malus = context.actor.system.malus;

    context.notesHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.actor.system.notes, { async: false });
    context.equipementHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.actor.system.equipement, { async: false });
    context.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.actor.system.description, { async: false });
    context.sequellesHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.actor.system.sequelles, { async: false });

    context.armes = this.actor.items.filter((item) => item.type == "arme");
    context.armes.forEach(async (element) => {
      element.system.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(element.system.description, { async: false });
    });
    context.armures = this.actor.items.filter((item) => item.type == "armure");
    context.prot = {};
    SYSTEM.MEMBRES.forEach((element) => {
      context.prot[element] = this.actor.getProtection(element);
    });
    context.tabs = this._getTabs(["details", "combat", "sante", "notes"]);
    console.log("tabs:", context.tabs);

    return context;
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
        tooltip: "CDM.corpssheet.tabs.",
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
        case "notes":
          tab.id = "notes";
          tab.tooltip += "notes";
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
      case "notes":
        context.tab = context.tabs[partId];
        break;
    }
    return context;
  }

  /**
   * Formate les actions de combat pour les afficher sur la fiche
   * _id, name, formulaHtml, formulaTooltip, circonstances
   * @param {object[]} actions les embedded items de type action
   * @return {object[]}
   */
  #formatCombat(actions) {
    let corps;
    let comedien;
    const cabinet = game.actors.filter((actor) => actor.type === "cabinet")[0];
    if (cabinet) {
      const corpsId = cabinet.system.corps;
      if (corpsId !== this.actor.id) return [];
      corps = this.actor;
      const comedienId = cabinet.system.comedien;
      if (comedienId) {
        comedien = game.actors.get(comedienId);
      }
    }

    // S'il y a un comédien, on ajoute les actions de l'esprit de type corpsacorps, distance, sedefendre, seproteger
    if (comedien) {
      const espritActions = comedien.items.filter((item) => item.type == "action" && ["corpsacorps", "distance", "sedefendre", "seproteger"].includes(item.system.categorie));
      actions = actions.concat(espritActions.sort((a, b) => a.name.localeCompare(b.name)));
    }

    return actions.map((cfg) => {
      const action = foundry.utils.deepClone(cfg);
      // formulaHtml
      action.formulaHtml = action.system.formulaHtml;
      action.formulaTooltip = action.system.getFormulatTooltip(comedien?.system, corps ? corps.system.attributs : null);
      return action;
    });
  }
  /* -------------------------------------------------- */
  /*   Actions                                          */
  /* -------------------------------------------------- */

  /**
   * @description Jet de compétence depuis une action dans l'onglet Actions
   * @param {*} event
   * @returns
   */
  async _onActionRoll(event, target) {
    event.preventDefault();
    event.stopPropagation();
    // Ne pas déclencher de jet si la feuille est déverrouillée
    if (this.actor.isUnlocked) return;

    const actionId = target.dataset.field;
    const action = this.actor.items.get(actionId);
    if (!action) return false;

    // Une action du corps est réalisée par le comédien
    const comedien = ComedienUtils.actuel();
    if (!comedien) return ui.notifications.console.warn(game.i18n.localize("CABINET.WARNING.comedienInexistant"));

    return await comedien.rollAction(action);
  }

  /** @override */
  async _onDropItem(event, item) {
    if (["acquis", "corruption", "grace", "pouvoir"].includes(item.type)) return false;
    if (item.type === "action" && item.system.categorie !== "combat") return false;
    else return super._onDropItem(event, item);
  }

  /**
   * Format les attributs pour les afficher sur la fiche
   * @param {object} attributs
   * @return {object[]}
   */
  #formatAttributs(attributs) {
    return Object.values(SYSTEM.ATTRIBUTS).map((cfg) => {
      const attribut = foundry.utils.deepClone(cfg);
      attribut.label = game.i18n.localize(attribut.label);
      attribut.valeur = attributs[attribut.id].valeur;
      return attribut;
    });
  }
}
