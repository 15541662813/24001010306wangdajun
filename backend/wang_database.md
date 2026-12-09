<!--
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
-->

# 数据库记录（追加写入）

（初始化阶段暂未建表，后续建表与测试数据 SQL 将按执行顺序追加于此。）


---

## 初始化：建库、建表与测试数据

时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：一次性创建 7 张表并插入测试数据，可在新机器上按顺序完整重建数据库（数据库名 wang_fullstack_db）。

执行结果（每表测试数据条数）：

| 表名 | 说明 | 记录数 |
|---|---|---|
| wang_user | 用户（含 1 个管理员 admin） | 9 |
| wang_category | 歌单分类 | 8 |
| wang_playlist | 歌单 | 9 |
| wang_song | 歌曲 | 16 |
| wang_comment | 歌单评论 | 10 |
| wang_favorite | 歌单收藏 | 9 |
| wang_banner | 首页轮播 | 8 |

```sql
-- 姓名：【王大军】 | 学号：【24001010306】 |
-- 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-- 说明：网易云音乐的模仿与制作 —— 数据库初始化脚本（建库、建表、测试数据）
-- 执行顺序：1 建库 → 2 清理旧表 → 3 建表 → 4 插入测试数据

-- ========== 1. 建库 ==========
CREATE DATABASE IF NOT EXISTS wang_fullstack_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE wang_fullstack_db;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ========== 2. 清理旧表（重建时可安全重复执行） ==========
DROP TABLE IF EXISTS wang_favorite, wang_comment, wang_song, wang_playlist, wang_banner, wang_category, wang_user;

-- ========== 3. 建表 ==========

-- 3.1 用户表
CREATE TABLE wang_user (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  username VARCHAR(50) NOT NULL COMMENT '登录名',
  password VARCHAR(100) NOT NULL COMMENT '密码（bcrypt 密文）',
  nickname VARCHAR(50) NOT NULL DEFAULT '' COMMENT '昵称',
  avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像图片',
  phone VARCHAR(20) NOT NULL DEFAULT '' COMMENT '手机号',
  role ENUM('user','admin') NOT NULL DEFAULT 'user' COMMENT '角色：user 普通用户 / admin 管理员',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 正常 / 0 禁用',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_wang_user_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 3.2 歌单分类表
CREATE TABLE wang_category (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  sort INT NOT NULL DEFAULT 0 COMMENT '排序值（越小越前）',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_wang_category_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌单分类表';

-- 3.3 歌单表
CREATE TABLE wang_playlist (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '歌单ID',
  title VARCHAR(100) NOT NULL COMMENT '歌单名称',
  cover VARCHAR(255) NOT NULL DEFAULT '' COMMENT '封面图片（frontend/images 下的相对路径）',
  description VARCHAR(500) NOT NULL DEFAULT '' COMMENT '歌单简介',
  tags VARCHAR(100) NOT NULL DEFAULT '' COMMENT '标签（英文逗号分隔）',
  category_id INT UNSIGNED DEFAULT NULL COMMENT '所属分类ID',
  play_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '播放量',
  favorite_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '收藏量',
  creator_id INT UNSIGNED DEFAULT NULL COMMENT '创建者用户ID',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_wang_playlist_category (category_id),
  KEY idx_wang_playlist_creator (creator_id),
  CONSTRAINT fk_wang_playlist_category FOREIGN KEY (category_id) REFERENCES wang_category (id) ON DELETE SET NULL,
  CONSTRAINT fk_wang_playlist_creator FOREIGN KEY (creator_id) REFERENCES wang_user (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌单表';

-- 3.4 歌曲表
CREATE TABLE wang_song (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '歌曲ID',
  title VARCHAR(100) NOT NULL COMMENT '歌曲名',
  singer VARCHAR(50) NOT NULL DEFAULT '' COMMENT '歌手',
  album VARCHAR(100) NOT NULL DEFAULT '' COMMENT '专辑',
  duration INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '时长（秒）',
  cover VARCHAR(255) NOT NULL DEFAULT '' COMMENT '歌曲封面',
  playlist_id INT UNSIGNED DEFAULT NULL COMMENT '所属歌单ID',
  play_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '播放量',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_wang_song_playlist (playlist_id),
  CONSTRAINT fk_wang_song_playlist FOREIGN KEY (playlist_id) REFERENCES wang_playlist (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌曲表';

-- 3.5 评论表
CREATE TABLE wang_comment (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '评论ID',
  playlist_id INT UNSIGNED NOT NULL COMMENT '所属歌单ID',
  user_id INT UNSIGNED NOT NULL COMMENT '评论用户ID',
  content VARCHAR(255) NOT NULL COMMENT '评论内容',
  like_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞数',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 正常 / 0 隐藏',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (id),
  KEY idx_wang_comment_playlist (playlist_id),
  KEY idx_wang_comment_user (user_id),
  CONSTRAINT fk_wang_comment_playlist FOREIGN KEY (playlist_id) REFERENCES wang_playlist (id) ON DELETE CASCADE,
  CONSTRAINT fk_wang_comment_user FOREIGN KEY (user_id) REFERENCES wang_user (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌单评论表';

-- 3.6 收藏表
CREATE TABLE wang_favorite (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '收藏ID',
  user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  playlist_id INT UNSIGNED NOT NULL COMMENT '歌单ID',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_wang_favorite_user_playlist (user_id, playlist_id),
  KEY idx_wang_favorite_playlist (playlist_id),
  CONSTRAINT fk_wang_favorite_user FOREIGN KEY (user_id) REFERENCES wang_user (id) ON DELETE CASCADE,
  CONSTRAINT fk_wang_favorite_playlist FOREIGN KEY (playlist_id) REFERENCES wang_playlist (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌单收藏表';

-- 3.7 首页轮播表
CREATE TABLE wang_banner (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '轮播ID',
  image VARCHAR(255) NOT NULL COMMENT '轮播图片',
  title VARCHAR(100) NOT NULL DEFAULT '' COMMENT '轮播标题',
  link VARCHAR(255) NOT NULL DEFAULT '' COMMENT '跳转地址',
  sort INT NOT NULL DEFAULT 0 COMMENT '排序值（越小越前）',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 上架 / 0 下架',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='首页轮播表';

SET FOREIGN_KEY_CHECKS = 1;

-- ========== 4. 测试数据 ==========

-- 4.1 用户（9 条，密码统一为 123456 的 bcrypt 密文；其中 admin 为管理员）
INSERT INTO wang_user (id, username, password, nickname, avatar, phone, role, status, created_at) VALUES
(1, 'wangdajun', '$2b$10$IZ7D0emHelm3K.lQcxnUXOS5rB8k31SHIwx0JW7zZgFjqor0b0HqO', '王大军', '', '13800000001', 'admin', 1, '2026-11-01 09:00:00'),
(2, 'linqinghe', '$2b$10$IZ7D0emHelm3K.lQcxnUXOS5rB8k31SHIwx0JW7zZgFjqor0b0HqO', '林清和', '', '13800000002', 'user', 1, '2026-11-02 10:15:00'),
(3, 'chenyu', '$2b$10$IZ7D0emHelm3K.lQcxnUXOS5rB8k31SHIwx0JW7zZgFjqor0b0HqO', '陈屿', '', '13800000003', 'user', 1, '2026-11-03 11:20:00'),
(4, 'zhouwei', '$2b$10$IZ7D0emHelm3K.lQcxnUXOS5rB8k31SHIwx0JW7zZgFjqor0b0HqO', '周未', '', '13800000004', 'user', 1, '2026-11-04 14:05:00'),
(5, 'xunan', '$2b$10$IZ7D0emHelm3K.lQcxnUXOS5rB8k31SHIwx0JW7zZgFjqor0b0HqO', '许南', '', '13800000005', 'user', 1, '2026-11-05 16:40:00'),
(6, 'haifeng', '$2b$10$IZ7D0emHelm3K.lQcxnUXOS5rB8k31SHIwx0JW7zZgFjqor0b0HqO', '海风乐队', '', '13800000006', 'user', 1, '2026-11-06 09:30:00'),
(7, 'yezhiqiu', '$2b$10$IZ7D0emHelm3K.lQcxnUXOS5rB8k31SHIwx0JW7zZgFjqor0b0HqO', '叶知秋', '', '13800000007', 'user', 1, '2026-11-07 20:10:00'),
(8, 'gubei', '$2b$10$IZ7D0emHelm3K.lQcxnUXOS5rB8k31SHIwx0JW7zZgFjqor0b0HqO', '顾北', '', '13800000008', 'user', 0, '2026-11-08 08:45:00'),
(9, 'suhe', '$2b$10$IZ7D0emHelm3K.lQcxnUXOS5rB8k31SHIwx0JW7zZgFjqor0b0HqO', '苏禾', '', '13800000009', 'user', 1, '2026-11-09 13:25:00');

-- 4.2 歌单分类（8 条）
INSERT INTO wang_category (id, name, sort, created_at) VALUES
(1, '华语流行', 1, '2026-11-01 09:10:00'),
(2, '深夜治愈', 2, '2026-11-01 09:11:00'),
(3, '古典音乐', 3, '2026-11-01 09:12:00'),
(4, '电子音乐', 4, '2026-11-01 09:13:00'),
(5, '民谣', 5, '2026-11-01 09:14:00'),
(6, '轻音乐', 6, '2026-11-01 09:15:00'),
(7, '摇滚', 7, '2026-11-01 09:16:00'),
(8, '说唱', 8, '2026-11-01 09:17:00');

-- 4.3 歌单（9 条，封面使用 frontend/images 下已下载的本地图片）
INSERT INTO wang_playlist (id, title, cover, description, tags, category_id, play_count, favorite_count, creator_id, created_at) VALUES
(1, '华语流行精选', 'images/wang_cover_chinese_pop.jpg', '精选华语流行金曲，把耳机里的温柔都给你。', '流行,华语,精选', 1, 1286000, 86000, 2, '2026-11-02 10:00:00'),
(2, '深夜治愈系', 'images/wang_cover_night_healing.jpg', '夜深了，让钢琴和轻缓人声陪你把情绪放下来。', '治愈,睡前,安静', 2, 963000, 52000, 5, '2026-11-03 22:30:00'),
(3, '古典音乐入门', 'images/wang_cover_classical.jpg', '从巴赫到贝多芬，零基础也能听懂的古典入门。', '古典,入门,器乐', 3, 751000, 31000, 6, '2026-11-04 09:20:00'),
(4, '电子音乐现场', 'images/wang_cover_electronic_live.jpg', '电音节现场高能串烧，按下播放就能开蹦。', '电子,派对,现场', 4, 638000, 27000, 7, '2026-11-05 21:00:00'),
(5, '民谣时光机', 'images/wang_cover_folk.jpg', '一把木吉他，唱尽小城故事与旧日时光。', '民谣,吉他,故事', 5, 524000, 23000, 3, '2026-11-06 19:45:00'),
(6, '轻音乐工作台', 'images/wang_cover_light_music.jpg', '专注工作与学习时的背景音乐，不打扰的思路。', '轻音乐,专注,学习', 6, 419000, 18000, 4, '2026-11-07 08:30:00'),
(7, '摇滚不眠夜', 'images/wang_banner_music_stage.jpg', '嘶吼与失真，属于摇滚乐迷的深夜现场。', '摇滚,现场,热血', 7, 386000, 15000, 8, '2026-11-08 23:10:00'),
(8, '说唱新势力', 'images/wang_cover_electronic_live.jpg', '中文说唱新声代，flow 与押韵的碰撞。', '说唱,新歌,节奏', 8, 342000, 12000, 9, '2026-11-09 20:00:00'),
(9, '城市夜跑歌单', 'images/wang_cover_chinese_pop.jpg', '节奏感满分的夜跑陪伴，跑起来就不想停。', '运动,流行,节奏', 1, 298000, 9000, 2, '2026-11-10 18:40:00');

-- 4.4 歌曲（16 条）
INSERT INTO wang_song (id, title, singer, album, duration, cover, playlist_id, play_count, created_at) VALUES
(1, '晚风书信', '林清和', '《晚风书信》', 252, 'images/wang_cover_chinese_pop.jpg', 1, 862000, '2026-11-02 10:05:00'),
(2, '山海之间', '陈屿', '《远行》', 228, 'images/wang_cover_chinese_pop.jpg', 1, 741000, '2026-11-02 10:06:00'),
(3, '城市星光', '周未', '《城市星光》', 245, 'images/wang_cover_chinese_pop.jpg', 1, 693000, '2026-11-02 10:07:00'),
(4, '旧巷口', '许南', '《旧巷口》', 216, 'images/wang_cover_folk.jpg', 5, 521000, '2026-11-06 19:50:00'),
(5, '夏日岛屿', '海风乐队', '《岛屿》', 261, 'images/wang_cover_folk.jpg', 5, 486000, '2026-11-06 19:52:00'),
(6, '雨后天晴', '叶知秋', '《晴》', 235, 'images/wang_cover_night_healing.jpg', 2, 432000, '2026-11-03 22:35:00'),
(7, '追光的人', '顾北', '《追光》', 242, 'images/wang_cover_night_healing.jpg', 2, 398000, '2026-11-03 22:40:00'),
(8, '月光小调', '苏禾', '《月光小调》', 224, 'images/wang_cover_light_music.jpg', 6, 365000, '2026-11-07 08:35:00'),
(9, '蓝色多瑙河', '约翰·施特劳斯', '《蓝色多瑙河》', 305, 'images/wang_cover_classical.jpg', 3, 312000, '2026-11-04 09:25:00'),
(10, '月光奏鸣曲', '贝多芬', '《升c小调第十四钢琴奏鸣曲》', 330, 'images/wang_cover_classical.jpg', 3, 289000, '2026-11-04 09:30:00'),
(11, '脉冲之夜', 'DJ 星野', '《脉冲》', 288, 'images/wang_cover_electronic_live.jpg', 4, 276000, '2026-11-05 21:05:00'),
(12, '霓虹电流', '电波少年', '《霓虹》', 274, 'images/wang_cover_electronic_live.jpg', 4, 254000, '2026-11-05 21:08:00'),
(13, '破晓公路', '野火乐队', '《破晓》', 300, 'images/wang_banner_music_stage.jpg', 7, 231000, '2026-11-08 23:15:00'),
(14, '不必回头', '回声乐队', '《回声》', 258, 'images/wang_banner_music_stage.jpg', 7, 208000, '2026-11-08 23:20:00'),
(15, '街角押韵', '阿刀', '《街角》', 196, 'images/wang_cover_electronic_live.jpg', 8, 187000, '2026-11-09 20:05:00'),
(16, '夜跑节拍', '节拍工厂', '《夜跑》', 210, 'images/wang_cover_chinese_pop.jpg', 9, 165000, '2026-11-10 18:45:00');

-- 4.5 评论（8 条）
INSERT INTO wang_comment (id, playlist_id, user_id, content, like_count, status, created_at) VALUES
(1, 1, 3, '这张歌单陪我从通勤到加班，太顶了！', 128, 1, '2026-11-12 08:20:00'),
(2, 1, 4, '《晚风书信》单曲循环一整天，声音太治愈。', 96, 1, '2026-11-12 12:35:00'),
(3, 2, 5, '睡前必听，钢琴声一出来心就静下来了。', 214, 1, '2026-11-13 23:10:00'),
(4, 3, 6, '零基础入门真的能听懂，讲得很清楚。', 76, 1, '2026-11-14 10:05:00'),
(5, 4, 7, '现场感拉满，跑步的时候听特别带劲。', 152, 1, '2026-11-15 19:40:00'),
(6, 5, 8, '民谣就是这样，一句歌词就能想起一个人。', 188, 1, '2026-11-16 21:25:00'),
(7, 6, 9, '写代码专用，听完效率明显变高。', 64, 1, '2026-11-17 14:50:00'),
(8, 7, 2, '半夜听摇滚，第二天喉咙痛，值了。', 89, 1, '2026-11-18 00:30:00'),
(9, 8, 3, '中文说唱越来越有味道了，flow 很稳。', 57, 1, '2026-11-19 20:15:00'),
(10, 9, 4, '夜跑歌单节奏刚好，五公里不知不觉就跑完了。', 43, 1, '2026-11-20 19:05:00');

-- 4.6 收藏（9 条）
INSERT INTO wang_favorite (id, user_id, playlist_id, created_at) VALUES
(1, 1, 1, '2026-11-12 09:00:00'),
(2, 1, 2, '2026-11-12 09:02:00'),
(3, 1, 3, '2026-11-12 09:05:00'),
(4, 2, 1, '2026-11-13 10:00:00'),
(5, 2, 4, '2026-11-13 10:06:00'),
(6, 3, 5, '2026-11-14 11:20:00'),
(7, 4, 2, '2026-11-15 22:40:00'),
(8, 5, 6, '2026-11-16 08:15:00'),
(9, 6, 7, '2026-11-17 23:30:00');

-- 4.7 首页轮播（8 条）
INSERT INTO wang_banner (id, image, title, link, sort, status, created_at) VALUES
(1, 'images/wang_banner_music_stage.jpg', '华语流行精选上新', 'playlist-detail.html?id=1', 1, 1, '2026-11-11 09:00:00'),
(2, 'images/wang_cover_night_healing.jpg', '深夜治愈：写给睡不着的人', 'playlist-detail.html?id=2', 2, 1, '2026-11-11 09:05:00'),
(3, 'images/wang_cover_classical.jpg', '古典音乐入门计划', 'playlist-detail.html?id=3', 3, 1, '2026-11-11 09:10:00'),
(4, 'images/wang_cover_electronic_live.jpg', '电子音乐现场开蹦', 'playlist-detail.html?id=4', 4, 1, '2026-11-11 09:15:00'),
(5, 'images/wang_cover_folk.jpg', '民谣时光机：小城故事', 'playlist-detail.html?id=5', 5, 1, '2026-11-11 09:20:00'),
(6, 'images/wang_cover_light_music.jpg', '轻音乐工作台', 'playlist-detail.html?id=6', 6, 1, '2026-11-11 09:25:00'),
(7, 'images/wang_banner_music_stage.jpg', '摇滚不眠夜', 'playlist-detail.html?id=7', 7, 1, '2026-11-11 09:30:00'),
(8, 'images/wang_cover_chinese_pop.jpg', '城市夜跑歌单', 'playlist-detail.html?id=9', 8, 1, '2026-11-11 09:35:00');
```
