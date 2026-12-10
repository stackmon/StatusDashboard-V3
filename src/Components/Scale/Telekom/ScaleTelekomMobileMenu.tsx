/**
 * @license
 * Scale https://github.com/telekom/scale
 *
 * Copyright (c) 2021 Egor Kirpichev and contributors, Deutsche Telekom AG
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import {
  forwardRef,
  useCallback,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../shared/cn";
import { ScaleIcon } from "../icons";
import {
  ScaleTelekomMobileDepthContext,
  ScaleTelekomMobileMenuContext,
  useScaleTelekomFlyout,
  type ScaleTelekomMobileMenuContextValue,
} from "./context";

export interface ScaleTelekomMobileMenuProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onClose"> {
  /** Label of the button that returns from a nested level. */
  backButtonTitle?: string;
  onCloseNavFlyout?: () => void;
  children?: ReactNode;
}

/**
 * Port of `scale-telekom-mobile-menu` (telekom/scale, MPL-2.0).
 *
 * The web component tracked the open items as attributes on its children and
 * mirrored the deepest open level onto every item. The port keeps that model as
 * a stack of open item ids on the menu; items read it from context, which keeps
 * the level bookkeeping in one place and makes it testable without the DOM.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleTelekomMobileMenu = forwardRef<
  HTMLDivElement,
  ScaleTelekomMobileMenuProps
>(function ScaleTelekomMobileMenu(
  { backButtonTitle = "Back", onCloseNavFlyout, className, children, ...rest },
  ref
) {
  const flyout = useScaleTelekomFlyout();
  const [openIds, setOpenIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const currentLevel = openIds.length;

  const closeFlyout = useCallback(() => {
    onCloseNavFlyout?.();
    flyout?.close();
  }, [flyout, onCloseNavFlyout]);

  const openItem = useCallback((id: string) => {
    setOpenIds((previous) =>
      previous.includes(id) ? previous : [...previous, id]
    );
  }, []);

  const activate = useCallback((id: string) => setActiveId(id), []);

  const back = useCallback(() => {
    setOpenIds((previous) => {
      if (previous.length === 0) return previous;
      setActiveId(previous[previous.length - 1]);
      return previous.slice(0, -1);
    });
  }, []);

  const value = useMemo<ScaleTelekomMobileMenuContextValue>(
    () => ({ currentLevel, activeId, openIds, openItem, activate, back, closeFlyout }),
    [activate, activeId, back, closeFlyout, currentLevel, openIds, openItem]
  );

  return (
    <div
      ref={ref}
      className={cn("scale-port", "scale-telekom-mobile-menu", className)}
      {...rest}
    >
      <div
        data-part="base"
        className={cn(
          "mx-auto flex max-w-[572px] flex-col justify-center",
          "bg-[var(--telekom-color-background-surface)]"
        )}
      >
        <nav
          data-part="nav"
          className="w-full max-w-[572px] py-[var(--telekom-spacing-composition-space-06)]"
        >
          {currentLevel > 0 && (
            <button
              type="button"
              data-part="back-button"
              onClick={back}
              className={cn(
                "flex h-[72px] w-full cursor-pointer items-center border-0 bg-transparent p-0",
                "text-[color:var(--telekom-color-text-and-icon-standard)]",
                "[font:var(--telekom-text-style-lead-text)]",
                "focus-visible:outline-[length:var(--telekom-line-weight-highlight)]",
                "focus-visible:outline-[color:var(--telekom-color-functional-focus-standard)]"
              )}
            >
              <ScaleIcon
                name="navigation-left"
                size={20}
                decorative
                className="me-3"
              />
              {backButtonTitle}
            </button>
          )}
          <ScaleTelekomMobileMenuContext.Provider value={value}>
            <ScaleTelekomMobileDepthContext.Provider value={0}>
              {children}
            </ScaleTelekomMobileDepthContext.Provider>
          </ScaleTelekomMobileMenuContext.Provider>
        </nav>
      </div>
    </div>
  );
});
