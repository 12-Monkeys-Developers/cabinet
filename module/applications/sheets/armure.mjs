import { SYSTEM } from "../../config/system.mjs"
import CabinetItemSheet from "./item.mjs"

export default class ArmureSheet extends CabinetItemSheet {
  static DEFAULT_OPTIONS = {
    classes: ["armure-sheet"],
    position: {
      height: 600,
      width: 410,
    },
  };
  /**
   * Le type d'Item qu'affiche cette Sheet
   * @type {string}
   */
  static itemType = "armure";

  static PARTS = {
    body: {
      template: `systems/${SYSTEM.id}/templates/sheets/armure.hbs`,
    },
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.item.system.description, { async: false });
    return context;
  }
}
