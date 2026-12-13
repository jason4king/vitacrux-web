# Vitacrux 新前端

独立 Next.js 项目，面向美国市场的纯铜磁性首饰。现阶段为首页设计与 WooCommerce 商品只读预览，不提供定制产品或购买功能。

## 本地启动

```powershell
cd E:\我的程序\vitacrux-web
npm ci --ignore-scripts
npm run dev
```

打开 http://127.0.0.1:3200 。开发服务只监听本机，使用独立端口。

- `/`：新首页，概念图片与款式仅用于设计展示。
- `/shop`：本地 WooCommerce 商品数据预览。
- `/products/[slug]`：商品详情只读预览。

## 配置与边界

`.env.local` 为被 Git 忽略的本地服务端配置，变量模板见 `.env.example`。`WOO_GRAPHQL_ENDPOINT` 仅接受本机地址，`WOO_STORE_CURRENCY` 必须与实际店铺币种一致。GraphQL 使用无缓存只读查询。没有 R2 API 凭证，图片仅读取商品已有的 HTTPS 关联。

依赖、组件和构建目录独立于 vitacrux-store。未引入 Medusa SDK，也未接入购物车、结账、支付或账号。首页图片为 AI 生成的概念素材，不能代替真实商品摄影、规格或疗效证明。图片来自此前为本次新设计制作的两张素材，独立存储于 `public/woo-home/`，不依赖旧项目运行。

## 目录

- `app/`：页面与全局布局。
- `components/home/`：首页组件与样式。
- `lib/woo/catalog.ts`：本地 WooCommerce GraphQL 只读查询。
- `public/woo-home/`：概念图片。

## 检查

```powershell
npm run typecheck
npm run build
```

生产部署、正式商品图片替换、变体选择、交易流程和账号系统尚未实施。当前图片使用 Next.js Image 的原图展示模式，后续正式部署前单独确定图片优化与域名允许列表。
