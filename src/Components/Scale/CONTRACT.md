# Scale React 移植契约

本目录是 telekom/scale 3.0.0-beta.162 的自持 React 移植。上游已停止维护；本目录不依赖
`@telekom/scale-components`、`@telekom/scale-components-react` 或 `@telekom-ods/*`。

## 1. 源与许可

- 上游 tag：`3.0.0-beta.162`（commit `017cc4a9dd66fb4b0fffe449c943681fa18c2cb4`）。
- 源码：`C:\Codes\StackMon\.tmp-scale-src\scale-3.0.0-beta.162\packages\components\src\components`。
- 图标源：`...\src\telekom\icons`；React 包装：`...\packages\components-react`。
- 许可：MPL-2.0。所有从上游派生的文件保留文件头；本目录的 `shared/LICENSE` 是上游许可证原文。
- 不要复制上游的 `*.spec.ts`、`*.e2e.ts`、readme 或示例；只移植运行时实现。

## 2. 目录与职责

每个组件一个目录：

```
src/Components/Scale/<Component>/
  <Component>.tsx
  <Component>.css        # 仅在必要时存在
  index.ts               # 可选，统一导出
```

- 组件名与 React 包装一致：`ScaleButton`、`ScaleTextField`、`ScaleDataGrid`……
- 根元素必须带 `scale-port scale-<tag-without-scale-prefix>` 两个类；`.scale-port` 负责
  content-box 与字体继承。
- 不要修改 `src/Components/Scale/index.ts`（Lead 统一集成）；不要改别的组件目录。
- 共享代码只能来自 `shared/` 与 `icons/`；不要新建第二套 token 或工具函数。

## 3. React API

- 函数组件 + `forwardRef`（需要 DOM 引用时）；`className` 透传；其余原生属性透传。
- 事件用 React 命名：`onChange`、`onOpenChange`、`onSelect`、`onSort`、`onSelectionChange`；
  不再使用 `onScaleXxx`。
- 受控/非受控都要支持：传入 `value`/`open`/`selected` 即受控；否则内部状态。
- 布尔属性用 `disabled`、`invalid`、`opened` 等直观名字；保留上游语义。
- 插槽改为 props：`prefix`、`suffix`、`menu`、`sublist`、`header`、`footer`、`notice`、
  `navigation`；不要用 `slot="..."`。
- `children` 保持内容语义；不要为了布局包一层会改变 DOM 的 div。

## 4. 样式

优先级：

1. **Tailwind utilities**：布局、间距、排版、颜色、圆角、阴影、flex/grid、响应式。
2. **任意值引用 token**：`text-[color:var(--telekom-color-text-and-icon-standard)]`、
   `bg-[var(--telekom-color-ui-base)]`、`rounded-[var(--telekom-radius-small)]`。
3. **组件 CSS**：只允许 `::before/::after`、keyframes、复杂后代/状态选择器、滚动条、
   `forced-colors`、以及 Tailwind 无法表达且会影响像素的规则。每条保留的 CSS 规则上方写一行
   原因；不要整文件复制上游 CSS。

硬规则：

- 禁止 ODS 类名、ODS 变量、ODS import。
- 禁止裸 hex/rgb；颜色、间距、字号、圆角、阴影、动效一律用 `--telekom-*` / `--scl-*`。
- 组件内部不要依赖 Tailwind preflight 的 border-box；`.scale-port` 已恢复 content-box，
  需要 border-box 的元素显式加 `box-sizing: border-box`。
- 不要用 `@apply` 把上游 CSS 整体包一层。
- 图标统一用 `<ScaleIcon name="..." />`；不要手写 SVG。

## 5. 行为与 Radix 映射

| Scale 组件 | 行为层 | 说明 |
| --- | --- | --- |
| Modal | `@radix-ui/react-dialog` | Overlay/Content/Title/Close；保留 opened/omitCloseButton/onBeforeClose |
| DropdownSelect | `@radix-ui/react-select` | Trigger/Content/Item/ItemIndicator；支持键盘、typeahead |
| MenuFlyout | `@radix-ui/react-dropdown-menu` | Root/Trigger/Content/Item/Sub/SubTrigger/SubContent |
| Tabs | `@radix-ui/react-tabs` | List/Trigger/Content；箭头键与 roving tabindex |
| Checkbox（DataGrid） | `@radix-ui/react-checkbox` | checked/indeterminate |
| Switch（DataGrid） | `@radix-ui/react-switch` | 保留上游尺寸与颜色 |
| Tag 关闭 | 原生 button + 键盘 | 不做成 Radix |
| Button/Divider/Spinner/Table | 原生元素 | 不需要 Radix |

焦点可见性：保留 Scale 的 `:focus-visible` 轮廓（颜色/宽度/offset 用 token）；不要用
`outline: none` 除非同时提供等价替代。

## 6. DOM 层与视觉对齐

- 上游是 Shadow DOM：`:host` 一层 + 内部 BEM 一层。移植时保留两层，根元素对应 host，
  内部结构对应 shadow root；不要把两层压成一个元素。
- 先读上游 `<component>.tsx` 的 `render()`，再读 `<component>.css` 的 `:host` 与内部类；
  以 `render()` 的标签顺序为准。
- 所有尺寸/间距以参考 gallery 的计算样式为准；不要凭截图目测。
- 断点：640 / 1040 / 1296 / 1680（Scale custom-media）；移动端 390 宽必须检查。

## 7. 图标

- `ScaleIcon` 是唯一图标入口；图标注册表在 `icons/icons.tsx`（由脚本生成）。
- 新图标：在 `icons/generate-icons.mjs` 的 `icons` 列表加一项，然后运行脚本；不要手写。
- 图标 key 与上游 tag 一致：`scale-icon-action-checkmark` → `action-checkmark`；
  源目录下划线转连字符：`user_file/user` → `user-file-user`。

## 8. Gallery 与验收

- 每个组件组在 `tools/scale-gallery/src/stories/<group>.tsx` 写 story，导出
  `export const stories: Story[]`；不要改 `stories/index.ts`（用 `import.meta.glob` 自动发现）。
- Story 必须覆盖：默认、hover/focus-visible（用 `data-force-state` 或真实交互）、disabled、
  invalid（如适用）、small/large、移动端 390。
- 提交前至少跑：`pnpm typecheck`、`pnpm lint`；涉及页面时跑 `pnpm test`。
- 视觉验收：与 `.tmp-scale-ref` 的真实 Scale 同 fixture 对比；关键组件用 Playwright 截图
  1280x900 与 390x844；能取计算样式的取计算样式，目标 0 差异。
- 无法归零的差异必须在 story 或 PR 说明里列出：属性、参考值、当前值、原因。

## 9. 完成定义

- 组件可独立渲染，无 console error/warning。
- 键盘可达：Tab 顺序、Enter/Space、Escape、方向键符合上游。
- 受控/非受控、disabled、invalid、空数据、长文本都不崩。
- typecheck/lint 通过；story 已加入 gallery；参考对比有记录。
- 文件头保留 MPL；没有 ODS/Scale 运行时依赖。
