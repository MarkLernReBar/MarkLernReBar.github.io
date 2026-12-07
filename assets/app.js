/* Portfolio interactive architecture explorer and UI bindings (vanilla ESM). */

export const STACK_FILTERS = [
  'Python',
  'TypeScript',
  'PostgreSQL',
  'MCP',
  'Skills',
  'Zero-Dep Stdlib',
];

export const LAYER_TONES = {
  1: 'sage',
  2: 'rose',
  3: 'slate',
  4: 'ochre',
  5: 'stone',
  6: 'moss',
};

export function normalizeQuery(raw) {
  return String(raw || '').trim().toLowerCase();
}

export function filterRepos(repos, { layer = 'all', query = '', stacks = [] } = {}) {
  const q = normalizeQuery(query);
  const activeStacks = Array.isArray(stacks) ? stacks : Array.from(stacks);

  return repos.filter((repo) => {
    if (layer !== 'all' && String(repo.layer) !== String(layer)) {
      return false;
    }

    if (activeStacks.length > 0) {
      const repoTags = new Set(repo.stackTags || []);
      for (const required of activeStacks) {
        if (!repoTags.has(required)) {
          return false;
        }
      }
    }

    if (q) {
      const haystack = [
        repo.name,
        repo.layerCode,
        repo.stack,
        repo.testsLabel,
        repo.failureSolved,
        repo.guarantee,
        ...(repo.stackTags || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }

    return true;
  });
}

export function sumVerifiedTests(repos) {
  return repos.reduce((acc, repo) => acc + Number(repo.tests || 0), 0);
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatNumber(n) {
  return Number(n).toLocaleString('en-US');
}

const EXTERNAL_ICON =
  '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5.5 3.5h7v7M12.5 3.5l-9 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function renderRepoCards(repos) {
  return `<div class="repo-grid">${repos
    .map((repo) => {
      const tone = LAYER_TONES[repo.layer] || 'stone';
      const flagshipTag = repo.flagship
        ? '<span class="pill pill-sage">Flagship</span>'
        : '';
      const ciUrl = `${repo.url}/actions/runs/${repo.ciRunId}`;
      return `
        <article class="repo-card">
          <div class="card-meta-row">
            <div class="badge-group">
              <span class="pill pill-${tone}">${escapeHtml(repo.layerCode)}</span>
              ${flagshipTag}
              <span class="pill pill-tests">${escapeHtml(repo.testsLabel)}</span>
            </div>
            <a class="pill pill-ci" href="${escapeHtml(ciUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Verified CI run for ${escapeHtml(repo.name)}">CI ${escapeHtml(repo.ciHead)}</a>
          </div>
          <h3 class="repo-card-title">
            <a href="${escapeHtml(repo.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(repo.name)}</a>
          </h3>
          <p class="repo-card-failure"><strong>Failure solved:</strong> ${escapeHtml(repo.failureSolved)}</p>
          <p class="repo-card-guarantee"><strong>Guarantee:</strong> ${escapeHtml(repo.guarantee)}</p>
          <div class="repo-card-foot">
            <span>${escapeHtml(repo.stack)}</span>
            <a class="repo-link" href="${escapeHtml(repo.url)}" target="_blank" rel="noopener noreferrer">GitHub ${EXTERNAL_ICON}</a>
          </div>
        </article>`;
    })
    .join('')}</div>`;
}

function renderRepoTable(repos) {
  return `
    <div class="repo-table-wrap">
      <table class="repo-table">
        <thead>
          <tr>
            <th scope="col">Repository</th>
            <th scope="col">Layer</th>
            <th scope="col">Verified tests</th>
            <th scope="col">Stack</th>
            <th scope="col">Failure solved and mechanical guarantee</th>
          </tr>
        </thead>
        <tbody>
          ${repos
            .map((repo) => {
              const tone = LAYER_TONES[repo.layer] || 'stone';
              const ciUrl = `${repo.url}/actions/runs/${repo.ciRunId}`;
              return `
                <tr>
                  <td class="col-repo">
                    <a href="${escapeHtml(repo.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(repo.name)}</a>
                    <div><a href="${escapeHtml(ciUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:0.7rem;color:var(--tone-sage-fg);font-weight:500;">CI pass ${escapeHtml(repo.ciHead)}</a></div>
                  </td>
                  <td><span class="pill pill-${tone}">${escapeHtml(repo.layerCode)}</span></td>
                  <td class="col-tests">${escapeHtml(repo.testsLabel)}</td>
                  <td style="font-family:var(--font-mono);font-size:0.75rem;">${escapeHtml(repo.stack)}</td>
                  <td>
                    <div style="margin-bottom:4px;"><strong>Solves:</strong> ${escapeHtml(repo.failureSolved)}</div>
                    <div style="color:var(--ink);"><strong>Guarantee:</strong> ${escapeHtml(repo.guarantee)}</div>
                  </td>
                </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    </div>`;
}

function initMobileMenu() {
  const toggle = document.querySelector('[data-nav-toggle]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  if (!toggle || !drawer) return;

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    drawer.classList.toggle('is-open', open);
    drawer.hidden = !open;
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
}

function initCopyButtons() {
  document.querySelectorAll('[data-copy-cmd]').forEach((button) => {
    button.addEventListener('click', async () => {
      const cmd = button.getAttribute('data-copy-cmd') || '';
      const labelEl = button.querySelector('[data-copy-label]');
      let copied = false;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(cmd);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        const temp = document.createElement('textarea');
        temp.value = cmd;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        try {
          copied = document.execCommand('copy');
        } catch {
          copied = false;
        }
        temp.remove();
      }

      if (copied && labelEl) {
        const original = labelEl.textContent;
        button.setAttribute('data-copied', 'true');
        labelEl.textContent = 'Copied';
        window.setTimeout(() => {
          button.removeAttribute('data-copied');
          labelEl.textContent = original;
        }, 1800);
      }
    });
  });
}

function initScrollReveals() {
  const targets = document.querySelectorAll('.reveal');
  if (targets.length === 0) return;

  if (
    typeof IntersectionObserver === 'undefined' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('js-ready');

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
  );

  targets.forEach((el) => observer.observe(el));
}

async function initArchitectureExplorer() {
  const resultsEl = document.getElementById('explorer-results');
  const statusEl = document.getElementById('explorer-status-text');
  const searchInput = document.getElementById('explorer-search');
  const resetBtn = document.getElementById('explorer-reset');
  const layerTabs = Array.from(document.querySelectorAll('[data-layer-tab]'));
  const stackButtons = Array.from(document.querySelectorAll('[data-stack-pill]'));
  const viewButtons = Array.from(document.querySelectorAll('[data-view-mode]'));

  if (!resultsEl || !statusEl) return;

  let dataset;
  try {
    const response = await fetch('./data/repos.json', { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    dataset = await response.json();
  } catch (err) {
    statusEl.textContent = 'Unable to load data/repos.json directly. Serve locally via HTTP to use live filtering.';
    resultsEl.innerHTML = `<div class="empty-state"><p>Run <code>python3 -m http.server 8080</code> in this folder or open <a href="https://github.com/MarkLernReBar" target="_blank" rel="noopener noreferrer">github.com/MarkLernReBar</a> to browse all 50 repositories.</p></div>`;
    return;
  }

  const allRepos = dataset.repos || [];
  const state = {
    layer: 'all',
    query: '',
    stacks: new Set(),
    view: 'cards',
  };

  const render = () => {
    const filtered = filterRepos(allRepos, {
      layer: state.layer,
      query: state.query,
      stacks: state.stacks,
    });
    const testSum = sumVerifiedTests(filtered);
    statusEl.textContent = `Showing ${filtered.length} of ${allRepos.length} systems | ${formatNumber(testSum)} verified CI tests`;

    const hasFilters = state.layer !== 'all' || state.query.trim() !== '' || state.stacks.size > 0;
    if (resetBtn) {
      resetBtn.hidden = !hasFilters;
    }

    if (filtered.length === 0) {
      resultsEl.innerHTML =
        '<div class="empty-state"><p>No repositories match the active filters. Clear the search query or remove a stack tag to inspect all 50 systems.</p></div>';
      return;
    }

    resultsEl.innerHTML =
      state.view === 'table' ? renderRepoTable(filtered) : renderRepoCards(filtered);
  };

  layerTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.layer = tab.getAttribute('data-layer-tab') || 'all';
      layerTabs.forEach((item) => {
        item.setAttribute('aria-selected', String(item === tab));
      });
      render();
    });
  });

  stackButtons.forEach((pill) => {
    pill.addEventListener('click', () => {
      const value = pill.getAttribute('data-stack-pill') || '';
      if (state.stacks.has(value)) {
        state.stacks.delete(value);
        pill.setAttribute('aria-pressed', 'false');
      } else {
        state.stacks.add(value);
        pill.setAttribute('aria-pressed', 'true');
      }
      render();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      state.query = searchInput.value;
      render();
    });

    document.addEventListener('keydown', (event) => {
      const tag = document.activeElement?.tagName;
      if (
        event.key === '/' &&
        tag !== 'INPUT' &&
        tag !== 'TEXTAREA' &&
        !event.metaKey &&
        !event.ctrlKey
      ) {
        event.preventDefault();
        searchInput.focus();
      }
    });
  }

  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.view = btn.getAttribute('data-view-mode') || 'cards';
      viewButtons.forEach((item) => {
        item.setAttribute('aria-pressed', String(item === btn));
      });
      render();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.layer = 'all';
      state.query = '';
      state.stacks.clear();
      if (searchInput) searchInput.value = '';
      layerTabs.forEach((item) => {
        item.setAttribute('aria-selected', String(item.getAttribute('data-layer-tab') === 'all'));
      });
      stackButtons.forEach((item) => item.setAttribute('aria-pressed', 'false'));
      render();
    });
  }

  render();
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initCopyButtons();
    initScrollReveals();
    initArchitectureExplorer();
  });
}
