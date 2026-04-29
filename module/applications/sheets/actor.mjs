export default class CabinetActorSheet extends foundry.appv1.sheets.ActorSheet {
  // TODO A passer en AppV2 avant Foundry V16
  static _warnedAppV1 = true

  /** @inheritdoc */
  static get defaultOptions() {
    const options = super.defaultOptions
    return Object.assign(options, {
      width: 800,
      height: 600,
      classes: ["cabinet", "sheet", "actor", this.actorType],
      template: `systems/${SYSTEM.id}/templates/sheets/${this.actorType}.hbs`,
      resizable: false,
      scrollY: [],
    })
  }

  /** @override */
  async getData(options) {
    const context = {}

    const isEditable = this.actor.isUnlocked
    context.cssClass = isEditable ? "editable" : "locked"
    context.editable = isEditable
    context.uneditable = !isEditable
    context.femme = this.actor.sexeIllustration

    context.actor = this.document
    context.system = this.document.system

    context.images = SYSTEM.IMAGES

    return context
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
          const itemId = li.dataset.itemId
          const item = this.actor.items.get(itemId)
          if (!item) return false
          return item.type === "arme" && item.system.estCorpsACorps && this.actor.type === "corps"
        },
        onClick: (event, target) => {
          const armeId = target.dataset.itemId
          this.actor.utiliserArme(armeId, "Frapper")
        },
      },
      {
        label: `Se bagarrer`,
        icon: `<i class="fa-regular fa-hand-back-fist"></i>`,
        visible: (li) => {
          const itemId = li.dataset.itemId
          const item = this.actor.items.get(itemId)
          if (!item) return false
          return item.type === "arme" && item.system.estCorpsACorps && this.actor.type === "corps"
        },
        onClick: (event, target) => {
          const armeId = target.dataset.itemId
          this.actor.utiliserArme(armeId, "Se bagarrer")
        },
      },
      {
        label: `Tirer`,
        icon: `<i class="fa-solid fa-gun"></i>`,
        visible: (li) => {
          const itemId = li.dataset.itemId
          const item = this.actor.items.get(itemId)
          if (!item) return false
          return item.type === "arme" && item.system.estDistance && this.actor.type === "corps"
        },
        onClick: (event, target) => {
          const armeId = target.dataset.itemId
          this.actor.utiliserArme(armeId, "Tirer")
        },
      },
      {
        label: `Lancer`,
        icon: `<i class="fa-regular fa-hand"></i>`,
        visible: (li) => {
          const itemId = li.dataset.itemId
          const item = this.actor.items.get(itemId)
          if (!item) return false
          return item.type === "arme" && item.system.estDistance && this.actor.type === "corps"
        },
        onClick: (event, target) => {
          const armeId = target.dataset.itemId
          this.actor.utiliserArme(armeId, "Lancer")
        },
      },
      {
        label: `Calculer les dégâts`,
        icon: `<i class="fa-solid fa-dice"></i>`,
        visible: (li) => {
          const itemId = li.dataset.itemId
          const item = this.actor.items.get(itemId)
          if (!item) return false
          return item.type === "arme"
        },
        onClick: async  (event, target) => {
          const armeId = target.dataset.itemId
          const arme = this.actor.items.get(armeId)
          if (!arme) return false
          return this.actor.lancerDegats(armeId)
        },
      },
      {
        label: `Détails`,
        icon: `<i class="fa-regular fa-cogs"></i>`,
        visible: true,
        onClick: (event, target) => {
          const itemId = target.dataset.itemId
          this._ouvrirItem(itemId)
        },
      },
      {
        label: `Supprimer`,
        icon: `<i class="fa-solid fa-trash"></i>`,
        visible: true,
        onClick: (event, target) => {
          const itemId = target.dataset.itemId
          this._supprimerItem(itemId)
        },
      },
    ]
  }

  activateListeners(html) {
    super.activateListeners(html)

    // Lock/Unlock la fiche
    html[0].querySelectorAll(".sheet-change-lock").forEach((el) => el.addEventListener("click", this._onSheetChangelock.bind(this)))
    html[0].querySelectorAll(".change-sexe").forEach((el) => el.addEventListener("click", this._onSheetChangeSexe.bind(this)))
    html[0].querySelectorAll(".item-create").forEach((el) => el.addEventListener("click", this._onItemCreate.bind(this)))
    html[0].querySelectorAll(".item-edit").forEach((el) => el.addEventListener("click", (ev) => this._onItemEdit(ev)))
    html[0].querySelectorAll(".item-delete").forEach((el) => el.addEventListener("click", (ev) => this._onItemDelete(ev)))
    html[0].querySelectorAll(".inline-edit").forEach((el) => el.addEventListener("change", this._onEmbeddedItemEdit.bind(this)))

    // Activate context menu
    this._contextMenu(html)

    // Santé pour le corps et les PNJs
    if (this.actor.type === "corps" || this.actor.type === "pnj") {
      html[0].querySelectorAll(".case-sante").forEach((el) => el.addEventListener("click", this._onCocherCaseSante.bind(this)))
    }
  }

  /** @inheritdoc */
  _contextMenu(html) {
    foundry.applications.ux.ContextMenu.implementation.create(this, html[0], ".item-contextmenu", this._getItemEntryContextOptions(), { jQuery: false })
  }

  /**
   * Manage the lock/unlock button on the sheet
   *
   * @name _onSheetChangelock
   * @param {*} event
   */
  async _onSheetChangelock(event) {
    event.preventDefault()

    let flagData = await this.actor.getFlag(game.system.id, "SheetUnlocked")
    if (flagData) await this.actor.unsetFlag(game.system.id, "SheetUnlocked")
    else await this.actor.setFlag(game.system.id, "SheetUnlocked", "SheetUnlocked")
    this.actor.sheet.render(true)
  }

  async _onSheetChangeSexe(event) {
    event.preventDefault()

    let flagData = await this.actor.getFlag(game.system.id, "femme")
    if (flagData) await this.actor.unsetFlag(game.system.id, "femme")
    else await this.actor.setFlag(game.system.id, "femme", "femme")
    this.actor.sheet.render(true)
  }

  /**
   * Créer un embedded item
   *
   * @name _onItemCreate
   * @param {*} event
   */
  _onItemCreate(event) {
    event.preventDefault()
    let element = event.currentTarget
    let itemData = {
      type: element.dataset.type,
    }
    switch (element.dataset.type) {
      case "acquis":
        itemData.name = game.i18n.localize("CDM.NOUVEAU.acquis")
        break
      case "arme":
        itemData.name = game.i18n.localize("CDM.NOUVEAU.arme")
        break
      case "armure":
        itemData.name = game.i18n.localize("CDM.NOUVEAU.armure")
        break
      case "corruption":
        itemData.name = game.i18n.localize("CDM.NOUVEAU.corruption")
        break
    }
    return this.actor.createEmbeddedDocuments("Item", [itemData])
  }

  /**
   * Editer un embedded item
   *
   * @name _onItemEdit
   * @param {*} event
   */
  _onItemEdit(event) {
    event.preventDefault()
    let element = event.currentTarget
    let itemId = element.dataset.field
    this._ouvrirItem(itemId)
  }

  /**
   * Supprimer un embedded item
   *
   * @name _onItemDelete
   * @param {*} event
   */
  async _onItemDelete(event) {
    event.preventDefault()
    let element = event.currentTarget
    let itemId = element.dataset.field
    await this._supprimerItem(itemId)
  }

  _ouvrirItem(itemId) {
    const item = this.actor.items.get(itemId)
    if (item) item.sheet.render(true)
  }

  async _supprimerItem(itemId) {
    let item = this.actor.items.get(itemId)
    if (item === null) {
      return
    }
    await this.actor.deleteEmbeddedDocuments("Item", [item.id], { render: true })
    if (this.actor.type === "esprit" && item.type === "corruption") {
      Hooks.callAll("cabinet.deleteCorruptionOnEsprit", item.uuid)
    }
  }

  /**
   * Coche ou décoche une case de santé
   * @param {Event} event
   */
  async _onCocherCaseSante(event) {
    event.preventDefault()
    const element = event.currentTarget

    let index = parseInt(element.dataset.index)
    let zone = element.dataset.zone
    let nouvelleValeur = index < this.actor.system.sante[zone].seuil - 1 ? index + 1 : index

    if (index == this.actor.system.sante[zone].seuil - 1) {
      return
    } else if (nouvelleValeur == this.actor.system.sante[zone].valeur) await this.actor.update({ [`system.sante.${zone}.valeur`]: nouvelleValeur - 1 })
    else await this.actor.update({ [`system.sante.${zone}.valeur`]: nouvelleValeur })
  }
  /**
   *
   * @param {*} event
   * @returns
   */
  _onEmbeddedItemEdit(event) {
    event.preventDefault()
    const itemId = event.currentTarget.dataset.itemId;
    let item = this.actor.items.get(itemId)

    const element = event.currentTarget
    let field = element.dataset.field
    let newValue
    if (element.type === "checkbox") newValue = element.checked
    else if (element.type === "number") newValue = element.valueAsNumber
    else newValue = element.value
    return item.update({ [field]: newValue })
  }
}
