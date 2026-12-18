import { html, css, LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from 'lit/decorators.js';

import '@ensembl/ensembl-elements-common/components/input/input.js';

import type {
  MatchStringFilter as MatchStringFilterType,
  PrefixStringFilter as PrefixStringFilterType
} from '../../types/filters';

type AdmissibleFilterType =
  | MatchStringFilterType
  | PrefixStringFilterType

@customElement('ens-data-distiller-match-string-filter')
export class MatchStringFilter extends LitElement {
  static styles = css`
    :host {
      display: block;
    }

    ens-input::part(input-wrapper) {
      width: 40ch;
    }
  `;

  @property({ type: Object })
  filterData: AdmissibleFilterType | null = null;

  @property({ type: String })
  value = '';

  onChange(event: Event) {
    const target = event.target as HTMLInputElement;

    const outgoingEvent = new CustomEvent('change', {
      detail: target.value.trim()
    });
    this.dispatchEvent(outgoingEvent);
  }

  render() {
    if (!this.filterData) {
      return null;
    }

    return html`
      <ens-input
        appearance="shaded"
        .label=${this.filterData.label}
        .value=${this.value}
        @change=${this.onChange}
      ></ens-input>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ens-data-distiller-match-string-filter': MatchStringFilter;
  }
}