import { icons } from '../lib/icons';
import { actions, state } from '../lib/state';
import { escapeHtml } from '../types';

const SAMPLE_PROMPTS = [
  'Summarize how our connected laptops share this model',
  'Write a clean Python function to sort tasks by priority',
  'Give me 5 study tips for computer networks exams',
];

function renderMessagesHtml(): string {
  const activeModel = state.catalog.find((m) => m.id === state.snapshot?.activeModelId);

  if (state.messages.length === 0) {
    return `
      <div class="chat-empty">
        <div class="chat-empty-icon">${icons.chat}</div>
        <h2>${escapeHtml(activeModel?.name ?? 'Qwen2.5-14B')}</h2>
        <p>Ask anything. Your connected devices answer together locally.</p>
        <div class="prompt-list">
          ${SAMPLE_PROMPTS.map(
            (prompt, idx) => `
              <button type="button" class="prompt-btn" data-sample-prompt="${idx}">
                ${escapeHtml(prompt)}
              </button>
            `
          ).join('')}
        </div>
      </div>
    `;
  }

  return `
    <div class="chat-center messages-list">
      ${state.messages
        .map(
          (msg) => `
          <div class="msg-row ${msg.role}">
            <div class="msg-bubble">
              ${
                msg.failoverBanner
                  ? `<div class="msg-notice">${escapeHtml(msg.failoverBanner)}</div>`
                  : ''
              }
              <div class="msg-text">${escapeHtml(msg.content || '...')}</div>
              ${
                msg.role === 'assistant' && msg.metrics
                  ? `<div class="msg-meta tabular">
                      <span>${msg.metrics.tokPerSec} tok/s</span>
                      <span>${msg.metrics.devices} ${msg.metrics.devices === 1 ? 'device' : 'devices'}</span>
                    </div>`
                  : ''
              }
            </div>
          </div>
        `
        )
        .join('')}
    </div>
  `;
}

export function mountChatView(container: HTMLElement): void {
  container.innerHTML = `
    <div class="chat-shell">
      <div class="chat-stats-bar">
        <span id="chat-model-label"></span>
        <div class="chat-stats-pills tabular">
          <span id="chat-speed-label"></span>
          <span id="chat-devices-label"></span>
        </div>
      </div>

      <div id="chat-failover-slot"></div>

      <div id="chat-feed" class="chat-feed scroller"></div>

      <div class="chat-composer">
        <form id="chat-form" class="composer-form">
          <label for="chat-input" class="sr-only">Message</label>
          <textarea
            id="chat-input"
            class="textarea composer-input"
            rows="1"
            placeholder="Message your swarm..."
          ></textarea>
          <button id="chat-send-btn" type="submit" class="btn btn-primary">
            ${icons.send}
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  `;

  const form = container.querySelector<HTMLFormElement>('#chat-form')!;
  const textarea = container.querySelector<HTMLTextAreaElement>('#chat-input')!;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = textarea.value.trim();
    if (!text || state.streaming) return;
    textarea.value = '';
    textarea.style.height = '';
    void actions.sendChatPrompt(text);
  });

  // IME-safe Enter-to-Submit
  textarea.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (e.isComposing || e.keyCode === 229) return;
      form.requestSubmit();
    }
  });

  textarea.addEventListener('input', () => {
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(140, textarea.scrollHeight)}px`;
    updateChatSendButton(container);
  });

  updateChatView(container, true);
}

function updateChatSendButton(container: HTMLElement): void {
  const textarea = container.querySelector<HTMLTextAreaElement>('#chat-input');
  const sendBtn = container.querySelector<HTMLButtonElement>('#chat-send-btn');
  if (!textarea || !sendBtn) return;
  sendBtn.disabled = state.streaming || !textarea.value.trim();
  const label = sendBtn.querySelector('span');
  if (label) label.textContent = state.streaming ? 'Sending...' : 'Send';
}

export function updateChatView(container: HTMLElement, rerenderMessages: boolean): void {
  const activeModel = state.catalog.find((m) => m.id === state.snapshot?.activeModelId);
  const aliveCount = state.snapshot?.peers.filter((p) => p.health !== 'dead').length ?? 0;

  const modelEl = container.querySelector('#chat-model-label');
  const speedEl = container.querySelector('#chat-speed-label');
  const devicesEl = container.querySelector('#chat-devices-label');
  const failoverSlot = container.querySelector('#chat-failover-slot');

  if (modelEl) modelEl.textContent = activeModel?.name ?? 'Qwen2.5-14B';
  if (speedEl) {
    speedEl.textContent = state.liveTokPerSec > 0 ? `${state.liveTokPerSec} tok/s` : 'Ready';
  }
  if (devicesEl) {
    devicesEl.textContent = `${aliveCount} ${aliveCount === 1 ? 'device' : 'devices'}`;
  }
  if (failoverSlot) {
    failoverSlot.innerHTML = state.failoverBanner
      ? `<div class="msg-notice" style="margin: 12px 28px 0">${escapeHtml(state.failoverBanner)}</div>`
      : '';
  }

  updateChatSendButton(container);

  if (rerenderMessages) {
    const feed = container.querySelector<HTMLElement>('#chat-feed');
    if (feed) {
      feed.innerHTML = renderMessagesHtml();
      feed.querySelectorAll<HTMLButtonElement>('[data-sample-prompt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.samplePrompt);
          const prompt = SAMPLE_PROMPTS[idx];
          if (prompt) void actions.sendChatPrompt(prompt);
        });
      });
      feed.scrollTop = feed.scrollHeight;
    }
  }
}
