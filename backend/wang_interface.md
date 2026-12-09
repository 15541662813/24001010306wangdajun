<!--
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
-->

# 接口记录（追加写入）

## 2026-11-30
接口路径：/api/health
HTTP 方法：GET
请求参数：无
响应格式：{ "code": 0, "msg": "服务正常", "data": { "status": "ok" } }
修改时间：2026-11-30

## 2026-11-30
接口路径：/api/test-db
HTTP 方法：POST
请求参数：{ "wang_username": "test_user", "wang_password": "test_password" }
响应格式：成功 { "code": 0, "msg": "数据库连接成功", "data": { "wang_username": "test_user" } }；失败 { "code": 1, "msg": "数据库连接失败：错误信息", "data": {} }
修改时间：2026-11-30

---

# 2026-12-07 基础数据接口（前台第一批，共 11 个）

时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

## 公共约定

- 统一前缀 `/api`，统一响应结构 `{ "code": 0, "msg": "ok", "data": {} }`。
- `code = 0` 成功；`code = 1` 参数错误或业务失败；`code = 401` 未登录或 token 失效。
- 分页参数：`page` 默认 1，`size` 默认 10（最大 50）；所有列表接口同时返回 `total`。
- 需登录接口在请求头携带 `Authorization: Bearer <token>`，token 由 `/api/user/login` 返回，有效期 7 天。
- 数据库时间字段统一以字符串 `YYYY-MM-DD HH:mm:ss` 返回。

## 1. 首页轮播列表

接口路径：/api/banner/list
HTTP 方法：GET
请求参数：无
响应格式：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 8,
    "list": [
      { "id": 1, "image": "images/wang_banner_music_stage.jpg", "title": "华语流行精选上新", "link": "playlist-detail.html?id=1", "sort": 1 }
    ]
  }
}
```

修改时间：2026-12-07

## 2. 歌单分类列表

接口路径：/api/category/list
HTTP 方法：GET
请求参数：无
响应格式：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 8,
    "list": [
      { "id": 1, "name": "华语流行", "sort": 1, "playlist_count": 2 },
      { "id": 2, "name": "深夜治愈", "sort": 2, "playlist_count": 1 }
    ]
  }
}
```

修改时间：2026-12-07

## 3. 歌单分页列表

接口路径：/api/playlist/list
HTTP 方法：GET
请求参数：`page`（页码，默认 1）、`size`（每页条数，默认 10）、`categoryId`（分类 ID，可选）
请求示例：`/api/playlist/list?page=1&size=2&categoryId=1`
响应格式：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "page": 1,
    "size": 2,
    "total": 9,
    "list": [
      {
        "id": 1,
        "title": "华语流行精选",
        "cover": "images/wang_cover_chinese_pop.jpg",
        "description": "精选华语流行金曲，把耳机里的温柔都给你。",
        "tags": "流行,华语,精选",
        "category_id": 1,
        "play_count": 1286000,
        "favorite_count": 86000,
        "created_at": "2026-11-02 10:00:00",
        "category_name": "华语流行",
        "creator_name": "林清和",
        "song_count": 3
      }
    ]
  }
}
```

修改时间：2026-12-07

## 4. 歌单详情（含歌曲列表与评论数）

接口路径：/api/playlist/detail
HTTP 方法：GET
请求参数：`id`（歌单 ID，必填）
请求示例：`/api/playlist/detail?id=3`
响应格式（成功）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "playlist": {
      "id": 3,
      "title": "古典音乐入门",
      "cover": "images/wang_cover_classical.jpg",
      "description": "从巴赫到贝多芬，零基础也能听懂的古典入门。",
      "tags": "古典,入门,器乐",
      "category_id": 3,
      "play_count": 751000,
      "favorite_count": 31000,
      "created_at": "2026-11-04 09:20:00",
      "category_name": "古典音乐",
      "creator_name": "海风乐队",
      "song_count": 2
    },
    "songs": [
      { "id": 9, "title": "蓝色多瑙河", "singer": "约翰·施特劳斯", "album": "《蓝色多瑙河》", "duration": 305, "cover": "images/wang_cover_classical.jpg", "play_count": 312000, "created_at": "2026-11-04 09:25:00" }
    ],
    "comment_count": 1
  }
}
```

响应格式（失败）：`{ "code": 1, "msg": "歌单不存在", "data": {} }`
修改时间：2026-12-07

