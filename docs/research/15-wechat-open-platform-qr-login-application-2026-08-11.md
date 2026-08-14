# 微信开放平台网站应用扫码登录（snsapi_login）申请流程调研

**日期：** 2026-08-11  
**范围：** 微信开放平台「网站应用」接入微信扫码登录 / OAuth `snsapi_login` 的资质与申请流水线（不含服务号网页授权 `snsapi_base` / `snsapi_userinfo`，也不含移动应用登录）  
**结论性质：** 以微信官方文档与开放平台页面为一手来源的流程与材料梳理；后台表单字段可能随产品迭代微调，提审前应以控制台实时文案为准  
**产品边界：** 本报告回答「如何拿到可用的网站应用微信登录能力」，不覆盖具体业务账号体系设计与合规法律意见

> **核心结论：** PC 网站扫码登录必须使用**网站应用**账号（不是小程序、不是服务号）。官方文档把前置条件写成两段——「已审核通过的网站应用 + AppID/AppSecret」与「申请微信登录且通过审核」——二者在表述上是分离的；通过后还需配置**授权回调域**，并以 `scope=snsapi_login` 走 `qrconnect`。硬阻塞通常落在：主体一致性、已备案且可审的官网、盖章《网站信息登记表》、以及（企业场景下）开发者资质认证。

---

## 1. 决策摘要

若产品要做「网站上用微信扫码登录」：

