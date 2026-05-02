import { SYSTEM } from "../../config/system.mjs"
import CabinetItemSheet from "./item.mjs"

export default class AcquisSheet extends CabinetItemSheet {
  static DEFAULT_OPTIONS = {
    classes: ["acquis-sheet"],
    position: {
      height: 380,
      width: 600,
    },
    window: {
      resizable: true,
    },
  };

  static itemType = "acquis";

  static PARTS = {
    body: {
      template: `systems/${SYSTEM.id}/templates/sheets/acquis.hbs`,
    },
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.spheres = SYSTEM.SPHERES
    context.selectValeur = {
      1: "1",
      2: "2",
      3: "3",
    }
    context.descriptionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.item.system.description, { async: false })
    return context
  }
}