## 5. 歌单搜索

接口路径：/api/playlist/search
HTTP 方法：GET
请求参数：`kw`（关键词，必填，匹配标题/标签/简介）、`page`、`size`
请求示例：`/api/playlist/search?kw=民谣&page=1&size=10`
响应格式：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "keyword": "民谣",
    "page": 1,
    "size": 10,
    "total": 1,
    "list": [
      { "id": 5, "title": "民谣时光机", "cover": "images/wang_cover_folk.jpg", "tags": "民谣,吉他,故事", "play_count": 524000, "category_name": "民谣", "creator_name": "陈屿", "song_count": 2 }
    ]
  }
}
```

响应格式（失败）：`{ "code": 1, "msg": "搜索关键词不能为空", "data": {} }`
修改时间：2026-12-07

## 6. 歌单内歌曲列表

接口路径：/api/song/list
HTTP 方法：GET
请求参数：`playlistId`（歌单 ID，必填）
请求示例：`/api/song/list?playlistId=1`
响应格式：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "playlist_id": 1,
    "total": 3,
    "list": [
      { "id": 1, "title": "晚风书信", "singer": "林清和", "album": "《晚风书信》", "duration": 252, "cover": "images/wang_cover_chinese_pop.jpg", "play_count": 862000, "created_at": "2026-11-02 10:05:00" }
    ]
  }
}
```

修改时间：2026-12-07

## 7. 歌曲详情

接口路径：/api/song/detail
HTTP 方法：GET
请求参数：`id`（歌曲 ID，必填）
请求示例：`/api/song/detail?id=12`
响应格式：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "song": {
      "id": 12,
      "title": "霓虹电流",
      "singer": "电波少年",
      "album": "《霓虹》",
      "duration": 274,
      "cover": "images/wang_cover_electronic_live.jpg",
      "play_count": 254000,
      "created_at": "2026-11-05 21:08:00",
      "playlist_id": 4,
      "playlist_title": "电子音乐现场",
      "playlist_cover": "images/wang_cover_electronic_live.jpg"
    }
  }
}
```

响应格式（失败）：`{ "code": 1, "msg": "歌曲不存在", "data": {} }`
修改时间：2026-12-07

## 8. 歌单评论分页列表

接口路径：/api/comment/list
HTTP 方法：GET
请求参数：`playlistId`（歌单 ID，必填）、`page`、`size`
请求示例：`/api/comment/list?playlistId=1&page=1&size=10`
响应格式：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "playlist_id": 1,
    "page": 1,
    "size": 10,
    "total": 2,
    "list": [
      { "id": 2, "content": "《晚风书信》单曲循环一整天，声音太治愈。", "like_count": 96, "created_at": "2026-11-12 12:35:00", "nickname": "周未", "avatar": "" }
    ]
  }
}
```

修改时间：2026-12-07

## 9. 用户登录

接口路径：/api/user/login
HTTP 方法：POST
请求参数（application/json）：`username`、`password`
请求示例：

```json
{ "username": "wangdajun", "password": "123456" }
```

响应格式（成功）：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJpZCI6MSwidXNlcm5hbWUiOiJ3YW5nZGFqdW4iLCJyb2xlIjoiYWRtaW4iLCJleHAiOjE3OTcyMjc2NDcxNjF9.slh-rTiDD2bU0soInCe2VEl-6yIJFqgVhrZuwiDSt2o",
    "user": { "id": 1, "username": "wangdajun", "nickname": "王大军", "avatar": "", "phone": "13800000001", "role": "admin", "created_at": "2026-11-01 09:00:00" }
  }
}
```

响应格式（失败）：`{ "code": 1, "msg": "用户名或密码错误", "data": {} }`、`{ "code": 1, "msg": "账号已被禁用，请联系管理员", "data": {} }`
修改时间：2026-12-07

## 10. 用户注册

接口路径：/api/user/register
HTTP 方法：POST
请求参数（application/json）：`username`（字母开头，3-20 位字母/数字/下划线）、`password`（6-20 位）、`nickname`（可选，默认取用户名）、`phone`（可选，11 位手机号）
请求示例：

```json
{ "username": "wangtest001", "password": "123456", "nickname": "测试同学", "phone": "13912345678" }
```

响应格式（成功）：`{ "code": 0, "msg": "注册成功", "data": { "id": 10, "username": "wangtest001" } }`
响应格式（失败）：`{ "code": 1, "msg": "用户名已被注册", "data": {} }`、`{ "code": 1, "msg": "用户名需以字母开头，3-20 位字母、数字或下划线", "data": {} }`、`{ "code": 1, "msg": "密码长度需为 6-20 位", "data": {} }`
说明：密码使用 bcrypt（salt rounds = 10）加密后入库，不保存明文。
修改时间：2026-12-07

## 11. 当前登录用户信息（需登录）

接口路径：/api/user/info
HTTP 方法：GET
请求参数：无（请求头 `Authorization: Bearer <token>`）
响应格式（成功）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "user": { "id": 1, "username": "wangdajun", "nickname": "王大军", "avatar": "", "phone": "13800000001", "role": "admin", "created_at": "2026-11-01 09:00:00" }
  }
}
```

