/**
 * 严肃声明：
 * 开源版本请务必保留此注释头信息，若删除我方将保留所有法律责任追究！
 * 本系统已申请软件著作权，受国家版权局知识产权以及国家计算机软件著作权保护！
 * 可正常分享和学习源码，不得用于违法犯罪活动，违者必究！
 * Copyright (c) 2019-2020 十三 all rights reserved.
 * 版权所有，侵权必究！
 */
package ltd.newbee.mall.dao;

import ltd.newbee.mall.controller.vo.NewBeeMallUserFavoriteVO;
import ltd.newbee.mall.entity.NewBeeMallUserFavorite;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 用户商品收藏 Mapper
 */
public interface NewBeeMallUserFavoriteMapper {

    /**
     * 新增收藏记录
     *
     * @param favorite 收藏信息
     * @return 受影响行数
     */
    int insertSelective(NewBeeMallUserFavorite favorite);

    /**
     * 根据用户ID和商品ID查询收藏记录
     * 用于判断是否重复收藏
     *
     * @param userId  用户ID
     * @param goodsId 商品ID
     * @return 收藏记录
     */
    NewBeeMallUserFavorite selectByUserIdAndGoodsId(@Param("userId") Long userId,
                                                   @Param("goodsId") Long goodsId);

    /**
     * 查询某个用户的收藏列表，并关联查询商品展示信息
     *
     * @param userId 用户ID
     * @return 收藏列表VO
     */
    List<NewBeeMallUserFavoriteVO> selectFavoriteVOListByUserId(@Param("userId") Long userId);

    /**
     * 根据用户ID和商品ID物理删除收藏记录
     *
     * @param userId  用户ID
     * @param goodsId 商品ID
     * @return 受影响行数
     */
    int deleteByUserIdAndGoodsId(@Param("userId") Long userId,
                                 @Param("goodsId") Long goodsId);
}
