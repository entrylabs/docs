/*
 * 검색 모달에서 검색어를 넣기 전에 보여 주는 패널(최근 검색어·추천 검색어·가이드 바로가기).
 * 마크업은 layout/partials/search_modal.ejs, 목록 설정은 themes/vue/_config.yml 의 search 에 있다.
 * pagefind-component-ui.js 다음에 module 로 불러야 window.PagefindComponents 를 쓸 수 있다.
 */
const STORAGE_KEY = 'entry-docs:recent-searches';
const MAX_RECENT = 5;

const modal = document.querySelector('pagefind-modal');
const panel = document.querySelector('[data-search-panel]');

const storage = {
    read() {
        try {
            const list = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
            return Array.isArray(list) ? list.filter((term) => typeof term === 'string' && term) : [];
        } catch (e) {
            return [];
        }
    },
    write(list) {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch (e) {
            // 저장할 수 없는 환경(사파리 개인 정보 보호 모드 등)에서는 기록만 건너뛴다
        }
    },
};

function saveRecent(term) {
    const value = term.trim();
    if (!value) return;
    const list = storage.read().filter((item) => item !== value);
    list.unshift(value);
    storage.write(list.slice(0, MAX_RECENT));
}

function removeRecent(term) {
    storage.write(storage.read().filter((item) => item !== term));
}

function getInput() {
    return modal && modal.querySelector('pagefind-input input');
}

function renderRecent() {
    const section = panel.querySelector('[data-search-recent]');
    const listEl = panel.querySelector('[data-search-recent-list]');
    const list = storage.read();
    listEl.textContent = '';
    list.forEach((term) => {
        const item = document.createElement('li');
        item.className = 'search-recent-item';

        const termButton = document.createElement('button');
        termButton.type = 'button';
        termButton.className = 'search-recent-term';
        termButton.dataset.searchTerm = term;
        termButton.textContent = term;

        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.className = 'search-recent-remove';
        removeButton.dataset.searchRemove = term;
        removeButton.setAttribute('aria-label', `최근 검색어 '${term}' 지우기`);
        removeButton.innerHTML = '<svg viewBox="0 0 16 16" width="10" height="10" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

        item.append(termButton, removeButton);
        listEl.appendChild(item);
    });
    section.hidden = list.length === 0;
}

function setEmptyState(term) {
    const isEmpty = !String(term || '').trim();
    // 같은 모달 안에서 Enter 로 남긴 말도 바로 보이도록, 패널이 다시 보일 때 목록을 새로 그린다
    if (isEmpty && panel.hidden) renderRecent();
    panel.hidden = !isEmpty;
    const body = modal.querySelector('pagefind-modal-body');
    if (body) body.classList.toggle('is-search-empty', isEmpty);
}

function searchFor(term) {
    const input = getInput();
    if (!input) return;
    input.value = term;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
}

function focusables() {
    if (panel.hidden) return [];
    return Array.from(panel.querySelectorAll('button, a[href]')).filter((el) => !el.closest('[hidden]'));
}

function moveFocus(current, step) {
    const items = focusables();
    const index = items.indexOf(current);
    const next = items[index + step];
    if (next) {
        next.focus();
        next.scrollIntoView({ block: 'nearest' });
    } else if (step < 0) {
        const input = getInput();
        if (input) input.focus();
    }
}

