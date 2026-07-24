import { SYSTEM } from "../../config/system.mjs";
const { api, sheets } = foundry.applications;

export default class CabinetItemSheet extends api.HandlebarsApplicationMixin(sheets.ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: [SYSTEM.id, "item", "item-sheet", "cabinet-scrollable"],
    actions: {
      toggleLockMode: this._toggleLockMode,
      editHTML: this._editHTML,
    },
    form: {
      submitOnChange: true,
    },
    position: {
      width: 400,
      height: 800,
    },
    tag: "form",
    window: {
      resizable: false,
      icon: "fas fa-gear",
    },
  };
  get title() {
    return this.item.name;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    // Add the item document.
    context.document = this.document;
    context.item = this.item;
    context.system = this.item.system;

    const isEditable = this.isEditable;
    context.cssClass = isEditable ? "editable" : "locked";
    context.editable = isEditable;
    context.unlocked = this.item.isUnlocked;
    context.locked = !this.item.isUnlocked;

    context.fields = this.document.schema.fields;
    context.systemFields = this.document.system.schema.fields;
    context.images = SYSTEM.IMAGES
    return context;
  }
  /* -------------------------------------------------- */
  /*   Actions                                          */
  /* -------------------------------------------------- */

  /**
   * Toggle Lock vs. Unlock sheet
   *
   * @this ItemSheet
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
   */
  static async _toggleLockMode(event, target) {
    let flagData = await this.item.getFlag(game.system.id, "SheetUnlocked");
    if (flagData) await this.item.unsetFlag(game.system.id, "SheetUnlocked");
    else await this.item.setFlag(game.system.id, "SheetUnlocked", "SheetUnlocked");
    this.render();
  }
}
