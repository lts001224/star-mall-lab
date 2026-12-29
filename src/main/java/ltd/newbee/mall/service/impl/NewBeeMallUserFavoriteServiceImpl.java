/**
 * 严肃声明：
 * 开源版本请务必保留此注释头信息，若删除我方将保留所有法律责任追究！
 * 本系统已申请软件著作权，受国家版权局知识产权以及国家计算机软件著作权保护！
 * 可正常分享和学习源码，不得用于违法犯罪活动，违者必究！
 * Copyright (c) 2019-2020 十三 all rights reserved.
 * 版权所有，侵权必究！
 */
package ltd.newbee.mall.service.impl;

import ltd.newbee.mall.common.Constants;
import ltd.newbee.mall.common.ServiceResultEnum;
import ltd.newbee.mall.controller.vo.NewBeeMallUserFavoriteVO;
import ltd.newbee.mall.dao.NewBeeMallGoodsMapper;
import ltd.newbee.mall.dao.NewBeeMallUserFavoriteMapper;
import ltd.newbee.mall.entity.NewBeeMallGoods;
import ltd.newbee.mall.entity.NewBeeMallUserFavorite;
import ltd.newbee.mall.service.NewBeeMallUserFavoriteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.CollectionUtils;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

/**
 * 用户商品收藏业务实现类
 */
@Service
public class NewBeeMallUserFavoriteServiceImpl
        implements NewBeeMallUserFavoriteService {

    @Autowired
    private NewBeeMallUserFavoriteMapper newBeeMallUserFavoriteMapper;

    @Autowired
    private NewBeeMallGoodsMapper newBeeMallGoodsMapper;

    @Override
    public String addFavorite(Long userId, Long goodsId) {
        // 基础参数校验
        if (userId == null || goodsId == null || goodsId <= 0) {
            return ServiceResultEnum.PARAM_ERROR.getResult();
        }

        // 商品必须存在
        NewBeeMallGoods goods = newBeeMallGoodsMapper.selectByPrimaryKey(goodsId);
        if (goods == null) {
            return ServiceResultEnum.GOODS_NOT_EXIST.getResult();
        }

        // 第一版只允许收藏上架商品
        if (goods.getGoodsSellStatus() == null
                || goods.getGoodsSellStatus() != Constants.SELL_STATUS_UP) {
            return ServiceResultEnum.GOODS_PUT_DOWN.getResult();
        }

        // 同一个用户不能重复收藏同一个商品
        NewBeeMallUserFavorite existFavorite =
                newBeeMallUserFavoriteMapper.selectByUserIdAndGoodsId(userId, goodsId);
        if (existFavorite != null) {
            return ServiceResultEnum.FAVORITE_ALREADY_EXIST.getResult();
        }

        NewBeeMallUserFavorite favorite = new NewBeeMallUserFavorite();
        favorite.setUserId(userId);
        favorite.setGoodsId(goodsId);
        favorite.setCreateTime(new Date());

        int insertCount = newBeeMallUserFavoriteMapper.insertSelective(favorite);
        if (insertCount > 0) {
            return ServiceResultEnum.SUCCESS.getResult();
        }

        return ServiceResultEnum.DB_ERROR.getResult();
    }

    @Override
    public String cancelFavorite(Long userId, Long goodsId) {
        if (userId == null || goodsId == null || goodsId <= 0) {
            return ServiceResultEnum.PARAM_ERROR.getResult();
        }

        // SQL 中同时限定 user_id 和 goods_id，防止删除其他用户的收藏
        int deleteCount =
                newBeeMallUserFavoriteMapper.deleteByUserIdAndGoodsId(userId, goodsId);

        if (deleteCount > 0) {
            return ServiceResultEnum.SUCCESS.getResult();
        }

        return ServiceResultEnum.FAVORITE_NOT_EXIST.getResult();
    }

    @Override
    public List<NewBeeMallUserFavoriteVO> getFavoriteList(Long userId) {
        if (userId == null) {
            return new ArrayList<>();
        }

        List<NewBeeMallUserFavoriteVO> favoriteList =
                newBeeMallUserFavoriteMapper.selectFavoriteVOListByUserId(userId);

        // MyBatis 通常会返回空集合，这里再做一次防御性判断
        if (CollectionUtils.isEmpty(favoriteList)) {
            return new ArrayList<>();
        }

        return favoriteList;
    }

    @Override
    public Boolean isFavorited(Long userId, Long goodsId) {
        if (userId == null || goodsId == null || goodsId <= 0) {
            return false;
        }

        return newBeeMallUserFavoriteMapper.selectByUserIdAndGoodsId(userId, goodsId) != null;
    }
}
