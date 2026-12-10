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
 * A tiny BehaviorSubject stand-in.
 *
 * The blueprint's home page used rxjs only to share the selected region
 * between the selector, the event grid and the status cards. Pulling rxjs in
 * for that one primitive would add a large dependency to a page-level concern,
 * so the port keeps the three methods it actually uses.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 2.0.0
 */
export class BehaviorSubject<T> {
  private current: T;
  private readonly listeners = new Set<(value: T) => void>();

  constructor(value: T) {
    this.current = value;
  }

  get value(): T {
    return this.current;
  }

  next(value: T): void {
    this.current = value;
    this.listeners.forEach((listener) => listener(value));
  }

  subscribe(listener: (value: T) => void): { unsubscribe(): void } {
    listener(this.current);
    this.listeners.add(listener);

    return {
      unsubscribe: () => {
        this.listeners.delete(listener);
      },
    };
  }
}

/**
 * Named, lazily-created subjects shared by unrelated parts of a page.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 2.0.0
 */
export class Station {
  private static readonly subjects = new Map<string, BehaviorSubject<unknown>>();

  static get<T>(topic: string, factor?: () => BehaviorSubject<T>): BehaviorSubject<T> {
    const existing = this.subjects.get(topic);
    if (existing) {
      return existing as BehaviorSubject<T>;
    }

    if (!factor) {
      /*
       * The blueprint suspends until another component registers the topic.
       * This is what lets Availability render its RegionSelector before the
       * AvailaContext below it has created the shared subject.
       */
      throw new Promise<void>((res) => {
        const i = setInterval(() => {
          if (this.subjects.has(topic)) {
            clearInterval(i);
            res();
          }
        }, 100);
      });
    }

    const created = factor();
    this.subjects.set(topic, created as BehaviorSubject<unknown>);
    return created;
  }

  static delete(topic: string): void {
    this.subjects.delete(topic);
  }
}
