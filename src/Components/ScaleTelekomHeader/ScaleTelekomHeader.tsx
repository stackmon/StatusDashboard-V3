import "./ScaleTelekomHeader.css";
import type { ReactNode } from "react";
import { cn } from "../ScaleShared/cn";

interface IScaleTelekomHeader {
  appName: string;
  appNameHref?: string;
  /** Rendered in the fixed magenta block at the left edge. */
  logo: ReactNode;
  /** Main navigation, placed in the bottom bar. */
  children?: ReactNode;
  /** Account menu and other controls, placed at the right of the bottom bar. */
  functions?: ReactNode;
  className?: string;
}

/**
 * Port of `scale-telekom-header` (telekom/scale, MPL-2.0).
 *
 * The web component passed its regions through named slots; the port takes them
 * as props and keeps the same part names as classes, so the copied stylesheet
 * applies unchanged.
 *
 * @author Aloento
 * @since 2.1.0
 * @version 1.0.0
 */
export function ScaleTelekomHeader({ appName, appNameHref, logo, children, functions, className }: IScaleTelekomHeader) {
  return (
    <div className={cn("scale-telekom-header", className)}>
      <header className="base">
        <div className="fixed-wrapper">
          <div className="container">
            <div className="app-logo">{logo}</div>

            <div className="body">
              <div className="top-bar">
                <div className="top-app-name">
                  {appNameHref ? (
                    <a className="app-name-text" href={appNameHref}>
                      {appName}
                    </a>
                  ) : (
                    <span className="app-name-text">{appName}</span>
                  )}
                </div>
              </div>

              <div className="bottom-bar">
                <nav className="main-nav" aria-label="Main navigation">
                  {children}
                </nav>

                {functions ? <div className="functions">{functions}</div> : null}
              </div>
            </div>
          </div>
        </div>
      </header>
    </div>
  );
}
