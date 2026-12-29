/**
 * 严肃声明：
 * 开源版本请务必保留此注释头信息，若删除我方将保留所有法律责任追究！
 * 本系统已申请软件著作权，受国家版权局知识产权以及国家计算机软件著作权保护！
 * 可正常分享和学习源码，不得用于违法犯罪活动，违者必究！
 * Copyright (c) 2019-2020 十三 all rights reserved.
 * 版权所有，侵权必究！
 */
package ltd.newbee.mall.service;

import ltd.newbee.mall.controller.vo.NewBeeMallUserFavoriteVO;

import java.util.List;

/**
 * 用户商品收藏业务接口
 */
public interface NewBeeMallUserFavoriteService {

    /**
     * 添加收藏
     *
     * @param userId  用户ID
     * @param goodsId 商品ID
     * @return 操作结果信息
     */
    String addFavorite(Long userId, Long goodsId);

    /**
     * 取消收藏
     *
     * @param userId  用户ID
     * @param goodsId 商品ID
     * @return 操作结果信息
     */
    String cancelFavorite(Long userId, Long goodsId);

    /**
     * 查询当前用户的收藏列表
     *
     * @param userId 用户ID
     * @return 收藏商品列表
     */
    List<NewBeeMallUserFavoriteVO> getFavoriteList(Long userId);

    /**
     * 判断当前用户是否收藏了指定商品
     *
     * @param userId  用户ID
     * @param goodsId 商品ID
     * @return true：已收藏；false：未收藏
     */
    Boolean isFavorited(Long userId, Long goodsId);
}
