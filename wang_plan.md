<!--
姓名：【王大军】 | 学号：【24001010306】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-->

# 网易云音乐的模仿与制作 —— 项目规划

> 本文档为《高级网页设计I》三级项目「阶段 1 选题与规划」的产出物，后续开发按本规划逐条落地。
> 参考对象：网易云音乐 Web 发现页（https://music.163.com/#/discover）与网易云音乐移动端 App。

## 一、选题与总体方案

| 项目 | 内容 |
|---|---|
| 项目名称 | 网易云音乐的模仿与制作 |
| 项目类别 | 模仿 |
| 所选端 | **移动端**（设计基准 375 × 667，`viewport` 为 `width=device-width, initial-scale=1.0`，内容区最大宽度 480px 居中，不要求 PC 响应式） |
| 后端路径 | **路径 A**：Node.js + Express + MySQL（已有骨架，端口固定 9306，接口前缀 `/api/`，`express.static` 托管 `frontend/`） |
| 页面规模 | 前台 10 页（≥8 页达标）+ 后台管理端 6 页（单独计算） |
| 命名规范 | CSS 类名、JS 变量/函数、数据表与字段统一 `wang_` 前缀 |
| 静态资源 | 图片、图标、字体全部本地：`frontend/images/`、`frontend/fonts/wang_iconfont.*`，零 CDN |
| 登录方案 | token（localStorage）+ 401 拦截 + 后台页面守卫；密码 bcrypt 加密 + canvas 图形验证码 |

### 模仿与自研的边界

- 高精度还原：**发现页（index.html）**——顶部搜索栏、轮播 Banner、圆形图标金刚区、推荐歌单双列卡片、最新音乐列表、底部 Tab 栏。
- 自有扩展（评分项 19）：「乐评摘要 / AI 歌单推荐」、排行榜数据可视化、歌单收藏与本地播放队列。

## 二、目录结构规划

```
frontend/
├── index.html                发现（首页，一级）
├── playlist.html             歌单分类列表（二级）
├── playlist-detail.html      歌单详情（三级，URL 传参 ?id=）
├── player.html               播放页（三级）
├── search.html               搜索结果
├── ranking.html              排行榜
├── login.html                登录
├── register.html             注册
├── profile.html              我的（含【管理后台】入口）
├── about.html                项目说明（由现有页面改造为移动端）
├── css/
│   ├── wang_style.css        前台公共样式（移动端）
│   └── wang_admin.css        管理端样式
├── js/
│   ├── wang_api.js           统一封装 fetch、token 注入、401 拦截
│   ├── wang_main.js          前台公共（tabbar、返回顶部、canvas 粒子）
│   ├── wang_index.js / wang_playlist.js / wang_detail.js / wang_search.js ...
│   └── wang_admin_*.js       管理端各页面脚本
├── images/                   已下载的音乐主题图片（歌单封面、Banner）
├── fonts/                    wang_iconfont 图标字体 + wang_iconfont.css
└── admin/
    ├── login.html            管理端登录
    ├── index.html            管理端首页（仪表盘）★「我的」页面入口指向此处
    ├── playlist.html         歌单管理
    ├── song.html             歌曲管理
    ├── user.html             用户管理
    └── comment.html          评论管理
backend/
├── server.js                 入口（端口 9306）
├── routes/                   按模块拆分：wang_playlist_routes.js 等
├── controllers/              对应控制器
├── models/                   数据库访问（mysql2 连接池）
└── .env                      数据库凭据（已在 .gitignore）
```

## 三、前台页面清单（移动端，共 10 页）

| 序号 | 页面文件 | 页面名称 | 层级 | 必选 | 主要功能 | 主要接口 |
|---|---|---|---|---|---|---|
| 1 | index.html | 发现（首页） | 一级 | 是 | 搜索栏、轮播 Banner、金刚区、推荐歌单双列卡片、最新音乐、底部 Tab | banner/list、playlist/list、song/list |
| 2 | playlist.html | 歌单分类列表 | 二级 | 是 | 分类 Tab 切换、卡片列表、分页加载更多、关键词过滤 | category/list、playlist/list |
| 3 | playlist-detail.html | 歌单详情 | 三级 | 是 | `?id=` 解析、封面与大图背景、标签、简介、歌曲列表、收藏、评论 | playlist/detail、song/list、comment/list |
| 4 | player.html | 播放页 | 三级 | 自选 | `?id=` 解析、唱片转动动画、进度条、上下曲、音量、歌词滚动 | song/detail |
| 5 | search.html | 搜索结果 | — | 自选 | 关键词搜索、历史记录（localStorage）、结果过滤 | playlist/search |
| 6 | ranking.html | 排行榜 | 二级 | 自选 | 分类榜单 Tab、排名徽标、播放量 | playlist/list、song/list |
| 7 | login.html | 登录 | — | 是 | 表单校验、图形验证码、登录、token 保存 | user/login |
| 8 | register.html | 注册 | — | 是 | 用户名/密码/确认密码/手机号校验、注册 | user/register |
| 9 | profile.html | 我的 | — | 是 | 用户信息卡、我的收藏、最近播放、设置列表、**管理后台入口** | user/info、favorite/list |
| 10 | about.html | 项目说明 | — | 自选 | 静态内容、技术栈与实现说明（现有页面改造） | — |