响应格式（未登录）：`{ "code": 401, "msg": "未登录或登录已过期", "data": {} }`
修改时间：2026-12-07

---

# 2026-12-07 前台页面配套接口（新增 4 个）

时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

说明：移动端前台页面（发现、排行榜、详情、我的）联调所需接口，沿用统一响应结构与分页约定。

## 12. 最新音乐列表

接口路径：/api/song/latest
HTTP 方法：GET
请求参数：`limit`（返回条数，可选，默认 8，最大 50）
请求示例：`/api/song/latest?limit=8`
响应格式：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 3,
    "list": [
      { "id": 16, "title": "夜跑节拍", "singer": "节拍工厂", "album": "《夜跑》", "duration": 210, "cover": "images/wang_cover_chinese_pop.jpg", "play_count": 165000, "created_at": "2026-11-10 18:45:00", "playlist_id": 9, "playlist_title": "城市夜跑歌单" }
    ]
  }
}
```

说明：按 `created_at` 倒序返回，供首页「最新音乐」与排行榜「新歌榜」使用。
修改时间：2026-12-07

## 13. 我的收藏列表（需登录）

接口路径：/api/favorite/list
HTTP 方法：GET
请求参数：无（请求头 `Authorization: Bearer <token>`）
响应格式：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 3,
    "list": [
      {
        "id": 3,
        "title": "古典音乐入门",
        "cover": "images/wang_cover_classical.jpg",
        "description": "从巴赫到贝多芬，零基础也能听懂的古典入门。",
        "tags": "古典,入门,器乐",
        "category_id": 3,
        "play_count": 751000,
        "favorite_count": 31000,
        "category_name": "古典音乐",
        "creator_name": "海风乐队",
        "song_count": 2,
        "favorite_at": "2026-11-12 09:05:00"
      }
    ]
  }
}
```

响应格式（未登录）：`{ "code": 401, "msg": "未登录或登录已过期", "data": {} }`
修改时间：2026-12-07

## 14. 收藏 / 取消收藏（需登录）

接口路径：/api/favorite/toggle
HTTP 方法：POST
请求参数（application/json）：`playlistId`（歌单 ID，必填）
请求示例：

```json
{ "playlistId": 9 }
```

响应格式（成功）：

```json
{
  "code": 0,
  "msg": "收藏成功",
  "data": { "is_favorite": true, "favorite_count": 9001 }
}
```

响应格式（失败）：`{ "code": 1, "msg": "歌单不存在", "data": {} }`、`{ "code": 401, "msg": "未登录或登录已过期", "data": {} }`
说明：已收藏时再次调用为取消收藏，`msg` 返回「已取消收藏」，同时同步维护 `wang_playlist.favorite_count`。
修改时间：2026-12-07

## 15. 发表评论（需登录）

接口路径：/api/comment/add
HTTP 方法：POST
请求参数（application/json）：`playlistId`（歌单 ID，必填）、`content`（评论内容，必填，最长 200 字）
请求示例：

```json
{ "playlistId": 1, "content": "这张歌单太适合通勤听了！" }
```

响应格式（成功）：`{ "code": 0, "msg": "评论成功", "data": { "id": 11, "content": "这张歌单太适合通勤听了！" } }`
响应格式（失败）：`{ "code": 1, "msg": "评论内容不能为空", "data": {} }`、`{ "code": 1, "msg": "歌单不存在", "data": {} }`、`{ "code": 401, "msg": "未登录或登录已过期", "data": {} }`
修改时间：2026-12-07

