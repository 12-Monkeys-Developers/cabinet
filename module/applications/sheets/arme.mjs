import { SYSTEM } from "../../config/system.mjs"
import CabinetItemSheet from "./item.mjs"

export default class ArmeSheet extends CabinetItemSheet {
  static DEFAULT_OPTIONS = {
    classes: ["arme-sheet"],
    position: {
      height: 390,
      width: 550,
    },
    window: {
      resizable: true,
    },
  };
  /**
   * Le type d'Item qu'affiche cette Sheet
   * @type {string}
   */
  static itemType = "arme";

  static PARTS = {
    body: {
      template: `systems/${SYSTEM.id}/templates/sheets/arme.hbs`,
    },
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.item.system.description, { async: false })
    context.selectPrecision = {
      "-2": "-2",
      "-1": "-1",
      0: "0",
      1: "1",
      2: "2",
      3: "3",
    }
    return context
  }
}
