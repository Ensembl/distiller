import { html, css, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import '@ensembl/ensembl-elements-common/components/button/button.js';
import '@ensembl/ensembl-elements-common/components/text-button/text-button.js';

import { focusFirstEligibleChild } from '../../../utils/focus-utils';
import { checkOutsideClick } from '../../../utils/check-outside-click';

import {
  styles as buttonsColumnStyles,
  renderButtonsColumn
} from './buttons-column';

import type { ConfigStore } from '../../../state/config-store';
import type { QueryStore } from '../../../state/query-store';
import type { ActionView } from '../../../types/action-view';

@customElement('ens-data-distiller-action-buttons-popover')
export class ActionButtonsPopover extends LitElement {
  static styles = [
    buttonsColumnStyles,
    css`
      :host {
        --buttons-column-color: transparent;
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        background-color: var(--color-light-grey);
        border-radius: 5px;
        padding-left: 40px;
        padding-bottom: 30px;
        display: grid;
        grid-template-columns: 1fr auto;
        width: 600px;
      }

      .title {
        font-weight: var(--font-weight-bold);
        padding-top: 24px;
      }

      .clear-content {
        display: grid;
        grid-template-columns: 1fr auto;
        grid-template-rows: auto 1fr;
        column-gap: 60px;
        row-gap: 24px;
        grid-template-areas:
          'title title'
          'message buttons';
        padding-right: 70px;

        .title {
          grid-area: title;
        }

        .message {
          grid-area: message;
          color: var(--color-red);
        }

        .action-buttons {
          grid-area: buttons;
          display: flex;
          align-items: center;
          align-self: start;
          column-gap: 40px;
        }
      }
    `
  ];

  @property({ type: Object })
  configStore!: ConfigStore;

  @property({ type: Object })
  queryStore!: QueryStore;

  @property({ attribute: false })
  actionView: ActionView = null;

  @property({ attribute: false })
  onActionViewChange!: (actionView: ActionView) => void;

  protected firstUpdated() {
    focusFirstEligibleChild(this.shadowRoot as ShadowRoot);
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('keyup', this.#onKeyPress);
    document.addEventListener('mousedown', this.#checkOutsideClick);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('keyup', this.#onKeyPress);
    document.removeEventListener('mousedown', this.#checkOutsideClick);
  }

  #checkOutsideClick = (event: MouseEvent) => {
    const { isClickOutside } = checkOutsideClick({
      event,
      element: this
    });

    if (isClickOutside) {
      this.onActionViewChange(null);
    }
  }

  #onKeyPress = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      this.onActionViewChange(null);
    }
  }

  #onClear() {
    const defaultSelectedColumnIds = this.configStore.state.columns
      .filter(column => column.enable_by_default)
      .map(column => column.id);

    this.queryStore.actions.reset();
    this.queryStore.actions.setSelectedColumnIds(defaultSelectedColumnIds);
    this.onActionViewChange(null);
  }

  render() {
    if (this.actionView === 'clear') {
      return this.renderClearContent();
    } else if (this.actionView === 'download') {
      return this.renderDownloadContent();
    }
  }

  renderClearContent() {
    return html`
      <div class="clear-content">
        <div class="title">
          Clear all data
        </div>
        <div class="message">
          Any configuration of the table will be lost if you clear the data —
          do you wish to continue?
        </div>
        <div class="action-buttons">
          <ens-button
            variant="action"
            @click=${this.#onClear}
            autofocus
          >
            Clear
          </ens-button>
          <ens-text-button @click=${() => this.onActionViewChange(null)}>
            Cancel
          </ens-text-button>
        </div>
      </div>
      ${renderButtonsColumn({
        actionView: this.actionView,
        onActionViewChange: this.onActionViewChange
      })}
    `;
  }

  renderDownloadContent() {
    return html`
      <div class="title">
        Download data
      </div>
      ${renderButtonsColumn({
        actionView: this.actionView,
        onActionViewChange: this.onActionViewChange
      })}
    `;
  }
}