---

# 2026-12-07 管理端接口（共 18 个）

时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

## 公共约定

- 统一前缀 `/api/admin`，响应结构仍为 `{ "code": 0, "msg": "ok", "data": {} }`。
- `code = 0` 成功；`code = 1` 参数或业务失败；`code = 401` 未登录或 token 失效；`code = 403` 登录账号不是管理员。
- 除 `/api/admin/login` 外，其余接口均需请求头 `Authorization: Bearer <token>`，且 token 中角色必须为 `admin`。
- 分页参数：`page` 默认 1，`size` 默认 10（最大 50），列表响应统一返回 `total`。

## 1. 管理员登录

接口路径：/api/admin/login
HTTP 方法：POST
请求参数（application/json）：`username`、`password`
请求示例：`{ "username": "wangdajun", "password": "123456" }`
响应格式（成功）：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJpZCI6MSwidXNlcm5hbWUiOiJ3YW5nZGFqdW4iLCJyb2xlIjoiYWRtaW4ifQ.xxx",
    "user": { "id": 1, "username": "wangdajun", "nickname": "王大军", "avatar": "", "phone": "13800000001", "role": "admin", "created_at": "2026-11-01 09:00:00" }
  }
}
```

响应格式（失败）：`{ "code": 1, "msg": "用户名或密码错误", "data": {} }`、`{ "code": 1, "msg": "该账号不是管理员，无法登录管理后台", "data": {} }`、`{ "code": 1, "msg": "账号已被禁用，请联系管理员", "data": {} }`
修改时间：2026-12-07

## 2. 仪表盘统计

接口路径：/api/admin/stat/overview
HTTP 方法：GET
请求参数：无（需管理员 token）
响应格式：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": { "user_total": 9, "playlist_total": 9, "song_total": 16, "comment_total": 10, "category_total": 8, "favorite_total": 9 },
    "category_stats": [ { "name": "华语流行", "count": 2 }, { "name": "深夜治愈", "count": 1 } ],
    "song_trend": {
      "start": "2026-11-04",
      "end": "2026-11-10",
      "list": [ { "date": "2026-11-04", "count": 2 }, { "date": "2026-11-05", "count": 2 } ]
    },
    "top_songs": [ { "id": 1, "title": "晚风书信", "singer": "林清和", "cover": "images/wang_cover_chinese_pop.jpg", "play_count": 862000, "playlist_title": "华语流行精选" } ],
    "recent_comments": [ { "id": 10, "content": "夜跑歌单节奏刚好，五公里不知不觉就跑完了。", "like_count": 43, "created_at": "2026-11-20 19:05:00", "nickname": "周未", "playlist_title": "城市夜跑歌单" } ]
  }
}
```

说明：`song_trend` 以库内最新歌曲日期为截止日，向前统计 7 天，缺失日期补 0，保证演示可见。
修改时间：2026-12-07

## 3. 歌单管理

接口路径：/api/admin/playlist/list
HTTP 方法：GET
请求参数：`page`、`size`、`kw`（匹配歌单名 / 标签 / 简介）
请求示例：`/api/admin/playlist/list?page=1&size=8&kw=民谣`
响应格式：`{ "code": 0, "msg": "ok", "data": { "page": 1, "size": 8, "total": 9, "list": [ { "id": 9, "title": "城市夜跑歌单", "cover": "images/wang_cover_chinese_pop.jpg", "description": "…", "tags": "运动,流行,节奏", "category_id": 1, "play_count": 298000, "favorite_count": 9000, "category_name": "华语流行", "creator_name": "王大军", "song_count": 1, "created_at": "2026-11-10 18:40:00" } ] } }`

接口路径：/api/admin/playlist
HTTP 方法：POST
请求参数（application/json）：`title`（必填）、`cover`、`description`、`tags`、`categoryId`、`playCount`、`favoriteCount`
请求示例：`{ "title": "新歌单", "cover": "images/wang_cover_folk.jpg", "description": "简介", "tags": "民谣,治愈", "categoryId": 5, "playCount": 1000, "favoriteCount": 100 }`
响应格式：`{ "code": 0, "msg": "新增歌单成功", "data": { "id": 10 } }`
修改时间：2026-12-07

