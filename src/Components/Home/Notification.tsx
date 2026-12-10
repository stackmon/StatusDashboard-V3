import { useEffect, useRef, type ComponentProps } from "react";
import {
  ScaleNotification,
  type ScaleNotificationHandle,
} from "~/Components/Scale/Notification";

type Element = ScaleNotificationHandle;

/**
 * @author Aloento
 * @since 1.6.0
 * @version 0.1.0
 */
export function Notification({ opened, ...props }: ComponentProps<typeof ScaleNotification>) {
  const ref = useRef<Element>(null);

  useEffect(() => {
    if (!opened) return;

    ref.current?.open?.();
  }, [opened]);

  return <ScaleNotification {...props} opened={opened} ref={ref} />;
}
