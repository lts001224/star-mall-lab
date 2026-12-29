/**
 * 严肃声明：
 * 开源版本请务必保留此注释头信息，若删除我方将保留所有法律责任追究！
 * 本系统已申请软件著作权，受国家版权局知识产权以及国家计算机软件著作权保护！
 * 可正常分享和学习源码，不得用于违法犯罪活动，违者必究！
 * Copyright (c) 2019-2020 十三 all rights reserved.
 * 版权所有，侵权必究！
 */
package ltd.newbee.mall.controller.mall;

import ltd.newbee.mall.common.Constants;
import ltd.newbee.mall.common.ServiceResultEnum;
import ltd.newbee.mall.controller.vo.NewBeeMallUserFavoriteVO;
import ltd.newbee.mall.controller.vo.NewBeeMallUserVO;
import ltd.newbee.mall.entity.NewBeeMallUserFavorite;
import ltd.newbee.mall.service.NewBeeMallUserFavoriteService;
import ltd.newbee.mall.util.Result;
import ltd.newbee.mall.util.ResultGenerator;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseBody;

import javax.annotation.Resource;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;
import java.util.List;

/**
 * 用户商品收藏 Controller
 */
@Controller
public class FavoriteController {

    @Resource
    private NewBeeMallUserFavoriteService newBeeMallUserFavoriteService;

    /**
     * 我的收藏页面
     */
    @GetMapping("/my-favorite")
    public String myFavoritePage(HttpServletRequest request,
                                  HttpSession httpSession) {
        NewBeeMallUserVO user =
                (NewBeeMallUserVO) httpSession.getAttribute(Constants.MALL_USER_SESSION_KEY);

        if (user == null) {
            return "redirect:/login";
        }

        List<NewBeeMallUserFavoriteVO> favoriteList =
                newBeeMallUserFavoriteService.getFavoriteList(user.getUserId());

        request.setAttribute("path", "favorite");
        request.setAttribute("favoriteList", favoriteList);
        return "mall/my-favorite";
    }

    /**
     * 添加收藏
     * 请求体示例：{"goodsId":10004}
     */
    @PostMapping("/favorite/add")
    @ResponseBody
    public Result addFavorite(@RequestBody NewBeeMallUserFavorite favorite,
                               HttpSession httpSession) {
        NewBeeMallUserVO user =
                (NewBeeMallUserVO) httpSession.getAttribute(Constants.MALL_USER_SESSION_KEY);

        if (user == null) {
            return ResultGenerator.genErrorResult(401, "登录已过期，请重新登录！");
        }

        if (favorite == null || favorite.getGoodsId() == null
                || favorite.getGoodsId() <= 0) {
            return ResultGenerator.genFailResult(ServiceResultEnum.PARAM_ERROR.getResult());
        }

        String result = newBeeMallUserFavoriteService.addFavorite(
                user.getUserId(), favorite.getGoodsId());

        if (ServiceResultEnum.SUCCESS.getResult().equals(result)) {
            return ResultGenerator.genSuccessResult();
        }

        return ResultGenerator.genFailResult(result);
    }

    /**
     * 取消收藏
     * 请求体示例：{"goodsId":10004}
     */
    @PostMapping("/favorite/cancel")
    @ResponseBody
    public Result cancelFavorite(@RequestBody NewBeeMallUserFavorite favorite,
                                 HttpSession httpSession) {
        NewBeeMallUserVO user =
                (NewBeeMallUserVO) httpSession.getAttribute(Constants.MALL_USER_SESSION_KEY);

        if (user == null) {
            return ResultGenerator.genErrorResult(401, "登录已过期，请重新登录！");
        }

        if (favorite == null || favorite.getGoodsId() == null
                || favorite.getGoodsId() <= 0) {
            return ResultGenerator.genFailResult(ServiceResultEnum.PARAM_ERROR.getResult());
        }

        String result = newBeeMallUserFavoriteService.cancelFavorite(
                user.getUserId(), favorite.getGoodsId());

        if (ServiceResultEnum.SUCCESS.getResult().equals(result)) {
            return ResultGenerator.genSuccessResult();
        }

        return ResultGenerator.genFailResult(result);
    }

    /**
     * 查询我的收藏列表
     */
    @GetMapping("/favorite/list")
    @ResponseBody
    public Result favoriteList(HttpSession httpSession) {
        NewBeeMallUserVO user =
                (NewBeeMallUserVO) httpSession.getAttribute(Constants.MALL_USER_SESSION_KEY);

        if (user == null) {
            return ResultGenerator.genErrorResult(401, "登录已过期，请重新登录！");
        }

        List<NewBeeMallUserFavoriteVO> favoriteList =
                newBeeMallUserFavoriteService.getFavoriteList(user.getUserId());

        return ResultGenerator.genSuccessResult(favoriteList);
    }

    /**
     * 查询某个商品是否已收藏
     */
    @GetMapping("/favorite/status/{goodsId}")
    @ResponseBody
    public Result favoriteStatus(@PathVariable("goodsId") Long goodsId,
                                 HttpSession httpSession) {
        NewBeeMallUserVO user =
                (NewBeeMallUserVO) httpSession.getAttribute(Constants.MALL_USER_SESSION_KEY);

        if (user == null) {
            return ResultGenerator.genErrorResult(401, "登录已过期，请重新登录！");
        }

        Boolean favorited = newBeeMallUserFavoriteService.isFavorited(
                user.getUserId(), goodsId);

        return ResultGenerator.genSuccessResult(favorited);
    }
}