接口路径：/api/admin/playlist/:id
HTTP 方法：PUT
请求参数：同新增歌单（全量字段）
响应格式：`{ "code": 0, "msg": "更新歌单成功", "data": { "id": 10 } }`
修改时间：2026-12-07

接口路径：/api/admin/playlist/:id
HTTP 方法：DELETE
请求参数：路径参数 `id`
响应格式：`{ "code": 0, "msg": "删除歌单成功", "data": { "id": 10 } }`；歌单下的歌曲、评论、收藏随外键级联删除。
修改时间：2026-12-07

## 4. 歌曲管理

接口路径：/api/admin/song/list
HTTP 方法：GET
请求参数：`page`、`size`、`kw`（匹配歌名 / 歌手 / 专辑）、`playlistId`（可选，按歌单筛选）
请求示例：`/api/admin/song/list?page=1&size=8&kw=晚风`
响应格式：`{ "code": 0, "msg": "ok", "data": { "page": 1, "size": 8, "total": 16, "list": [ { "id": 1, "title": "晚风书信", "singer": "林清和", "album": "《晚风书信》", "duration": 252, "cover": "images/wang_cover_chinese_pop.jpg", "playlist_id": 1, "playlist_title": "华语流行精选", "play_count": 862000, "created_at": "2026-11-02 10:05:00" } ] } }`

接口路径：/api/admin/song
HTTP 方法：POST
请求参数（application/json）：`title`（必填）、`singer`、`album`、`duration`（秒）、`cover`、`playlistId`（必填）、`playCount`
请求示例：`{ "title": "新歌", "singer": "测试歌手", "album": "《测试》", "duration": 200, "cover": "images/wang_cover_folk.jpg", "playlistId": 1, "playCount": 0 }`
响应格式：`{ "code": 0, "msg": "新增歌曲成功", "data": { "id": 17 } }`
修改时间：2026-12-07

接口路径：/api/admin/song/:id
HTTP 方法：PUT
请求参数：同新增歌曲（全量字段）
响应格式：`{ "code": 0, "msg": "更新歌曲成功", "data": { "id": 17 } }`
修改时间：2026-12-07

接口路径：/api/admin/song/:id
HTTP 方法：DELETE
请求参数：路径参数 `id`
响应格式：`{ "code": 0, "msg": "删除歌曲成功", "data": { "id": 17 } }`
修改时间：2026-12-07

## 5. 用户管理

接口路径：/api/admin/user/list
HTTP 方法：GET
请求参数：`page`、`size`、`kw`（匹配用户名 / 昵称 / 手机号）
响应格式：`{ "code": 0, "msg": "ok", "data": { "page": 1, "size": 8, "total": 9, "list": [ { "id": 1, "username": "wangdajun", "nickname": "王大军", "avatar": "", "phone": "13800000001", "role": "admin", "status": 1, "created_at": "2026-11-01 09:00:00" } ] } }`
修改时间：2026-12-07

接口路径：/api/admin/user
HTTP 方法：POST
请求参数（application/json）：`username`（必填，字母开头 3-20 位）、`password`（可选，留空默认 123456）、`nickname`、`phone`、`role`（user/admin）、`status`（1 正常 / 0 禁用）
请求示例：`{ "username": "wangtest002", "password": "123456", "nickname": "测试用户", "phone": "13900001111", "role": "user", "status": 1 }`
响应格式：`{ "code": 0, "msg": "新增用户成功", "data": { "id": 11 } }`
修改时间：2026-12-07

接口路径：/api/admin/user/:id
HTTP 方法：PUT
请求参数（application/json）：`nickname`、`phone`、`role`、`status`、`password`（可选，留空不修改）
响应格式：`{ "code": 0, "msg": "更新用户成功", "data": { "id": 11 } }`；不能禁用或降级当前登录账号。
修改时间：2026-12-07

接口路径：/api/admin/user/:id/status
HTTP 方法：PUT
请求参数（application/json）：`status`（1 启用 / 0 禁用）
响应格式：`{ "code": 0, "msg": "账号已禁用", "data": { "id": 11, "status": 0 } }`
修改时间：2026-12-07

接口路径：/api/admin/user/:id
HTTP 方法：DELETE
请求参数：路径参数 `id`
响应格式：`{ "code": 0, "msg": "删除用户成功", "data": { "id": 11 } }`；不能删除当前登录账号。
修改时间：2026-12-07

