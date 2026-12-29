const header = document.querySelector('header');
const triggers = header.querySelectorAll('[data-panel]');
const mobileLinks = header.querySelector('.mobile-links');
header.querySelectorAll('nav > a:not(.brand,.icon)').forEach(link => {
    mobileLinks.append(link.cloneNode(true));
});

function showPanel(id) {
    header.querySelectorAll('header > div').forEach(panel => {
        panel.hidden = panel.id !== id;
    });
    triggers.forEach(button => button.setAttribute('aria-expanded', String(button.dataset.panel === id)));
    if (id === 'search') header.querySelector('input').focus();
}
showPanel(null);
triggers.forEach(button => {
    const id = button.dataset.panel;
    button.setAttribute('aria-controls', id);
    button.addEventListener('click', () => showPanel(document.getElementById(id).hidden ? id : null));
});
document.addEventListener('click', event => {
    if (!header.contains(event.target) || event.target.closest('a')) showPanel(null);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') showPanel(null);
});

const slides = document.querySelector('.slides');
if (slides) {
    const dots = [...document.querySelectorAll('.dot')];
    const current = () => Math.round(slides.scrollLeft / slides.clientWidth);
    function selectSlide(index) {
        slides.scrollTo({
            left: ((index + dots.length) % dots.length) * slides.clientWidth,
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
        });
    }
    document.querySelectorAll('.controls button').forEach((button, i) => {
        button.onclick = () => selectSlide(i === 0 ? current() - 1 : i > dots.length ? current() + 1 : i - 1);
    });
    slides.onscroll = () => dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === current())));
}

document.querySelectorAll('.offers img, article img').forEach(img => {
    function unavailable() {
        if (img.closest('.offers')) img.parentElement.hidden = true;
        else {
            img.onerror = null;
            img.src = '/mall/image/null-content.png';
        }
    }
    img.onerror = unavailable;
    if (img.complete && !img.naturalWidth) unavailable();
});

const member = document.body.dataset.member === 'true';
const statusBox = document.querySelector('[role=status]');
let timeout;
function notify(text) {
    statusBox.textContent = text;
    statusBox.hidden = false;
    clearTimeout(timeout);
    timeout = setTimeout(() => statusBox.hidden = true, 2400);
}

async function request(url, data) {
    const response = await fetch(url, data ? {
        method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data)
    } : {});
    if (response.redirected) {
        location.assign('/login');
        throw new Error('请重新登录');
    }
    const result = await response.json();
    if (result.resultCode === 401) location.assign('/login');
    if (result.resultCode !== 200) throw new Error(result.message);
    return result.data;
}

function favoriteState(button, saved) {
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', saved ? '取消收藏' : '收藏商品');
}

const products = [...document.querySelectorAll('article[data-id]')];
async function loadFavorites() {
    if (!member) return;
    try {
        const favorites = await request('/favorite/list');
        const ids = new Set((favorites || []).map(item => String(item.goodsId)));
        products.forEach(product => favoriteState(product.querySelector('.favorite'), ids.has(product.dataset.id)));
    } catch {
        notify('收藏状态加载失败，请刷新重试');
    }
}
const ready = loadFavorites();
const pending = new Set();
document.addEventListener('click', async event => {
    const button = event.target.closest('.cart,.favorite');
    if (!button) return;
    if (!member) return location.assign('/login');
    if (button.dataset.added === 'true') return location.assign('/shop-cart');
    const goodsId = Number(button.closest('article').dataset.id);
    if (pending.has(goodsId)) return;
    pending.add(goodsId);
    const copies = products.filter(item => Number(item.dataset.id) === goodsId);
    try {
        if (button.matches('.favorite')) {
            await ready;
            const saved = button.getAttribute('aria-pressed') !== 'true';
            await request(saved ? '/favorite/add' : '/favorite/cancel', {goodsId});
            copies.forEach(item => favoriteState(item.querySelector('.favorite'), saved));
            notify(saved ? '已加入我的收藏' : '已取消收藏');
        } else {
            await request('/shop-cart', {goodsId, goodsCount:1});
            copies.forEach(item => {
                const cart = item.querySelector('.cart');
                cart.dataset.added = 'true';
                cart.textContent = '查看购物车';
            });
            const badge = header.querySelector('small');
            badge.textContent = Number(badge.textContent) + 1;
            notify('已加入购物车');
        }
    } catch (error) {
        notify(error.message || '操作失败，请稍后再试');
    } finally {
        pending.delete(goodsId);
    }
});
