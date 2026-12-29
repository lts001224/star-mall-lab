const main = document.querySelector('main');
const goodsId = Number(main.dataset.id);
const cover = document.querySelector('#cover');
const viewer = document.querySelector('dialog');
const thumbs = [...document.querySelectorAll('.thumbs button')];
function showImage(index) {
    cover.src = thumbs[index].querySelector('img').src;
    thumbs.forEach((item, i) => item.setAttribute('aria-current', i === index));
    document.querySelector('.counter').textContent = (index + 1) + ' / ' + thumbs.length;
}
thumbs.forEach((button, i) => button.onclick = () => showImage(i));
document.querySelector('.main-photo').onclick = () => {
    viewer.querySelector('img').src = cover.src;
    viewer.showModal();
};
viewer.onclick = event => {
    if (event.target === viewer) viewer.close();
};
document.querySelectorAll('.gallery img,.models img,.summary img').forEach(img => {
    function fallback() {
        img.onerror = null;
        img.src = '/mall/image/null-content.png';
    }
    img.onerror = fallback;
    if (img.complete && !img.naturalWidth) fallback();
});
const rich = document.querySelector('.rich');
function checkContent() {
    const empty = !rich || (!rich.textContent.trim() && !rich.querySelector('img:not([hidden]),video,iframe'));
    if (rich) rich.hidden = empty;
    document.querySelector('.summary').hidden = !empty;
}
document.querySelectorAll('.rich img').forEach(img => {
    img.onerror = () => { img.hidden = true; checkContent(); };
    if (img.complete && !img.naturalWidth) img.onerror();
});
checkContent();
const tabs = document.querySelectorAll('.tabs a');
function markTab() {
    tabs.forEach(link => link.setAttribute('aria-current', String(link.hash === (location.hash === '#specs' ? '#specs' : '#overview'))));
}
markTab();
window.addEventListener('hashchange', markTab);

const statusBox = document.querySelector('[role=status]');
let timer;
function notify(message) {
    statusBox.textContent = message;
    statusBox.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => statusBox.hidden = true, 2200);
}
async function request(url, data) {
    const response = await fetch(url, data ? {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)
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
const favorite = document.querySelector('#favoriteBtn');
function setFavorite(saved) {
    favorite.setAttribute('aria-pressed', String(saved));
    favorite.querySelector('span').textContent = saved ? '已收藏' : '收藏';
}
async function toggleFavorite(initial) {
    favorite.disabled = true;
    try {
        if (initial) {
            setFavorite(await request('/favorite/status/' + goodsId));
        } else {
            const save = favorite.getAttribute('aria-pressed') !== 'true';
            await request(save ? '/favorite/add' : '/favorite/cancel', {goodsId});
            setFavorite(save);
            notify(save ? '已加入我的收藏' : '已取消收藏');
        }
    } catch (err) {
        notify(err.message);
    } finally {
        favorite.disabled = false;
    }
}
favorite.onclick = () => toggleFavorite(false);
toggleFavorite(true);

const quantity = document.querySelector('.stepper input');
const [minus, plus] = document.querySelectorAll('.stepper button');
const add = document.querySelector('#add');
const buy = document.querySelector('#buy');
let cartCount = Number(main.dataset.count);
function update(value) {
    const count = Math.max(Number(quantity.min), Math.min(Number(quantity.max), Math.trunc(Number(value) || 0)));
    quantity.value = count;
    minus.disabled = count <= Number(quantity.min);
    plus.disabled = count >= Number(quantity.max);
    document.querySelector('.total strong').textContent = '¥' + count * Number(main.dataset.price);
    add.textContent = !cartCount ? '加入购物车' : count === cartCount ? '查看购物车' : '更新购物车';
}
update(quantity.value);
minus.onclick = () => update(Number(quantity.value) - 1);
plus.onclick = () => update(Number(quantity.value) + 1);
quantity.oninput = () => { if (quantity.value) update(quantity.value); };
quantity.onchange = () => update(quantity.value);
async function save(goToCart) {
    update(quantity.value);
    const goodsCount = Number(quantity.value);
    if (goodsCount === cartCount) return location.assign('/shop-cart');
    add.disabled = buy.disabled = true;
    try {
        await request('/shop-cart', {goodsId, goodsCount});
        if (goToCart) return location.assign('/shop-cart');
        const badge = document.querySelector('nav small');
        if (!cartCount) badge.textContent = Number(badge.textContent) + 1;
        notify(cartCount ? '购物车数量已更新' : '已加入购物车');
        cartCount = goodsCount;
        update(quantity.value);
    } catch (err) {
        notify(err.message);
    } finally {
        add.disabled = buy.disabled = false;
    }
}
add.onclick = () => save(false);
buy.onclick = () => save(true);
