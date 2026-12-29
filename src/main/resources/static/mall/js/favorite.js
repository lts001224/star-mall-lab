/**
 * 商品详情页收藏按钮交互。
 *
 * 依赖：
 * 1. jQuery；
 * 2. SweetAlert2；
 * 3. 后端接口：
 *    GET  /favorite/status/{goodsId}
 *    POST /favorite/add
 *    POST /favorite/cancel
 */

// 防止用户在一次请求未完成时连续点击，导致收藏状态反复切换。
var favoriteSubmitting = false;

/**
 * 设置收藏按钮的显示状态。
 *
 * @param {jQuery} $button 收藏按钮的 jQuery 对象
 * @param {boolean} favorited 当前商品是否已收藏
 * @param {boolean} needLogin 是否需要先登录
 */
function setFavoriteButtonState($button, favorited, needLogin) {
    $button.data('favorited', favorited === true);
    $button.data('need-login', needLogin === true);
    $button.toggleClass('is-favorited', favorited === true);

    if (needLogin) {
        $button.val('登录后收藏');
    } else if (favorited) {
        $button.val('已收藏');
    } else {
        $button.val('收藏');
    }
}

/**
 * 点击收藏按钮：
 * - 未登录时跳转登录页；
 * - 已收藏时调用取消接口；
 * - 未收藏时调用添加接口。
 */
function toggleFavorite(buttonElement) {
    var $button = $(buttonElement);

    // 后端 Session 失效或前端初始化时识别为未登录，直接去登录。
    if ($button.data('need-login') === true) {
        window.location.href = '/login';
        return;
    }

    if (favoriteSubmitting) {
        return;
    }

    var goodsId = $button.data('goods-id');
    var isFavorited = $button.data('favorited') === true;

    if (!goodsId || goodsId <= 0) {
        Swal.fire({
            text: '商品信息异常，无法收藏',
            icon: 'error',
            iconColor: '#f05b72'
        });
        return;
    }

    favoriteSubmitting = true;

    var requestUrl = isFavorited ? '/favorite/cancel' : '/favorite/add';
    var successText = isFavorited ? '已取消收藏' : '收藏成功';

    $.ajax({
        type: 'POST',
        url: requestUrl,
        contentType: 'application/json',
        data: JSON.stringify({
            goodsId: goodsId
        }),
        success: function (result) {
            if (result.resultCode === 200) {
                // 接口成功后，以当前状态取反，避免依赖前端额外查询。
                setFavoriteButtonState($button, !isFavorited, false);

                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 1500,
                    icon: 'success',
                    title: successText
                });
                return;
            }

            // 登录过期时，引导用户重新登录。
            if (result.resultCode === 401) {
                setFavoriteButtonState($button, false, true);
                Swal.fire({
                    text: '登录已过期，请重新登录',
                    icon: 'warning',
                    iconColor: '#f05b72'
                });
                return;
            }

            Swal.fire({
                text: result.message || '操作失败，请稍后重试',
                icon: 'error',
                iconColor: '#f05b72'
            });
        },
        error: function () {
            Swal.fire({
                text: '网络异常，收藏操作失败',
                icon: 'error',
                iconColor: '#f05b72'
            });
        },
        complete: function () {
            favoriteSubmitting = false;
        }
    });
}

$(function () {
    var $favoriteButton = $('#favoriteBtn');

    if ($favoriteButton.length === 0) {
        return;
    }

    var goodsId = $favoriteButton.data('goods-id');

    if (!goodsId || goodsId <= 0) {
        setFavoriteButtonState($favoriteButton, false, false);
        return;
    }

    // 进入商品详情页时查询收藏状态。
    $.ajax({
        type: 'GET',
        url: '/favorite/status/' + goodsId,
        success: function (result) {
            if (result.resultCode === 200) {
                setFavoriteButtonState($favoriteButton, result.data === true, false);
            } else if (result.resultCode === 401) {
                setFavoriteButtonState($favoriteButton, false, true);
            } else {
                // 查询状态失败时仍允许点击，由添加/取消接口给出最终结果。
                setFavoriteButtonState($favoriteButton, false, false);
            }
        },
        error: function () {
            setFavoriteButtonState($favoriteButton, false, false);
        }
    });
});