function bind() {
    const dialog = modal.querySelector('dialog');
    if (!dialog) return;

    // 검색어가 바뀌면(입력, esc 로 비우기, 칩 누르기) 패널을 보이거나 숨긴다
    const manager = window.PagefindComponents && window.PagefindComponents.getInstanceManager();
    const instance = manager && manager.getInstance('default');
    if (instance) instance.on('search', (term) => setEmptyState(term));
    dialog.addEventListener('input', (event) => {
        if (event.target === getInput()) setEmptyState(event.target.value);
    });

    // 모달을 열 때마다 최근 검색어를 다시 읽는다(다른 탭에서 바뀌었을 수 있다)
    new MutationObserver(() => {
        if (dialog.open) {
            renderRecent();
            const input = getInput();
            setEmptyState(input ? input.value : '');
        }
    }).observe(dialog, { attributes: true, attributeFilter: ['open'] });

    panel.addEventListener('click', (event) => {
        const remove = event.target.closest('[data-search-remove]');
        if (remove) {
            const items = focusables();
            const index = items.indexOf(remove);
            removeRecent(remove.dataset.searchRemove);
            renderRecent();
            // 지운 자리 근처로 포커스를 옮겨 키보드 사용자가 길을 잃지 않게 한다
            const rest = focusables();
            const target = rest[Math.min(Math.max(index - 1, 0), rest.length - 1)];
            if (target) target.focus();
            else if (getInput()) getInput().focus();
            return;
        }
        const chip = event.target.closest('[data-search-term]');
        if (chip) searchFor(chip.dataset.searchTerm);
    });

    // 결과를 열거나 Enter 로 검색한 말만 최근 검색어로 남긴다
    dialog.addEventListener('click', (event) => {
        if (event.target.closest('pagefind-results a')) {
            const input = getInput();
            if (input) saveRecent(input.value);
        }
    }, true);

    dialog.addEventListener('keydown', (event) => {
        const input = getInput();
        if (!input || event.isComposing) return;
        const target = event.target;

        if (target === input) {
            if (event.key === 'Enter' && input.value.trim()) {
                saveRecent(input.value);
                return;
            }
            // 패널이 보이면 ↓ 로 패널 첫 항목에 간다(pagefind 는 결과 목록으로 보내려 한다)
            if (event.key === 'ArrowDown' && !panel.hidden && focusables().length) {
                event.preventDefault();
                event.stopPropagation();
                moveFocus(null, 1);
            }
            return;
        }

        if (!panel.contains(target)) return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            event.stopPropagation();
            moveFocus(target, event.key === 'ArrowDown' ? 1 : -1);
        } else if (event.key === 'Home' || event.key === 'End') {
            const items = focusables();
            event.preventDefault();
            (event.key === 'Home' ? items[0] : items[items.length - 1]).focus();
        } else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey && event.key !== ' ') {
            // 패널에서 글자를 치면 입력창으로 돌아가 이어서 친다
            input.focus();
        }
    }, true);

    renderRecent();
    setEmptyState(getInput() ? getInput().value : '');
}

/*
 * 헤더 키캡 다듬기
 * - ⌘ 는 본문 폰트에 없어 대체 폰트로 그려지며 K 보다 위로 떠 보였다. 같은 높이의 SVG 로 바꾼다.
 * - 'Ctrl K' 처럼 글자 키면 붙여 쓰지 않도록 is-word 를 붙인다(⌘K 는 붙여 쓴다).
 * 키캡 묶음은 aria-hidden 이고 단축키 이름은 버튼의 aria-keyshortcuts 가 알려 준다.
 */
const COMMAND_ICON = '<svg class="pf-trigger-key-icon" viewBox="0 0 24 24" aria-hidden="true">'
    + '<path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    + '</svg>';

function polishShortcuts() {
    document.querySelectorAll('.pf-trigger-shortcut').forEach((shortcut) => {
        const keys = Array.from(shortcut.querySelectorAll('.pf-trigger-key'));
        keys.forEach((key) => {
            if (key.textContent.trim() === '\u2318') {
                key.classList.add('is-icon');
                key.innerHTML = COMMAND_ICON;
            }
        });
        const first = keys[0];
        shortcut.classList.toggle('is-word', !!first && !first.classList.contains('is-icon') && first.textContent.trim().length > 1);
    });
}
customElements.whenDefined('pagefind-modal-trigger').then(() => requestAnimationFrame(polishShortcuts));

if (modal && panel) {
    // pagefind-modal 이 자식 요소를 dialog 안으로 옮긴 뒤에 붙인다
    customElements.whenDefined('pagefind-modal').then(() => requestAnimationFrame(bind));
}
