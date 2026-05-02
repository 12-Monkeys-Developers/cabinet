import { SYSTEM } from "../../config/system.mjs"
import CabinetItemSheet from "./item.mjs"

export default class GraceSheet extends CabinetItemSheet {
  static DEFAULT_OPTIONS = {
    classes: ["grace-sheet"],
    position: {
      width: 600,
      height: 420,
    },
  };
  /**
   * Le type d'Item qu'affiche cette Sheet
   * @type {string}
   */
  static itemType = "grace";

  static PARTS = {
    body: {
      template: `systems/${SYSTEM.id}/templates/sheets/grace.hbs`,
    },
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.item.system.description, { async: false })
    return context
  }
}