1. **账号类型必须是网站应用。** 服务号网页授权与小程序 AppID 都不支持 `snsapi_login` 扫码登录。[[auth-faq]](https://developers.weixin.qq.com/doc/oplatform/developers/troubleshooting/auth.html)
2. **申请流水线是：注册开放平台 → 登记主体 →（建议/多数能力要求）开发者资质认证 → 创建网站应用并提审 → 审核通过拿 AppID/AppSecret → 申请微信登录并通过 → 配授权回调域 → 接入 OAuth。**[[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html) [[create-open]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/operation/open/create.html) [[open-web-home]](https://open.weixin.qq.com/cgi-bin/frame?t=home/web_tmpl&lang=zh_CN)
3. **官网与主体一致性是最高频硬阻塞。** 官网需可访问、含功能说明/协议/版权/备案/联系方式；不得用小程序、公众号、H5 当官网；备案主体须与登记表主办单位及认证主体对齐，否则要双方盖章授权书。[[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html)
4. **费用方面，官方明确写到的是开放平台「开发者资质认证」需交 300 元认证费**（第三方平台文档语境）；网站应用创建审核本身未见官方单独收费说明。[[how-to-be]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/getting_started/how_to_be.html)
5. **审核周期：** 移动应用侧官方写明应用登记审核一般为 **1–7 个工作日**（不含周末与法定节假日）；网站应用本身未见单独时效页，但同平台「网站应用 PC 小程序插件」审核亦写 1–7 个工作日。规划时应按「至少一个完整审核窗口 + 驳回重提」排期。[[dev-faq]](https://developers.weixin.qq.com/doc/oplatform/Mobile_App/FAQ/Required_Developer_Knowledge.html) [[webapp-product]](https://developers.weixin.qq.com/doc/oplatform/developers/product/webapp/)

---

## 2. 端到端申请流水线

### 2.1 总览图

```text
注册 open.weixin.qq.com
        ↓
邮箱激活 + 登记主体（企业 / 个人 / 政府 / 媒体 / 其他组织）
        ↓
开发者资质认证（账号中心；官方写明需交 300 元认证费）
        ↓
管理中心 → 创建「网站应用」
  （名称、简介、图标、官网、类目、登记表等）
        ↓
提交审核 →「网站应用审核通过」→ 获得 AppID / AppSecret
        ↓
申请微信登录且通过审核（官方登录文档单独列出）
        ↓
配置授权回调域（审核通过后才可编辑）
        ↓
OAuth：qrconnect + scope=snsapi_login → code → access_token
```

### 2.2 步骤拆解与材料

| 步骤 | 做什么 | 关键材料 / 注意点 | 一手来源 |
|---|---|---|---|
| A. 注册开放平台账号 | 打开 [open.weixin.qq.com](https://open.weixin.qq.com/)，注册；填邮箱密码；同意开发者服务协议；邮箱激活 | 邮箱须**未被**开放平台、公众平台注册，也**未绑定**私人微信，否则「该邮箱已被占用」 | [[create-open]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/operation/open/create.html) [[miniapp-create]](https://developers.weixin.qq.com/miniprogram/dev/platform-capabilities/miniapp/handbook/web/open_application_create.html) |
| B. 登记主体信息 | 主体类型：政府 / 媒体 / 企业 / 其他组织 / 个人；确认主体 | 后续官网备案、登记表主办单位、认证主体需对齐；选错主体会影响绑定与类目 | [[create-open]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/operation/open/create.html) |
| C. 开发者资质认证 | 路径：微信开放平台 → 账号管理 / 账号中心 → 开发者资质认证 | 官方写明开放平台账号认证（开发者资质认证）需交 **300 元**；未认证账号限制：最多 10 个移动应用、10 个网页应用、不可通过控制台绑定公众号；部分开放能力（如网站应用 PC 小程序插件）要求已认证 | [[create-open]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/operation/open/create.html) [[how-to-be]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/getting_started/how_to_be.html) [[webapp-product]](https://developers.weixin.qq.com/doc/oplatform/developers/product/webapp/) [[miniapp-create]](https://developers.weixin.qq.com/miniprogram/dev/platform-capabilities/miniapp/handbook/web/open_application_create.html) |
| D. 创建网站应用 | 填写网站名称、简介、图标、官网地址等并创建 | 开放平台「网站应用开发」页写明：创建 → 提交审核 → 审核通过上线后得到 AppID，用于微信登录等开发 | [[open-web-home]](https://open.weixin.qq.com/cgi-bin/frame?t=home/web_tmpl&lang=zh_CN) |
| E. 按《应用审核规范》准备提审材料 | 名称/图标/类目/官网/流程图（规范中含移动侧条款）、《微信开放平台网站信息登记表》 | 见第 3、6 节；登记表内容须与后台基本信息一致；公章须清晰规范（不支持合同章） | [[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html) |
| F. 提交审核并等待「网站应用审核通过」 | 微信团队审核网站应用信息 | 通过后可在详情查看 AppID；AppSecret 在开放平台生成/重置；授权回调域「需审核通过后才可编辑」 | [[open-web-home]](https://open.weixin.qq.com/cgi-bin/frame?t=home/web_tmpl&lang=zh_CN) [[webapp-product]](https://developers.weixin.qq.com/doc/oplatform/developers/product/webapp/) [[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html) |
| G. 申请微信登录且通过审核 | 官方登录文档单独要求「申请微信登录且通过审核后，可开始接入流程」 | 与「应用审核通过」在文档中并列出现，应按**独立门槛**对待；控制台具体入口以当时后台为准 | [[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html) [[wechat-login-legacy]](https://developers.weixin.qq.com/doc/oplatform/Website_App/WeChat_Login/Wechat_Login.html) |
| H. 拿到 AppID / AppSecret 并配置回调 | 配置授权回调域；服务端保管 AppSecret | 每个网站应用最多 **1** 个授权回调域名；每月最多改 **5** 次；域名勿加 `http://` | [[webapp-product]](https://developers.weixin.qq.com/doc/oplatform/developers/product/webapp/) [[domain]](https://developers.weixin.qq.com/doc/oplatform/developers/basic_func/domain.html) |

### 2.3 企业主体 vs 个人主体（官方能落到字面的差异）

| 维度 | 企业 / 非个人 | 个人 | 来源 |
|---|---|---|---|
| 可否注册开放平台 | 可以（企业主体信息登记） | 可以（个人信息登记）；个人还可创建第三方平台**测试**账号 | [[create-open]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/operation/open/create.html) [[how-to-test]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/getting_started/how_to_test.html) |
| 开发者资质认证 | 「非个人主体」文档语境下要求完成资质认证才能做后续绑定等；认证需支付费用 | 个人开放平台测试文档写明：技术测试后「再申请使用**公司营业执照**完成开发者资质认证」——即资质认证路径指向营业执照主体，而非个人长期认证路径 | [[miniapp-create]](https://developers.weixin.qq.com/miniprogram/dev/platform-capabilities/miniapp/handbook/web/open_application_create.html) [[how-to-test]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/getting_started/how_to_test.html) |
| 未认证限制 | 未认证：最多 10 个网页应用；不可控制台绑定公众号 | 同左（未认证通用限制）；且无法靠个人路径完成「公司营业执照」式资质认证 | [[create-open]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/operation/open/create.html) |
| 类目 | 部分类目需完成开发者资质认证后才可选；服务类目分个人类目与非个人类目 | 仅能选个人类目；非个人类目不可用 | [[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html) |
| 主体不一致时的授权 | 双方公司公章授权书 | 「个人主体则签名即可」 | [[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html) |
| 登记表签章 | 公司公章须清晰规范；暂不支持合同章；港澳/海外无公章可用有权人手写签名 | 规范对个人场景写「个人主体则签名」；备案主办单位仍须与登记表一致 | [[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html) |
| 已上架应用特殊路径 | 已上架时账号主体需先通过认证 | 个人开发者申请已上架应用且未认证主体时，可附软著 + 手持身份证；软著著作权人、身份证、应用市场开发者信息须与开放平台主体一致 | [[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html) |

**产品建议（非法律意见）：** 面向正式产品的网站扫码登录，应按**企业（或个体工商户等可认证非个人主体）+ 开发者资质认证**准备；个人主体更适合探路，正式上线易卡在资质认证、类目与绑定能力。

---

## 3. 各步骤所需材料清单

### 3.1 注册与主体

- 未被占用的注册邮箱与密码。[[create-open]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/operation/open/create.html)
- 主体证件与主体信息（企业营业执照等；具体上传项以账号中心认证页为准）。[[miniapp-create]](https://developers.weixin.qq.com/miniprogram/dev/platform-capabilities/miniapp/handbook/web/open_application_create.html)
- 管理员可联系的微信（后续开发者平台绑定、扫码授权会用到）。[[bind-admin]](https://developers.weixin.qq.com/doc/oplatform/Website_App/guide/bind_admin.html)

### 3.2 开发者资质认证

- 按认证页提交主体资质；官方明确需支付 **300 元**认证费。[[how-to-be]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/getting_started/how_to_be.html)
- 路径：微信开放平台 → 账号中心 / 账号管理 → 开发者资质认证。[[create-open]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/operation/open/create.html) [[miniapp-create]](https://developers.weixin.qq.com/miniprogram/dev/platform-capabilities/miniapp/handbook/web/open_application_create.html)

### 3.3 创建 / 提审网站应用（审核规范要求）

**基本信息**

- 应用名称：唯一识别、客观；中文 ≤10 字或英文 ≤20 字符；字母间最多一个空格；禁止特殊字符、广告口号、平台字样、测试字样、微信/腾讯等商标及竞品品牌字样；不得与已有应用名冲突或造成混淆且无资质。[[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html)
- 应用图标：清晰、无水印；与名称关联；不含腾讯/微信官方标识。[[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html)
- 应用类目：与真实服务一致；先在「管理中心 → 应用类目」添加再提审。[[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html)

**官网（硬门槛）**

须提供可访问的应用官网或企业网站，内容规范，包括：

- 服务功能详情  
- 用户协议  
- 版权所有者  
- 网站备案信息  
- 联系方式  

且：

- **不支持**手机端小程序、公众号、H5 页面类型当官网；  
- 不得只是登录墙；若必须登录，需提供审核用账号密码；  
- 不得只有几行字、几张图或文档式页面；  
- 须出现应用名称及相关介绍/图片/功能详情；  
- 官网开发者（备案主体）信息须与开放平台认证主体一致，否则附双方盖章授权书。  

[[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html)

**《微信开放平台网站信息登记表》**

- 表内应用内容与后台基本信息一致；  
- 公章与主办单位 / 认证主体一致；  
- 公司公章清晰规范，**暂不支持合同章**；  
- 备案与主办单位一致；备案号格式规范（例：`粤ICP备XXX号` / `粤ICP备XXX号-1`）；  
- 港澳/海外无公章可用有权人手写签名。  

[[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html)

> 说明：登记表下载入口在提审页引导中提供（社区经验亦如此）；本调研以审核规范条文为准。表格本身属开放平台运营材料。

**主体一致性补件**

- 官网主体或应用市场开发者信息 ≠ 认证主体时：自行拟定授权书，说明授权关系与内容，**双方公司公章**（个人则签名）。[[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html)

### 3.4 开放平台首页给出的「接入流程」材料口径

开放平台网站应用页将接入概括为三步：创建网站应用（名称、简介、图标、官网）→ 提交审核 → 审核通过得到 AppID 后做微信登录等开发。[[open-web-home]](https://open.weixin.qq.com/cgi-bin/frame?t=home/web_tmpl&lang=zh_CN)

---

## 4. 费用、时效与硬阻塞

### 4.1 费用

| 项目 | 官方表述 | 来源 |
|---|---|---|
| 开放平台开发者资质认证 | 「需要交 300 元认证费」 | [[how-to-be]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/getting_started/how_to_be.html) |
| 网站应用创建 / 审核本身 | 一手文档未见单独收费条款 | — |
| 第三方平台账号审核 | 「无需缴费」，但依赖已认证开放平台 | [[how-to-be]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/getting_started/how_to_be.html) |

> **边界说明：** 「一次性 / 是否年审」等说法多见于社区讨论，**本报告不将其升格为官方结论**。费用与发票以支付页及账号中心为准。

### 4.2 典型审核时效

| 场景 | 官方时效 | 来源 | 备注 |
|---|---|---|---|
| 应用登记审核（开发者须知，移动应用文档树） | 一般为 **1–7 个工作日**（不含周末、法定节假日）；特殊情况可能延长 | [[dev-faq]](https://developers.weixin.qq.com/doc/oplatform/Mobile_App/FAQ/Required_Developer_Knowledge.html) | 网站应用未见独立时效页；可作为同开放平台应用审核的参考量级 |
| 创建移动应用（多端手册） | 预计 **1–7 个工作日**；复杂逻辑可能延长 | [[miniapp-create]](https://developers.weixin.qq.com/miniprogram/dev/platform-capabilities/miniapp/handbook/web/open_application_create.html) | 移动应用语境 |
| 网站应用「PC 小程序插件」能力审核 | 预计 **1–7 个工作日**；复杂情况可能延长 | [[webapp-product]](https://developers.weixin.qq.com/doc/oplatform/developers/product/webapp/) | 非扫码登录本身，但同属网站应用能力审核口径 |

资质认证审核天数：注册文档有步骤截图占位，**未见单独公开的固定工作日数字**。[[create-open]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/operation/open/create.html)

### 4.3 硬阻塞清单（提审前不过这些基本会挂）

1. **ICP / 备案信息不齐或不一致**  
   官网须展示网站备案信息；登记表备案须与主办单位一致，备案号格式须规范。[[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html)

2. **官网不合规**  
   H5/小程序/公众号页、登录墙、空壳站、与应用名无关，均属规范明示驳回点。[[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html)

3. **主体不一致且无授权书**  
   认证主体 ≠ 官网备案主体 / 登记表主办单位。[[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html)

4. **登记表盖章问题**  
   公章与主体不符、合同章、模糊章、表内信息与后台不一致。[[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html)

5. **邮箱不可用**  
   已被开放平台、公众平台或私人微信占用。[[create-open]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/operation/open/create.html)

6. **未认证导致的能力天花板**  
   未认证最多 10 个网页应用；不可控制台绑定公众号；部分能力（如 PC 小程序插件）明确要求已完成开发者资质认证。[[create-open]](https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/operation/open/create.html) [[webapp-product]](https://developers.weixin.qq.com/doc/oplatform/developers/product/webapp/)

7. **用错账号类型**  
   用小程序/服务号 AppID 做扫码登录会直接无 `snsapi_login` 权限。[[auth-faq]](https://developers.weixin.qq.com/doc/oplatform/developers/troubleshooting/auth.html)

---

## 5. 「网站应用审核通过」vs「申请微信登录且通过审核」

### 5.1 官方表述

网站应用微信登录文档「准备工作」原文要点：

> 在微信开放平台注册开发者账号，并拥有一个**已审核通过的网站应用**，并获得相应的 AppID 和 AppSecret，**申请微信登录且通过审核后**，可开始接入流程。

[[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html)  
[[wechat-login-legacy]](https://developers.weixin.qq.com/doc/oplatform/Website_App/WeChat_Login/Wechat_Login.html)

FAQ 对 scope 的解释进一步写明：第三方需向开放平台**申请使用相应 scope 的权限**后，再让用户授权。[[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html)

开放平台网站应用介绍页则把「审核通过上线 → 得到 AppID → 进行微信登录等功能的开发」写成连续三步，**未在该营销页拆开「登录权限」子审核**。[[open-web-home]](https://open.weixin.qq.com/cgi-bin/frame?t=home/web_tmpl&lang=zh_CN)

### 5.2 判断

| 问题 | 基于一手文档的判断 |
|---|---|
| 是否为两段表述？ | **是。** 登录技术文档明确并列「应用已审核通过 + 拿到密钥」与「申请微信登录且通过审核」。 |
| 是否等于两个完全独立的后台工单？ | **文档未给出控制台截图式二级流程。** 工程上应按「应用审核 ≠ 自动具备可调用的登录 scope」理解；提审后在应用详情 / 接口权限 / 微信登录入口核对是否已开通。 |
| 仅「应用审核通过」能否直接联调？ | 官方要求「申请微信登录且通过审核后」才开始接入；且须已获取 `scope=snsapi_login`。未满足时常见「该链接无法访问」或 scope 权限类错误。[[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html) [[auth-faq]](https://developers.weixin.qq.com/doc/oplatform/developers/troubleshooting/auth.html) |

**结论：** 在产品排期与验收上，把二者当作**分离门槛**：先过网站应用审核拿 AppID/AppSecret，再确认微信登录（`snsapi_login`）权限已开通，最后才进入授权回调域配置与联调。

---

## 6. 通过后的技术前置条件

### 6.1 授权回调域

- 是网站应用微信登录的**前置必要配置**：扫码成功后的回调只能落到该域名下页面。[[webapp-product]](https://developers.weixin.qq.com/doc/oplatform/developers/product/webapp/) [[domain]](https://developers.weixin.qq.com/doc/oplatform/developers/basic_func/domain.html)
- **网站应用需审核通过后**才可编辑授权回调域名。[[webapp-product]](https://developers.weixin.qq.com/doc/oplatform/developers/product/webapp/)
- 规则：最多 **1** 个授权回调域名；每月最多改 **5** 次；格式仅英文大小写字母、数字及 `-`；示例 `www.qq.com`；**勿加** `http://` 等协议头。[[webapp-product]](https://developers.weixin.qq.com/doc/oplatform/developers/product/webapp/) [[domain]](https://developers.weixin.qq.com/doc/oplatform/developers/basic_func/domain.html)
- 验证模式（开发者平台文档）：仅域名 / 仅地址列表 / 兼容模式。[[webapp-product]](https://developers.weixin.qq.com/doc/oplatform/developers/product/webapp/)
- 操作路径：  
  - 微信开发者平台 → 我的业务 → 网站应用 → 开发信息 → 授权回调域  
  - 或 微信开放平台 → 管理中心 → 网站应用 → 详情 → 开发配置 → 域名信息 → 授权回调域  

[[webapp-product]](https://developers.weixin.qq.com/doc/oplatform/developers/product/webapp/) [[domain]](https://developers.weixin.qq.com/doc/oplatform/developers/basic_func/domain.html)

> **与业务域名区分：** 「业务域名」用于 PC OpenSDK，明确要求 ICP 备案、https、校验文件等；授权回调域在域名管理文档第 4.1 节列出的硬性条目是数量与修改次数限制，**未在同节复述 ICP 条款**。但提审阶段官网与登记表仍强依赖备案信息。[[domain]](https://developers.weixin.qq.com/doc/oplatform/developers/basic_func/domain.html) [[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html)

### 6.2 OAuth：`scope=snsapi_login`

构造授权 URL（PC）：

```text
https://open.weixin.qq.com/connect/qrconnect?appid=APPID&redirect_uri=REDIRECT_URI&response_type=code&scope=snsapi_login&state=STATE#wechat_redirect
```

要点：

- `redirect_uri` 须 URL Encode；其域名须与审核/后台配置的授权域名一致，否则可能提示「该链接无法访问」。[[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html)
- 网页应用目前仅填写 `snsapi_login`。[[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html)
- 用户同意后回调：`redirect_uri?code=CODE&state=STATE`；拒绝则不重定向。[[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html)
- 换票：`https://api.weixin.qq.com/sns/oauth2/access_token?appid=APPID&secret=SECRET&code=CODE&grant_type=authorization_code`  
  AppID / AppSecret 均在「提交应用审核通过后」获得。[[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html)
- `code` 约 10 分钟有效，且只能成功换票一次。[[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html)
- `access_token` 约 2 小时；`refresh_token` 约 30 天。[[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html)
- **AppSecret / token 放服务端**，勿放客户端。[[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html)

内嵌二维码可引入 `wxLogin.js` 并实例化 `WxLogin`，`scope` 同样填 `snsapi_login`。[[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html)

### 6.3 账号类型红线

| 能力 | 正确账号 | scope | 来源 |
|---|---|---|---|
| 网站扫码登录 | 网站应用 | `snsapi_login` | [[auth-faq]](https://developers.weixin.qq.com/doc/oplatform/developers/troubleshooting/auth.html) |
| 服务号网页授权 | 已认证服务号 | `snsapi_base` / `snsapi_userinfo` | [[auth-faq]](https://developers.weixin.qq.com/doc/oplatform/developers/troubleshooting/auth.html) |
| 移动应用登录 | 移动应用 | `snsapi_userinfo` | [[auth-faq]](https://developers.weixin.qq.com/doc/oplatform/developers/troubleshooting/auth.html) |

服务号**不支持**网站扫码登录。[[auth-faq]](https://developers.weixin.qq.com/doc/oplatform/developers/troubleshooting/auth.html)

### 6.4 快速登录（可选能力）

微信 Windows ≥ 3.9.11、Mac ≥ 4.0.0 时可优先走客户端快速登录（无需扫码）；用户仍可切账号或二维码。Chrome ≥ 142 内嵌授权框需注意本地网络访问权限；自行嵌 iframe 时需 `allow="local-network-access"`。[[web-login]](https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html)

---

## 7. 常见驳回原因（《应用审核规范》摘录）

以下均摘自网站应用《应用审核规范》及其驳回示例。[[operation]](https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html)

### 7.1 名称与图标

- 名称含两个及以上空格、特殊字符、营销口号、平台字样（如 Android 版）、测试/test、微信/腾讯/小程序/公众号或竞品品牌字样  
- 与已有应用重名或易混淆且无资质  
- 图标不清晰、含水印、与名称无关、含官方品牌标识  

### 7.2 主体与类目

- 官网主体 / 应用市场开发者 ≠ 认证主体，又无双方盖章（或个人签名）授权书  
- 类目与真实服务不符；未先添加匹配类目即提审；选用需资质认证才开放的类目但未认证  

### 7.3 官网

- 官网为 H5 / 小程序 / 公众号页  
- 打开即登录墙且无测试账号  
- 内容仅几行字、几张图或文档  
- 官网展示名与应用名无关  
- 官网备案主体与认证主体不一致且无授权  

### 7.4 登记表

- 表内应用名与后台不一致  
- 公章主体不符、合同章、公章不清晰  
- 备案与主办单位不一致、备案号格式错误  

### 7.5 其他（规范中亦适用于应用提审语境）

- 已上架却未先完成主体认证、下载链接非正规应用商店或信息不一致（规范第五、六节；网站应用提审若勾选相关项同样适用）  
- 流程图与名称/图标/官网不一致，或上传了小程序等其他平台截图  

---

## 8. 产品团队开工 Checklist

### 8.1 立项前（Week 0）

- [ ] 确认产品形态是 **PC/网站扫码登录**，而非微信内 H5 服务号网页授权  
- [ ] 确认将使用 **网站应用 AppID**，不复用小程序/服务号  
- [ ] 选定**企业（或可认证非个人）主体**；准备营业执照等资质  
- [ ] 准备**未被占用**的注册邮箱  
- [ ] 确认官网域名已完成 **ICP 备案**，备案主体与公司主体一致（或准备授权书）  

### 8.2 开放平台账号

- [ ] 在 [open.weixin.qq.com](https://open.weixin.qq.com/) 注册并邮箱激活  
- [ ] 登记正确主体并确认  
- [ ] 完成**开发者资质认证**并支付 300 元认证费（以支付页为准）  
- [ ] 确认账号已脱离「未认证：最多 10 个网页应用 / 不能绑公众号」限制（若需要绑定）  

### 8.3 官网与材料包

- [ ] 官网可公网访问，非 H5/小程序/公众号壳  
- [ ] 页面含：产品功能说明、用户协议、版权方、备案号、联系方式  
- [ ] 首页/介绍页出现与提审一致的**应用名称**  
- [ ] 若需登录才能看内容：准备审核账号密码  
- [ ] 填写并**公章清晰盖章**《微信开放平台网站信息登记表》（或港澳海外手签）  
- [ ] 若备案主体 ≠ 开放平台主体：双方盖章授权书  
- [ ] 应用图标定稿（清晰、无水印、无微信/腾讯标识）  
- [ ] 应用名称自检：长度、无测试字样、无品牌侵权字样  
- [ ] 在后台添加匹配**应用类目**  

### 8.4 提审与权限

- [ ] 创建网站应用并提交审核  
- [ ] 跟踪至「网站应用审核通过」，记录 AppID  
- [ ] 在开放平台生成并安全保存 AppSecret（仅服务端）  
- [ ] **确认「申请微信登录」已通过** / `snsapi_login` 可用（按后台实际入口核对）  
- [ ] 配置**授权回调域**（与生产/预发回调域名策略一致；注意每月仅 5 次修改）  

### 8.5 工程联调

- [ ] 实现 `qrconnect` + `scope=snsapi_login` + `state`  
- [ ] `redirect_uri` 域名与授权回调域一致并做 URL Encode  
- [ ] 服务端用 `code` 换 `access_token`；禁止前端暴露 AppSecret  
- [ ] （可选）内嵌 `wxLogin.js`；注意 Chrome 本地网络权限  
- [ ] 若需 UnionID：确认网站应用与其他业务同属一个已绑定的开放平台账号  

### 8.6 排期缓冲

- [ ] 材料准备：3–10 个工作日（备案/盖章/官网补齐常是长尾）  
- [ ] 应用审核：按 **1–7 个工作日**规划，预留至少 **1 次驳回重提**  
- [ ] 资质认证：另计（官方未写死天数）  

---

## 9. 来源索引

| 简称 | URL | 用途 |
|---|---|---|
| open 首页 | https://open.weixin.qq.com/ | 开放平台入口 |
| open-web-home | https://open.weixin.qq.com/cgi-bin/frame?t=home/web_tmpl&lang=zh_CN | 网站应用接入三步说明 |
| create-open | https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/operation/open/create.html | 注册、主体、资质认证、未认证限制 |
| how-to-be | https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/getting_started/how_to_be.html | 资质认证 300 元 |
| how-to-test | https://developers.weixin.qq.com/doc/oplatform/Third-party_Platforms/2.0/getting_started/how_to_test.html | 个人测试与公司营业执照认证路径 |
| operation | https://developers.weixin.qq.com/doc/oplatform/Website_App/operation.html | 网站应用《应用审核规范》 |
| web-login | https://developers.weixin.qq.com/doc/oplatform/developers/dev/auth/web.html | 网站应用授权登录（OAuth） |
| wechat-login-legacy | https://developers.weixin.qq.com/doc/oplatform/Website_App/WeChat_Login/Wechat_Login.html | 微信登录 / 快速登录说明（同系文档） |
| webapp-product | https://developers.weixin.qq.com/doc/oplatform/developers/product/webapp/ | 网站应用产品能力、授权回调域、审核相关 |
| domain | https://developers.weixin.qq.com/doc/oplatform/developers/basic_func/domain.html | 域名管理（授权回调域 / 业务域名） |
| auth-faq | https://developers.weixin.qq.com/doc/oplatform/developers/troubleshooting/auth.html | 账号类型与 scope 错误排查 |
| dev-faq | https://developers.weixin.qq.com/doc/oplatform/Mobile_App/FAQ/Required_Developer_Knowledge.html | 应用审核 1–7 工作日等 |
| miniapp-create | https://developers.weixin.qq.com/miniprogram/dev/platform-capabilities/miniapp/handbook/web/open_application_create.html | 开放平台注册注意、资质认证路径、官网要求复述、1–7 日 |
| bind-admin | https://developers.weixin.qq.com/doc/oplatform/Website_App/guide/bind_admin.html | 开发者平台绑定管理员 |

---

## 10. 调研局限

1. 开放平台控制台为登录态页面，本报告无法截取「申请微信登录」按钮的实时 UI；**两段审核的后台呈现**以登录文档措辞为准，实施时需在真实账号后台核对。  
2. 「300 元是否终身一次、是否年审」官方在引用页仅写「需要交 300 元认证费」，未在该页展开计费周期。  
3. 网站应用创建审核的独立 SLA 未见专页；1–7 日来自同生态应用审核文档，作排期参考而非网站应用专属承诺。  
4. 《微信开放平台运营规范》公告页在抓取时几乎无正文，故驳回原因以《应用审核规范》为准。  

---

*调研完成日：2026-08-11。事实以微信开放文档与开放平台页面为准；若后台文案与文档冲突，以控制台当前要求为准。*
