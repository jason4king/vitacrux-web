# WordPress 文章修改（2026-12-28）

粘贴方法：在文章编辑器中点右上角 ⋮ → 代码编辑器（Code editor），把下面的代码粘贴到指定位置，退出代码编辑器检查后点更新。不要改标题、Slug 和摘要（Excerpt）。

## 1. which-wrist-to-wear-copper-bracelet（随时可以改）

位置：`The short answer` 部分的图片之后，`Things to consider` 标题之前。

```html
<!-- wp:heading -->
<h2 class="wp-block-heading">Men vs. women: does it matter?</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>No. The same advice applies to men and women: start with your non-dominant wrist, then switch if the other side feels better. Fit matters more than gender. A wide link bracelet needs enough room to move without sliding over your hand, while a slim cuff should sit close without pinching. If you wear a mechanical watch, keep a magnetic bracelet on the other wrist.</p>
<!-- /wp:paragraph -->
```

## 2. hematite-bracelets-guide（必须等新代码上线后再改）

位置：第一段导语之后，`What is hematite?` 标题之前。

```html
<!-- wp:heading -->
<h2 class="wp-block-heading">Our magnetic hematite bracelets at a glance</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Short on time? Here are the three styles we currently offer. Keep reading for help with bead size, fit and care.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>[product-cards: max-strength-magnetic-hematite-copper-bracelet-for-men-women | Max Strength Magnetic Hematite &amp; Copper; silver-titan-high-power-magnetic-hematite-bracelet-for-men-women | Silver Titan Magnetic Hematite; classic-high-power-magnetic-hematite-bracelet-for-men-women | Classic Magnetic Hematite]</p>
<!-- /wp:paragraph -->
```

`[product-cards: …]` 这一段会被网站替换成三张商品卡片，必须单独成段。
