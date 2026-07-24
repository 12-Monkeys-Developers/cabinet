import { SYSTEM } from "../../config/system.mjs";
const { api, sheets } = foundry.applications;

export default class CabinetActorSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: [SYSTEM.id, "actor", "actor-sheet", "cabinet-scrollable"],
    actions: {
      toggleLockMode: this._toggleLockMode,
      changeSexe: this._sheetChangeSexe,
      itemCreate: this._itemCreate,
      itemDelete: this._itemDelete,
      editHTML: this._editHTML,
      cocherCaseSante: this._CocherCaseSante,
    },
    form: {
      submitOnChange: true,
    },
    position: {
      width: 800,
      height: 600,
    },
    tag: "form",
    window: {
      resizable: false,
      icon: "fas fa-gear",
    },
  };
  get title() {
    return this.actor.name;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    const isEditable = this.actor.isUnlocked;
    context.cssClass = isEditable ? "editable" : "locked";
    context.editable = isEditable;
    context.uneditable = !isEditable;
    context.femme = this.actor.sexeIllustration;
    context.actor = this.document;
    context.system = this.document.system;
    context.images = SYSTEM.IMAGES;
    context.unlocked = this.actor.isUnlocked;
    context.locked = !this.actor.isUnlocked;

    context.fields = this.document.schema.fields;
    context.systemFields = this.document.system.schema.fields;
    return context;
  }

  /**
   * Retourne les context options des embedded items
   * @returns {object[]}
   * @private
   */
  _getItemEntryContextOptions() {
    return [
      {
        label: `Frapper`,
        icon: `<i class="fa-regular fa-hand-fist"></i>`,
        visible: (li) => {
          const itemId = li.dataset.itemId;
          const item = this.actor.items.get(itemId);
          if (!item) return false;
          return item.type === "arme" && item.system.estCorpsACorps && this.actor.type === "corps";
        },
        onClick: (event, target) => {
          const armeId = target.dataset.itemId;
          this.actor.utiliserArme(armeId, "Frapper");
        },
      },
      {
        label: `Se bagarrer`,
        icon: `<i class="fa-regular fa-hand-back-fist"></i>`,
        visible: (li) => {
          const itemId = li.dataset.itemId;
          const item = this.actor.items.get(itemId);
          if (!item) return false;
          return item.type === "arme" && item.system.estCorpsACorps && this.actor.type === "corps";
        },
        onClick: (event, target) => {
          const armeId = target.dataset.itemId;
          this.actor.utiliserArme(armeId, "Se bagarrer");
        },
      },
      {
        label: `Tirer`,
        icon: `<i class="fa-solid fa-gun"></i>`,
        visible: (li) => {
          const itemId = li.dataset.itemId;
          const item = this.actor.items.get(itemId);
          if (!item) return false;
          return item.type === "arme" && item.system.estDistance && this.actor.type === "corps";
        },
        onClick: (event, target) => {
          const armeId = target.dataset.itemId;
          this.actor.utiliserArme(armeId, "Tirer");
        },
      },
      {
        label: `Lancer`,
        icon: `<i class="fa-regular fa-hand"></i>`,
        visible: (li) => {
          const itemId = li.dataset.itemId;
          const item = this.actor.items.get(itemId);
          if (!item) return false;
          return item.type === "arme" && item.system.estDistance && this.actor.type === "corps";
        },
        onClick: (event, target) => {
          const armeId = target.dataset.itemId;
          this.actor.utiliserArme(armeId, "Lancer");
        },
      },
      {
        label: `Calculer les dégâts`,
        icon: `<i class="fa-solid fa-dice"></i>`,
        visible: (li) => {
          const itemId = li.dataset.itemId;
          const item = this.actor.items.get(itemId);
          if (!item) return false;
          return item.type === "arme";
        },
        onClick: async (event, target) => {
          const armeId = target.dataset.itemId;
          const arme = this.actor.items.get(armeId);
          if (!arme) return false;
          return this.actor.lancerDegats(armeId);
        },
      },
      {
        label: `Détails`,
        icon: `<i class="fa-regular fa-cogs"></i>`,
        visible: true,
        onClick: (event, target) => {
          const itemId = target.dataset.itemId;
          this._ouvrirItem(itemId);
        },
      },
      {
        label: `Supprimer`,
        icon: `<i class="fa-solid fa-trash"></i>`,
        visible: true,
        onClick: (event, target) => {
          const itemId = target.dataset.itemId;
          this._supprimerItem(itemId);
        },
      },
    ];
  }
  /* -------------------------------------------------- */
  /*   Actions                                          */
  /* -------------------------------------------------- */

  /**
   * Toggle Lock vs. Unlock sheet
   *
   * @this ActorSheet
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
   */
  static async _toggleLockMode(event, target) {
    let flagData = await this.actor.getFlag(game.system.id, "SheetUnlocked");
    if (flagData) await this.actor.unsetFlag(game.system.id, "SheetUnlocked");
    else await this.actor.setFlag(game.system.id, "SheetUnlocked", "SheetUnlocked");
    this.render();
  }

  static async _sheetChangeSexe(event, target) {
    let flagData = await this.actor.getFlag(game.system.id, "femme");
    if (flagData) await this.actor.unsetFlag(game.system.id, "femme");
    else await this.actor.setFlag(game.system.id, "femme", "femme");
    this.actor.sheet.render(true);
  }

  /**
   * Créer un embedded item
   *
   * @name _onItemCreate
   * @param {*} event
   */
  static _itemCreate(event, target) {
    let itemData = {
      type: target.dataset.field,
    };
    switch (type) {
      case "acquis":
        itemData.name = game.i18n.localize("CDM.NOUVEAU.acquis");
        break;
      case "arme":
        itemData.name = game.i18n.localize("CDM.NOUVEAU.arme");
        break;
      case "armure":
        itemData.name = game.i18n.localize("CDM.NOUVEAU.armure");
        break;
      case "corruption":
        itemData.name = game.i18n.localize("CDM.NOUVEAU.corruption");
        break;
    }
    return this.actor.createEmbeddedDocuments("Item", [itemData]);
  }

  /**
   * Supprimer un embedded item
   *
   * @name _onItemDelete
   * @param {*} event
   */
  static async _onItemDelete(event, target) {
    let itemId = target.dataset.field;
    await this._supprimerItem(itemId);
  }

  _ouvrirItem(itemId) {
    const item = this.actor.items.get(itemId);
    if (item) item.sheet.render(true);
  }

  async _supprimerItem(itemId) {
    let item = this.actor.items.get(itemId);
    if (item === null) {
      return;
    }
    await this.actor.deleteEmbeddedDocuments("Item", [item.id], { render: true });
    if (this.actor.type === "esprit" && item.type === "corruption") {
      Hooks.callAll("cabinet.deleteCorruptionOnEsprit", item.uuid);
    }
  }

  /**
   * Coche ou décoche une case de santé
   * @param {Event} event
   */
  static async _CocherCaseSante(event, target) {
    if (this.actor.type !== "corps" && this.actor.type !== "pnj") return;
    let index = parseInt(target.dataset.index);
    let zone = target.dataset.zone;
    let nouvelleValeur = index < this.actor.system.sante[zone].seuil - 1 ? index + 1 : index;

    if (index == this.actor.system.sante[zone].seuil - 1) {
      return;
    } else if (nouvelleValeur == this.actor.system.sante[zone].valeur) await this.actor.update({ [`system.sante.${zone}.valeur`]: nouvelleValeur - 1 });
    else await this.actor.update({ [`system.sante.${zone}.valeur`]: nouvelleValeur });
  }

  /* Porter/enlever armure pour Corps et PNJ*/
  /**
   *
   * @param {*} event
   * @returns
   */
  async _onRender(context, options) {
    await super._onRender(context, options);
    // Inputs with on class `skillEdit`
    const armorChg = this.element.querySelectorAll(".inline-edit");
    for (const input of armorChg) {
      input.addEventListener("change", (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        const element = e.currentTarget;
        const itemId = element.dataset.itemId;
        let item = this.actor.items.get(itemId);
        //console.log("item", item);

        let field = element.dataset.field;
        let newValue;
        if (element.type === "checkbox") newValue = element.checked;
        else if (element.type === "number") newValue = element.valueAsNumber;
        else newValue = element.value;
        return item.update({ [field]: newValue });
      });
    }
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
    this._createActorContextMenus();
  }

  /* right-click context menus */
  _createActorContextMenus() {
    /** @fires {hookEvents:_getItemEntryContextOptions} */
    this._createContextMenu(this._getItemEntryContextOptions, ".item-contextmenu", {
      fixed: true,
      hookName: "ItemEntryContext",
      parentClassHooks: false,
    });
  }
}