> 依项目规则：文件名含 `detail` 的页面不在首页追加导航入口；其余页面在首页或底部 Tab 中提供入口。

### 底部 Tab 栏（所有前台页面共用）

`发现 index.html` ｜ `排行榜 ranking.html` ｜ `搜索 search.html` ｜ `我的 profile.html`

## 四、后台管理端页面清单（6 页，单独计算）

| 页面文件 | 名称 | 功能 |
|---|---|---|
| admin/login.html | 管理端登录 | 管理员账号登录，校验 `role = admin`，成功后写入 token 并跳转仪表盘 |
| admin/index.html | 管理端首页（仪表盘） | ECharts 图表：各分类歌单数量、近 7 天新增歌曲、播放量 Top5；数据来自 `/api/admin/stat/overview` |
| admin/playlist.html | 歌单管理 | 列表 + 搜索 + 分页 + 新增 + 编辑 + 删除（模态框表单） |
| admin/song.html | 歌曲管理 | 同上，字段覆盖前台详情展示内容 |
| admin/user.html | 用户管理 | 同上，可启用/禁用账号 |
| admin/comment.html | 评论管理 | 列表 + 搜索 + 分页 + 审核/删除 |

统一布局：左侧或顶部固定导航（仪表盘 / 歌单 / 歌曲 / 用户 / 评论 / 返回前台），右上角当前管理员与「退出登录」。

## 五、实体设计与字段草案（共 7 张表，满足 ≥3 个实体）

| 表名 | 说明 | 主要字段 |
|---|---|---|
| wang_user | 用户 | id、username（唯一）、password（bcrypt）、nickname、avatar、phone、role（user/admin）、status、created_at |
| wang_category | 歌单分类 | id、name、sort、created_at |
| wang_playlist | 歌单 | id、title、cover、description、tags、category_id→wang_category、play_count、favorite_count、creator_id→wang_user、created_at |
| wang_song | 歌曲 | id、title、singer、album、duration、cover、playlist_id→wang_playlist、play_count、created_at |
| wang_comment | 评论 | id、playlist_id→wang_playlist、user_id→wang_user、content、like_count、status、created_at |
| wang_favorite | 收藏 | id、user_id→wang_user、playlist_id→wang_playlist、created_at（user_id + playlist_id 唯一） |
| wang_banner | 首页轮播 | id、image、title、link、sort、status |

- 关联关系：分类 1—N 歌单；歌单 1—N 歌曲；用户 1—N 评论/收藏；歌单 1—N 评论。
- 每张表建表后插入 **≥8 条**真实业务含义的测试数据；建表与插入 SQL 按执行顺序追加到 `backend/wang_database.md`。
- 后台可管理实体（满足 ≥3 个）：**歌单、歌曲、用户、评论**。

## 六、接口清单（统一响应 `{ code, msg, data }`，code=0 成功）

### 前台接口（无需登录）

| 方法 | 路径 | 参数示例 | 说明 |
|---|---|---|---|
| GET | /api/banner/list | — | 首页轮播 |
| GET | /api/category/list | — | 分类列表 |
| GET | /api/playlist/list | `?page=1&size=10&categoryId=2` | 分页列表，返回 total + list |
| GET | /api/playlist/detail | `?id=3` | 歌单详情（含歌曲数、收藏数） |
| GET | /api/playlist/search | `?kw=民谣&page=1` | 关键词搜索 + 分页 |
| GET | /api/song/list | `?playlistId=3` | 歌单内歌曲 |
| GET | /api/song/detail | `?id=12` | 歌曲详情（播放页） |
| GET | /api/comment/list | `?playlistId=3&page=1` | 评论分页 |
| POST | /api/user/login | `{ username, password, captcha }` | 返回 token + 用户信息 |
| POST | /api/user/register | `{ username, password, phone }` | 用户名唯一性校验 |

### 需登录接口（请求头 `Authorization: Bearer <token>`）

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | /api/user/info | 当前用户信息 |
| GET | /api/favorite/list | 我的收藏 |
| POST | /api/favorite/toggle | 收藏/取消收藏 |
| POST | /api/comment/add | 发表评论 |

