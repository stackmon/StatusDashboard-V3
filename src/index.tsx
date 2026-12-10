import "@telekom-ods/design-tokens/design-tokens.css";
import "@telekom-ods/design-tokens/typography.css";
import "@telekom-ods/react-ui-kit/style.css";
import "@telekom/scale-components/dist/scale-components/scale-components.css";
import "react-markdown-editor-lite/lib/index.css";
import "./index.css";

import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { Logger } from "./Helpers/Logger";

dayjs.extend(utc);
dayjs.extend(timezone);

const commit = (process.env.SD_GIT_SHA || "").slice(0, 7);
const build = commit ? `https://github.com/stackmon/StatusDashboard-V3/commit/${commit}` : "dev";

const log = new Logger("App");

log.info(`© 2026, T-Cloud, Ecosystem Squad, ${build}`);

const container = document.querySelector("#root")!;
const root = createRoot(container);

root.render(<App />);
