import { SYSTEM } from "../../config/system.mjs"
import CabinetItemSheet from "./item.mjs"
export default class PouvoirSheet extends CabinetItemSheet {
  static DEFAULT_OPTIONS = {
    classes: ["pouvoir-sheet"],
    position: {
      width: 500,
      height: 500,
    },
  };
  /**
   * Le type d'Item qu'affiche cette Sheet
   * @type {string}
   */
  static itemType = "pouvoir";

  static PARTS = {
    body: {
      template: `systems/${SYSTEM.id}/templates/sheets/pouvoir.hbs`,
    },
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.item.system.description, { async: false });
    context.spheres = SYSTEM.SPHERES;
    context.imgsphere = SYSTEM.IMAGES[this.item.system.sphere + "_logo"];
    context.selectNiveau = {
      1: "1",
      2: "2",
      3: "3",
    };

    return context;
  }
}