### 管理端接口（需管理员 token，未登录返回 401）

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | /api/admin/login | 管理员登录（校验 role） |
| GET | /api/admin/stat/overview | 仪表盘图表数据 |
| GET/POST/PUT/DELETE | /api/admin/playlist[/:id] | 歌单 增删改查（列表支持 `page&size&kw`） |
| GET/POST/PUT/DELETE | /api/admin/song[/:id] | 歌曲 增删改查 |
| GET/POST/PUT/DELETE | /api/admin/user[/:id] | 用户 增删改查 |
| GET/POST/PUT/DELETE | /api/admin/comment[/:id] | 评论 增删改查 |

> 每个接口创建后按规则追加到 `backend/wang_interface.md`（路径 | 方法 | 请求参数示例 | 响应 JSON 示例 | 修改时间）。

## 七、移动端 UI 与交互规范

- **尺寸**：设计基准 375px 宽；`html { font-size: 16px }`，间距用 `rem`/`%`，禁止 `float`，布局统一 Flex + Grid。
- **配色**：主色 `#ec4141`（网易云红），背景 `#f5f5f7`，卡片 `#ffffff`，分割线 `#e5e5e5`，次要文字 `#888`。
- **结构**：每页均为「页头（吸顶搜索/标题）→ 主体 → 页脚（Tab 栏或版权行）」，`head` 中必须设置 viewport。
- **图标**：使用本地 `frontend/fonts/wang_iconfont.css`，类名如 `wang_icon-play`、`wang_icon-search`、`wang_icon-heart`（≥3 处，实际规划 ≥15 处）。
- **图片**：`frontend/images/wang_cover_*.jpg`（歌单封面 600×600）、`wang_banner_music_stage.jpg`（轮播 1600×520），禁止用带文字截图代替页面内容。
- **卡片**：双列 Grid（`grid-template-columns: repeat(2, 1fr)`），封面圆角 10px + 播放量角标。

## 八、JavaScript 效果与动画规划（≥6 个 JS 效果，≥3 处动画）

| 编号 | 类型 | 效果 | 位置 | 触发方式 |
|---|---|---|---|---|
| 1 | JS | 轮播图 | index.html Banner | 自动播放 + 指示点点击 + 触摸滑动 |
| 2 | JS | Tab 选项卡 | playlist.html 分类 / ranking.html 榜单 | 点击标签 |
| 3 | JS | 搜索过滤 + 历史记录 | search.html | input 输入 + 回车，localStorage 保存 |
| 4 | JS | 滚动监听 | 首页 / 列表页导航吸顶、返回顶部按钮 | scroll 事件 |
| 5 | JS | 分页加载 / 上拉加载更多 | playlist.html、admin 各列表 | 触底 / 点击分页 |
| 6 | JS | 表单校验 | login / register / admin 表单 | submit 事件 + 正则 |
| 7 | JS | 收藏与本地播放队列 | 详情页、播放页 | 点击收藏 / localStorage 读写 |
| 8 | 动画 transition | 卡片悬停与按压反馈、Tab 下划线滑动 | 全局 | hover / active，0.3s ease |
| 9 | 动画 animation | 播放页唱片旋转、轮播指示点呼吸 | player.html、index.html | 自动，`infinite` |
| 10 | 动画 canvas | 首页背景粒子 / 登录页验证码 | index.html、login.html | 页面加载 + `requestAnimationFrame` |

## 九、登录态与鉴权方案

1. 登录成功 → 后端返回 token（JWT 或随机串）+ 用户信息，前端存 `localStorage.setItem('wang_token', token)`。
2. `wang_api.js` 统一封装 fetch：自动注入 `Authorization: Bearer <token>`，`code === 401` 时清除 token 并跳转 `login.html?redirect=当前页`。
3. 后台页面加载即校验：无 token → 跳 `admin/login.html`；`role !== 'admin'` → 提示「仅管理员可访问」并返回 `profile.html`。
4. 密码 bcrypt 加密存储 + canvas 图形验证码（两项都做，满足「至少 1 项」）。

## 十、「我的」页面与管理端入口设计（本次重点）

`profile.html` 结构（自上而下）：

1. 顶部用户信息卡：头像、昵称、关注/粉丝/收藏数（未登录显示「登录 / 注册」按钮，跳 `login.html`）。
2. 我的收藏、最近播放（横向卡片，读 `favorite/list` 与本地播放记录）。
3. 设置列表（每项：iconfont 图标 + 文案 + 右侧箭头）：
   - 账号与安全、消息通知、清除缓存、关于我们（去 `about.html`）
   - **管理后台** ← 管理端首页入口
4. 底部 Tab 栏（「我的」高亮）。

**管理端入口约定（明确落到代码）**

