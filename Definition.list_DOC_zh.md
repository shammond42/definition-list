## 插件功能

尽管定义列表（Definition list）不是Markdown的标准语法，但有许多分支采纳了这一语法。本插件同时吸收了[Extended Syntax](https://www.markdownguide.org/extended-syntax/#definition-lists)和[Pandoc](https://pandoc.org/MANUAL.html#definition-lists)中有关定义列表的语法，尤其是对波浪号`~`作为语法标记和缩进两格的支持。

## 插件用法

语法示例，注意语法标记与定义之间有一个英文空格，在条目和定义中可以使用斜体和高亮语法，见：
```
第一个条目
: 第一个定义

第二个条目
~ 第一个定义
~ 带有_斜体_和[链接](https://example.com)的第二个定义

带有_斜体_和==高亮==的第三个条目
  : 带有缩进的第一个定义
```

定义必须紧跟在条目之后。与条目之间隔有空行的定义不属于该列表，在阅读视图和实时预览中都会显示为普通段落
```
This is an example term
: this is the first definition

: this is not a definition.
```

从 0.3.0 版本起，无论是否启用`系统设置→编辑器→严格换行`，定义列表都能正常渲染，不再需要在每行结束时加`\`（旧写法仍然有效）。

在阅读视图中，定义列表会被渲染为标准的 HTML `<dl>`、`<dt>`、`<dd>` 元素，并且 `<dl>` 不再包裹在 `<p>` 之内。如果你的 CSS 片段使用了 `p dl` 之类的选择器，请改为直接选择 `dl`。

目前不支持的定义列表写法有：
- 多行条目
- 多行/段定义
- 定义内嵌套定义
- 定义内的多级嵌套列表

从 0.3.0 版本起，支持在定义内使用单层列表：以列表标记（`-`、`*`、`+` 或 `1.`）开头的定义行会成为上一条定义中的列表项
```
Recipe
: Steps to follow
: 1. Mix
: 2. Bake
: Notes
: - Serve warm
```

由于定义列表并非Markdown标准语法，没有一个主题对其进行了适配，本插件为此添加了一些装饰选项，但仍建议用CSS来适配所用主题。