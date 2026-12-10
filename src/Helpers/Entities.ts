/**
 * @author Aloento
 * @since 1.0.0
 * @version 2.1.0
 */
export const Dic = {
  Symbol: "SD3",
  Name: process.env.SD_NAME!,
  App: process.env.SD_APP_NAME!,
  Prod: process.env.SD_PRODUCT!,
  TZ: "Europe/Berlin",
  Time: "DD MMM YY, HH:mm",
  TimeTZ: "DD MMM YYYY, HH:mm [CET]",
  Picker: "YYYY-MM-DDTHH:mm"
};

/**
 * @author Aloento
 * @since 1.5.0
 * @version 1.0.0
 */
export const MDUpdatePlugins = [
  'font-bold',
  'font-italic',
  'font-underline',
  'font-strikethrough',
  'block-code-inline',
  'link',
  'clear',
  'logger',
  'mode-toggle'
];

/**
 * @author Aloento
 * @since 1.5.0
 * @version 1.0.0
 */
export const MDDecsPlugins = [
  ...MDUpdatePlugins,
  'list-unordered',
  'list-ordered',
  'block-quote',
  'block-wrap',
  'block-code-block',
  'table',
];

/**
 * @author Aloento
 * @since 1.0.0
 * @version 1.0.0
 */