| 项 | 约定 |
|---|---|
| 入口位置 | `profile.html` 设置列表最后一项「管理后台」 |
| 入口地址 | `admin/index.html`（本地运行即 `http://localhost:9306/admin/index.html`） |
| 图标 | `<i class="wang_icon wang_icon-user"></i>`，右侧箭头 `wang_icon-next` |
| 点击行为 | 读取 token：无 → `login.html?redirect=admin/index.html`；有但非管理员 → 提示「仅管理员可进入管理后台」；是管理员 → 跳转 `admin/index.html` |
| 反向入口 | `admin/index.html` 顶部「返回前台」→ `../index.html`；管理端「退出登录」→ `../login.html` |
| 暴露控制 | 管理入口**只出现在「我的」页面**，首页与 Tab 栏不出现，普通用户不感知后台地址 |

## 十一、大模型（LLM）能力接入规划

- 功能：**AI 歌单推荐 + 乐评一句话摘要**（选 1 项实现，另一项作为扩展）。
- 调用链：前台 → `POST /api/ai/recommend`（后端 Node 调用大模型）→ 返回推荐语与歌单 id 列表；**密钥仅存 `backend/.env`，不进前端**。
- 降级：无密钥或调用失败时，后端按播放量 + 分类规则返回本地推荐，保证页面可运行（便于答辩演示）。
- 报告需说明：调用目的、实现方式、效果截图、请求截图。

## 十二、开发阶段与 Git 提交规范

| 阶段 | 内容 | 提交信息示例 |
|---|---|---|
| 1 | 规划文档、README 更新 | `docs: 完成移动端项目规划` |
| 2 | 建表 + 测试数据 + 数据库/接口文档 | `feat: 建立数据库与基础接口` |
| 3 | 前台 10 页（移动端样式、素材接入） | `feat: 完成发现页与歌单列表页` |
| 4 | 登录注册、token 鉴权、个人中心 | `feat: 完成登录注册与我的页面` |
| 5 | 管理端 6 页 + 仪表盘 + 鉴权 | `feat: 完成后台管理与仪表盘` |
| 6 | LLM 能力、动效打磨、兼容性测试 | `feat: 接入 AI 歌单推荐` |
| 7 | 发布、截图、报告、视频 | `docs: 补充项目报告与演示材料` |

- 每完成一个功能提交一次，使用 `feat:` / `fix:` / `docs:` 前缀，禁止一次性 push。
- 每次向 AI 发出开发指令后，按规则追加到 `wangdajun_prompt.md`（时间 | 提示词全文 | 大模型）。

## 十三、评分项自查映射（规划层）

| 评分项 | 本项目落点 |
|---|---|
| 1 网站总体设计 | 前台 10 页，含首页/列表/详情/登录/注册/我的，页面结构完整 |
| 2 目录结构 | 前后端分离，css/js/images/fonts/admin 分类，全英文命名，README 含运行步骤 |
| 3 规范与命名 | `wang_` 前缀 + 现有 AGENTS.md + 全站文件头注释 |
| 4 页面相似度 | 发现页高精度还原网易云移动端，报告附参考截图 |
| 5 风格美观 | 统一网易云红白灰体系、双列卡片、移动端留白 |
| 6 静态资源 | 本地 iconfont（17 图标）+ 本地图片，零 CDN |
| 7 列表与详情 | playlist.html → playlist-detail.html?id= |
| 8 JS 效果 | 上表 7 个 JS 效果 |
| 9 动画 | transition + animation + canvas 三类齐全 |
| 10 数据与接口 | 路径 A 真实 MySQL，前台接口 10 个 + 后台 CRUD |
| 11 登录注册 | token 保持 + bcrypt + 图形验证码 |
| 12 后台管理 | 4 个实体 CRUD + 搜索分页 + 401 拦截 |
| 13 图表 | ECharts 仪表盘，数据来自 `/api/admin/stat/overview` |
| 14 LLM | /api/ai/recommend，密钥后端保存 |
| 15 过程记录 | prompt / interface / database 三份文档持续追加 |
| 17 发布 | Gitee/GitHub 公开仓库，≥3 次规范提交 |

## 十四、待办与风险

- [ ] 移动端改造：现有 `index.html` 为 PC 布局，需按本规划重写为 375px 移动端结构（保留 canvas 背景与配色）。
- [ ] `about.html`、`database.html`（数据库测试页）需改造为移动端样式，或从导航中下线（`database.html` 作为调试页保留，不加入 Tab）。
- [ ] 现有 `wang_style.css` 需拆分前台/管理端两套样式，避免类名冲突。
- [ ] 图片素材需补充：金刚区圆形图标（用 iconfont 代替）、歌手头像（可用现有头像类图片或纯色占位）。
- [ ] 大模型密钥（如火山引擎/阿里云免费额度）需自行申请后写入 `backend/.env`。
