import { SYSTEM } from "../../config/system.mjs"
import CabinetActorSheet from "./actor.mjs"

export default class CabinetSheet extends CabinetActorSheet {
  /** @override */
  constructor(object, options = {}) {
    super(object, options)
    Hooks.on("updateActor", async (document, change, options, userId) => this.render())
  }

  static DEFAULT_OPTIONS = {
    classes: ["sheet-body", "cab-sheet"],
    position: {
      width: 750,
      height: 800,
    },
    window: {
      resizable: true,
    },
    dragDrop: [{ dragSelector: ".draggable", dropSelector: ".droppable" }],
  };

  /**
   * Le type d'Actor qu'affiche cette Sheet
   * @type {string}
   */
  static actorType = "cabinet"

  static PARTS = {
    header: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/cabinet-header.hbs`,
    },
    details: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/cabinet-details.hbs`,
    },
    description: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/cabinet-description.hbs`,
    },
    notes: {
      template: `systems/${SYSTEM.id}/templates/sheets/partials/tab-notes.hbs`,
    },
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.esprits = this.actor.listeEsprits
    // Acquis par ordre alpha et mise en forme de la description
    context.acquis = this.actor.items
      .filter((item) => item.type == "acquis")
      .sort(function (a, b) {
        return a.name.localeCompare(b.name)
      })
    context.acquis.forEach(async (element) => {
      element.system.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(element.system.description, { async: false })
    })
    context.corps = game.actors.get(this.actor.system.corps)
    context.isgm = game.user.isGM

    context.graces = this.actor.items
      .filter((item) => item.type == "grace")
      .sort(function (a, b) {
        return a.name.localeCompare(b.name)
      })
    context.graces.forEach(async (element) => {
      element.system.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(element.system.description, { async: false })
    })

    context.adversairesHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.actor.system.adversaires, { async: false })
    context.contactsHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.actor.system.contacts, { async: false })
    context.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.actor.system.description, { async: false })
    context.notesHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.actor.system.notes, { async: false })

    context.tabs = this._getTabs(["details", "description", "notes"]);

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
        label: "CDM.cabinetsheet.tabs.",
        active: false,
      };
      switch (partId) {
        case "header":
        case "tabs":
          return tabs;
        case "details":
          tab.id = "details";
          tab.label += "details";
          break;
        case "description":
          tab.id = "description";
          tab.label += "description";
          break;
        case "notes":
          tab.id = "notes";
          tab.label += "notes";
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
      case "description":
        context.tab = context.tabs[partId];
        break;
      case "notes":
        context.tab = context.tabs[partId];
        break;
    }
    return context;
  }

  /**
   * Actions performed after a first render of the Application.
   * Post-render steps are not awaited by the render process.
   * @param {ApplicationRenderContext} context      Prepared context data
   * @param {RenderOptions} options                 Provided render options
   * @protected
   */
  async _onFirstRender(context, options) {
    await super._onFirstRender(context, options);
    this._createContextMenus();
  }

  /* right-click context menus */
  _createContextMenus() {
    /** @fires {hookEvents:_getItemEntryContextOptions} */
    this._createContextMenu(this._getMembreEntryContextOptions, ".membre-contextmenu", {
      fixed: true,
      hookName: "MembreEntryContext",
      parentClassHooks: false,
    });
    this._createContextMenu(this._getCorpsEntryContextOptions, ".corps-contextmenu", {
      fixed: true,
      hookName: "CorpsContext",
      parentClassHooks: false,
    });
  }

  /* Context menu Membre*/
  _getMembreEntryContextOptions() {
    return [
      {
        label: `Aller dans son Jardin Secret`,
        icon: `<i class="fa-regular fa-face-clouds"></i>`,
        visible: (li) => {
          const actorId = li.dataset.actorId
          const actor = game.actors.get(actorId)
          if (!actor) return false
          return !actor.system.jardin
        },
        onClick: (event, target) => {
          const actorId = target.dataset.actorId
          this._onAllerJardin(actorId)
        },
      },
      {
        label: `Revenir dans le cabinet`,
        icon: `<i class="fa-regular fa-loveseat"></i>`,
        visible: (li) => {
          const actorId = li.dataset.actorId
          const actor = game.actors.get(actorId)
          if (!actor) return false
          return actor.system.jardin
        },
        onClick: (event, target) => {
          const actorId = target.dataset.actorId
          this._onQuitterJardin(actorId)
        },
      },
      {
        label: `Nommer comédien`,
        icon: `<i class="fa-solid fa-person-simple"></i>`,
        visible: (li) => {
          const actorId = li.dataset.actorId
          const actor = game.actors.get(actorId)
          if (!actor) return false
          return !actor.system.comedien
        },
        onClick: (event, target) => {
          const actorId = target.dataset.actorId
          this._onNommerComedien(actorId)
        },
      },
      {
        label: `Enlever`,
        icon: `<i class="fa-solid fa-trash"></i>`,
        visible: true,
        onClick: (event, target) => {
          const actorPosition = target.dataset.index
          const actorId = target.dataset.actorId
          const actor = game.actors.get(actorId)
          if (!actor) return false
          this._onEnleverMembre(actorId, actorPosition)
        },
      },
    ]
  }

  /**
   * Retourne les context options du menu Corps
   * @returns {object[]}
   * @private
   */
  _getCorpsEntryContextOptions() {
    return [
      {
        label: `Inconscience`,
        icon: `<i class="fa-regular fa-face-clouds"></i>`,
        visible: (li) => {
          return this.actor.system.corps ? true : false
        },
        onClick: (event, target) => {
          this._endormirCorps()
        },
      },
      {
        label: `Enlever`,
        icon: `<i class="fa-solid fa-trash"></i>`,
        visible: true,
        onClick: (event, target) => {
          const actorId = target.dataset.actorId
          this._enleverCorps(actorId)
        },
      },
    ]
  }

  /**
   * Déplace un membre dans son jardin
   * @param {*} id
   */
  async _onAllerJardin(actorId) {
    const actor = game.actors.get(actorId)
    if (!actor) return
    await actor.deplacerPosition(null, true)
    this.render()
  }

  /**
   * Déplace un membre hors de son jardin avec un déplacement automatique vers la position libre
   * Attribution automatique selon la qualité la plus haute si la sphère est libre
   * @param {*} id
   */
  async _onQuitterJardin(actorId) {
    const actor = game.actors.get(actorId)
    if (!actor) return
    await actor.deplacerPosition("auto", true)
    this.render()
  }

  /**
   * Nomme un des esprits comme comédien
   * @param {*} id
   *
   */
  async _onNommerComedien(actorId) {
    const actor = game.actors.get(actorId)
    if (!actor) return
    await this.actor.majComedien(actorId)
    this.render()
  }

  /**
   * Retire un membre de cabinet
   * @param {*} id
   */
  async _onEnleverMembre(actorId, actorPosition) {
    // Remet d'abord l'esprit dans son jardin pour tout nettoyer
    let esprit = game.actors.get(actorId)
    await esprit.deplacerPosition(null, true)
    // Supprime la position de l'esprit
    await esprit.update({ "system.positionArbre": "aucune" })
    // Puis supprime l'esprit du cabinet
    let esprits = this.actor.system.esprits
    const x = esprits.splice(actorPosition, 1)
    await this.actor.update({ "system.esprits": esprits })
    this.render()
  }

  /**
   * Endort tous les corps du cabinet
   * Renvoie les esprits dans leur jardin
   */
  async _endormirCorps() {
    for (let membreId of this.actor.system.esprits) {
      const membre = game.actors.get(membreId)
      await membre.deplacerPosition(null, true)
    }
    this.render()
  }

  /**
   * Enlève le corps du cabinet
   * Supprime l'id du corps dans le cabinet
   */
  async _enleverCorps(actorId) {
    let corps = game.actors.get(actorId)
    await corps.update({ "system.cabinet": null })
    await this.actor.update({ "system.corps": null })
    this.render()
  }



  
  /* -------------------------------------------------- */
  /*   DragDrop                                         */
  /* -------------------------------------------------- */

  /**
   * Define whether a user is able to begin a dragstart workflow for a given drag selector.
   * @param {string} selector       The candidate HTML selector for dragging.
   * @returns {boolean}             Can the current user drag this selector?
   * @protected
   */
  _canDragStart(selector) {
    return this.actor.isUnlocked;
  }

  /* -------------------------------------------------- */

  /**
   * Define whether a user is able to conclude a drag-and-drop workflow for a given drop selector.
   * @param {string} selector       The candidate HTML selector for the drop target.
   * @returns {boolean}             Can the current user drop on this selector?
   * @protected
   */
  _canDragDrop(selector) {
    return this.actor.isUnlocked;
  }

  /* -------------------------------------------------- */

  async _onDropItem(event, item) {
    if (["action", "arme", "armure", "corruption", "pouvoir"].includes(item.type)) return false
    else return super._onDropItem(event, item);
      }

  /** @override */
  async _onDropActor(event, actor) {
    if (!["esprit", "corps"].includes(actor.type)) return false

    const actorId = actor._id

    // Drop d'esprit
    if (actor.type === "esprit") {
      this.actor.ajouterEsprit(actor)
    }

    // Drop d'un corps
    if (actor.type === "corps") {
      // S'il y a déjà un corps dans le cabinet
      if (this.actor.system.corps) {
        // Récupère le corps déjà dans le cabinet et casse le lien avec le cabinet
        // Récupère le comédien s'il y en a
        const corps = game.actors.get(this.actor.system.corps)
        corps.update({ "system.cabinet": null })
      }
      // Ajout du nouveau corps dans le cabinet
      await this.actor.update({ "system.corps": actorId })
      // Ajout du lien du cabinet dans le corps
      await actor.update({ "system.cabinet": this.actor._id })
    }

    this.render()
  }


  /* -------------------------------------------------- */

}
