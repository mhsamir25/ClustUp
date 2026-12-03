import QRCode from 'qrcode';
import { icons } from '../lib/icons';
import { actions, state } from '../lib/state';
import { escapeHtml } from '../types';

let lastQrUri = '';
let cachedQrUrl = '';
let copiedField: 'pin' | 'uri' | null = null;

export function mountPairingModal(dialog: HTMLDialogElement): void {
  dialog.setAttribute('closedby', 'any');
  dialog.setAttribute('aria-labelledby', 'pairing-modal-title');

  // Fallback click-outside light-dismiss when `closedby="any"` is unsupported (Modern Web Guidance)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  }

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
    actions.setPairingDialogOpen(false);
  });
}

async function copyValue(value: string, field: 'pin' | 'uri', dialog: HTMLDialogElement): Promise<void> {
  try {
    await navigator.clipboard.writeText(value);
    copiedField = field;
    updatePairingModal(dialog);
    window.setTimeout(() => {
      copiedField = null;
      updatePairingModal(dialog);
    }, 1600);
  } catch {
    // Ignore clipboard failure
  }
}

export function updatePairingModal(dialog: HTMLDialogElement): void {
  if (state.pairingDialogOpen && !dialog.open) {
    dialog.showModal();
  } else if (!state.pairingDialogOpen && dialog.open) {
    dialog.close();
  }

  if (!state.pairingDialogOpen) return;

  const pairing = state.snapshot?.pairing;

  if (pairing?.inviteUri && pairing.inviteUri !== lastQrUri) {
    lastQrUri = pairing.inviteUri;
    cachedQrUrl = '';
    void QRCode.toDataURL(pairing.inviteUri, {
      width: 180,
      margin: 1,
      color: { dark: '#0d0f14', light: '#ffffff' },
    })
      .then((url) => {
        cachedQrUrl = url;
        const img = dialog.querySelector<HTMLImageElement>('#pairing-qr-img');
        if (img) img.src = url;
      })
      .catch(() => {});
  }

  dialog.innerHTML = `
    <div class="modal-header">
      <h2 id="pairing-modal-title" class="modal-title">Add Device</h2>
      <button type="button" class="icon-btn" id="close-pairing-btn" aria-label="Close">
        ${icons.close}
      </button>
    </div>

    <div class="modal-body">
      ${
        pairing
          ? `
        <div class="pin-box">
          <div class="pin-box-top">
            <span>6-Digit PIN</span>
            <span class="tabular">${pairing.expiresInSecs}s left</span>
          </div>
          <div class="pin-row">
            <div class="pin-code mono">${escapeHtml(pairing.pin.slice(0, 3))} ${escapeHtml(pairing.pin.slice(3))}</div>
            <button type="button" class="btn btn-sm btn-secondary" id="copy-pin-btn">
              ${copiedField === 'pin' ? `${icons.check} Copied` : `${icons.copy} Copy`}
            </button>
          </div>
        </div>

        <div class="qr-box">
          <div class="qr-frame">
            <img id="pairing-qr-img" src="${cachedQrUrl}" alt="Join QR code" />
          </div>
          <div class="stack" style="gap: 10px; min-width: 0">
            <div style="font-size: 13px; font-weight: 500">Invite Link</div>
            <div class="uri-preview mono">${escapeHtml(pairing.inviteUri)}</div>
            <div style="display: flex; gap: 8px">
              <button type="button" class="btn btn-sm btn-primary" id="copy-uri-btn">
                ${copiedField === 'uri' ? `${icons.check} Copied` : `${icons.copy} Copy Link`}
              </button>
              <button type="button" class="btn btn-sm btn-secondary" id="rotate-pin-btn">
                ${icons.refresh} New
              </button>
            </div>
          </div>
        </div>
      `
          : `
        <div style="text-align: center; padding: 14px 0">
          <p style="margin: 0 0 14px; font-size: 13px; color: var(--text-secondary)">Code expired.</p>
          <button type="button" class="btn btn-primary" id="rotate-pin-btn">
            ${icons.refresh} New Code
          </button>
        </div>
      `
      }
    </div>
  `;

  dialog.querySelector('#close-pairing-btn')?.addEventListener('click', () => {
    dialog.close();
  });

  if (pairing) {
    dialog.querySelector('#copy-pin-btn')?.addEventListener('click', () => {
      void copyValue(pairing.pin, 'pin', dialog);
    });
    dialog.querySelector('#copy-uri-btn')?.addEventListener('click', () => {
      void copyValue(pairing.inviteUri, 'uri', dialog);
    });
  }

  dialog.querySelector('#rotate-pin-btn')?.addEventListener('click', () => {
    void actions.startPairing();
  });
}
