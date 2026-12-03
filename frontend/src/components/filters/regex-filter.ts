import { html, css, LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from 'lit/decorators.js';

import '@ensembl/ensembl-elements-common/components/input/input.js';

import type { RegexFilter as RegexFilterType } from '../../types/filters';

@customElement('ens-data-distiller-regex-filter')
export class RegexFilter extends LitElement {
  static styles = css`
    :host {
      display: block;
    }

    ens-input::part(input-wrapper) {
      width: 40ch;
    }
  `;

  @property({ type: Object })
  filterData: RegexFilterType | null = null;

  @property({ type: String })
  value = '';

  onChange(event: Event) {
    if (!this.filterData) {
      return;
    }

    const target = event.target as HTMLInputElement;
    const value = target.value.trim();
    const pattern = new RegExp(`^(?:${this.filterData.regex})$`);

    if (value && !pattern.test(value)) {
      return;
    }

    const outgoingEvent = new CustomEvent('change', {
      detail: value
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
        placeholder=${this.filterData.example}
        .label=${this.filterData.label}
        .value=${this.value}
        @change=${this.onChange}
      ></ens-input>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ens-data-distiller-regex-filter': RegexFilter;
  }
}