import { SYSTEM } from "../../config/system.mjs"
import CabinetItemSheet from "./item.mjs"

export default class ActionSheet extends CabinetItemSheet {
  static DEFAULT_OPTIONS = {
    classes: ["action-sheet"],
    position: {
      height: 550,
      width: 520,
    },
    window: {
      resizable: true,
    },
  };
  /**
   * Le type d'Item qu'affiche cette Sheet
   * @type {string}
   */
  static itemType = "action";

  static PARTS = {
    body: {
      template: `systems/${SYSTEM.id}/templates/sheets/action.hbs`,
    },
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.circonstancesHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.item.system.circonstances, { async: false })
    context.desastreHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.item.system.desastre, { async: false })

    return context
  }
}
