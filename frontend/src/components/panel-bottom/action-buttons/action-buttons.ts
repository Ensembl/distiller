import { html, css, nothing, LitElement } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

import './popover';

import {
  styles as buttonsColumnStyles,
  renderButtonsColumn
} from './buttons-column';

import type { ConfigStore } from '../../../state/config-store';
import type { QueryStore } from '../../../state/query-store';
import type { ActionView } from '../../../types/action-view';

@customElement('ens-data-distiller-action-buttons')
export class ActionButtons extends LitElement {
  static styles = [
    buttonsColumnStyles,
    css`
      :host {
        --buttons-column-color: var(--color-white);
        --icon-button-height: 20px;
        --icon-button-width: 20px;
        position: absolute;
        top: 0;
        right: 0;
        transform: translateX(calc(100% - 10px));
        z-index: 1;
      }

      :host([inert]) {
        --icon-button-color: var(--color-grey);
      }
    `
  ];

  @property({ type: Object })
  configStore!: ConfigStore;

  @property({ type: Object })
  queryStore!: QueryStore;

  @state()
  actionView: ActionView = null;

  #onActionViewChange = (actionView: ActionView) => {
    this.actionView = actionView;
  }

  render() {
    return html`
      ${renderButtonsColumn({
        actionView: this.actionView,
        onActionViewChange: this.#onActionViewChange
      })}
      ${this.actionView ? html`
        <ens-data-distiller-action-buttons-popover
          .configStore=${this.configStore}
          .queryStore=${this.queryStore}
          .actionView=${this.actionView}
          .onActionViewChange=${this.#onActionViewChange}
        ></ens-data-distiller-action-buttons-popover>
      ` : nothing}
    `;
  }
}
