/**
 * 我的收藏页面交互。
 * 点击“取消收藏”后调用后端接口，成功后移除当前商品行；
 * 最后一条被移除时展示空状态。
 */

$(function () {
    var canceling = false;

    $(document).on('click', '.js-cancel-favorite', function () {
        if (canceling) {
            return;
        }

        var $button = $(this);
        var goodsId = $button.data('goods-id');
        var $item = $button.closest('.favorite-item');

        if (!goodsId || goodsId <= 0) {
            Swal.fire({
                text: '商品信息异常，无法取消收藏',
                icon: 'error',
                iconColor: '#f05b72'
            });
            return;
        }

        Swal.fire({
            title: '确认取消收藏？',
            text: '取消后，该商品将从你的收藏列表中移除。',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: '确认取消',
            cancelButtonText: '再想想',
            confirmButtonColor: '#f05b72'
        }).then(function (result) {
            if (!result.isConfirmed) {
                return;
            }

            canceling = true;
            $button.prop('disabled', true).text('处理中...');

            $.ajax({
                type: 'POST',
                url: '/favorite/cancel',
                contentType: 'application/json',
                data: JSON.stringify({
                    goodsId: goodsId
                }),
                success: function (response) {
                    if (response.resultCode === 200) {
                        $item.addClass('fade-out');

                        setTimeout(function () {
                            $item.remove();

                            if ($('.favorite-item').length === 0) {
                                $('#favoriteListWrap').hide();
                                $('#favoriteEmpty').show();
                            }
                        }, 220);

                        Swal.fire({
                            toast: true,
                            position: 'top-end',
                            showConfirmButton: false,
                            timer: 1400,
                            icon: 'success',
                            title: '已取消收藏'
                        });
                        return;
                    }

                    if (response.resultCode === 401) {
                        Swal.fire({
                            text: '登录已过期，请重新登录',
                            icon: 'warning',
                            iconColor: '#f05b72'
                        }).then(function () {
                            window.location.href = '/login';
                        });
                        return;
                    }

                    $button.prop('disabled', false).text('取消收藏');
                    Swal.fire({
                        text: response.message || '取消收藏失败，请稍后重试',
                        icon: 'error',
                        iconColor: '#f05b72'
                    });
                },
                error: function () {
                    $button.prop('disabled', false).text('取消收藏');
                    Swal.fire({
                        text: '网络异常，取消收藏失败',
                        icon: 'error',
                        iconColor: '#f05b72'
                    });
                },
                complete: function () {
                    canceling = false;
                }
            });
        });
    });
});