## 6. 评论管理

接口路径：/api/admin/comment/list
HTTP 方法：GET
请求参数：`page`、`size`、`kw`（匹配评论内容 / 用户昵称 / 歌单名）、`status`（可选，1 正常 / 0 隐藏）
响应格式：`{ "code": 0, "msg": "ok", "data": { "page": 1, "size": 10, "total": 10, "list": [ { "id": 10, "playlist_id": 9, "user_id": 4, "content": "夜跑歌单节奏刚好…", "like_count": 43, "status": 1, "created_at": "2026-11-20 19:05:00", "nickname": "周未", "playlist_title": "城市夜跑歌单" } ] } }`
修改时间：2026-12-07

接口路径：/api/admin/comment/:id/status
HTTP 方法：PUT
请求参数（application/json）：`status`（1 显示 / 0 隐藏）
响应格式：`{ "code": 0, "msg": "评论已隐藏", "data": { "id": 1, "status": 0 } }`
修改时间：2026-12-07

接口路径：/api/admin/comment/:id
HTTP 方法：DELETE
请求参数：路径参数 `id`
响应格式：`{ "code": 0, "msg": "删除评论成功", "data": { "id": 1 } }`
修改时间：2026-12-07

---

# 2026-12-07 AI 歌单推荐接口（共 1 个）

时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

## 公共约定

- 统一前缀 `/api/ai`，响应结构仍为 `{ "code": 0, "msg": "ok", "data": {} }`。
- 大模型配置仅存放于 `backend/.env`（`AI_API_KEY`、`AI_BASE_URL`、`AI_MODEL`、`AI_TIMEOUT`），**密钥不进入前端**。
- 未配置 `AI_API_KEY`、调用超时或模型返回不合法时，自动降级为本地规则推荐（标签关键词 + 播放热度），接口始终返回 `code = 0`，`data.source` 用于区分来源。
- 大模型需兼容 OpenAI Chat Completions 协议（`POST {AI_BASE_URL}/chat/completions`），使用 Node 内置 `http/https` 调用，无第三方 SDK。
- 当前本地配置：`AI_BASE_URL=https://api.siliconflow.cn/v1`、`AI_MODEL=deepseek-ai/DeepSeek-V4.1-Flash`（硅基流动），密钥仅存放在本地 `backend/.env`，不随代码提交。

## 1. AI 歌单推荐

接口路径：/api/ai/recommend
HTTP 方法：POST
请求参数（application/json）：`mood`（心情或需求描述，可选，最长 50 字）、`limit`（返回数量，可选，1-6，默认 4）
请求示例：

```json
{ "mood": "想听点轻快的民谣", "limit": 4 }
```

响应格式（成功，大模型生成）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "mood": "想听点轻快的民谣",
    "source": "ai",
    "text": "这几张民谣歌单旋律干净，适合此刻放松心情。",
    "total": 2,
    "list": [
      {
        "id": 5,
        "title": "民谣治愈时刻",
        "cover": "images/wang_cover_folk.jpg",
        "description": "木吉他与人声，适合夜晚安静聆听。",
        "tags": "民谣,治愈,安静",
        "play_count": 560000,
        "favorite_count": 12000,
        "category_name": "民谣",
        "song_count": 3
      }
    ]
  }
}
```

响应格式（成功，本地降级）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "mood": "睡前放松",
    "source": "rule",
    "text": "根据你此刻「睡前放松」的状态，为你挑了 2 张歌单，先从第一张听起吧。",
    "total": 2,
    "list": [
      {
        "id": 1,
        "title": "华语流行精选",
        "cover": "images/wang_cover_chinese_pop.jpg",
        "description": "收录华语流行代表作。",
        "tags": "流行,华语,经典",
        "play_count": 1280000,
        "favorite_count": 32000,
        "category_name": "华语流行",
        "song_count": 3
      }
    ]
  }
}
```

响应格式（失败）：`{ "code": 1, "msg": "AI 推荐失败，请稍后再试", "data": {} }`

说明：`source = "ai"` 表示大模型生成，`"rule"` 表示本地规则降级；`mood` 会被截断到 50 字，`limit` 会被限制在 1-6；推荐结果仅从库内候选歌单中选取，不会返回不存在的歌单 id。
修改时间：2026-12-07
