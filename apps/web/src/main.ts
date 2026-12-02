import { bootstrapApplication } from "@angular/platform-browser";

import { appConfig } from "./app/app.config";
import { AppComponent } from "./app/core/app-root/app.component";

bootstrapApplication(AppComponent, appConfig).catch((err: unknown) => {
  // eslint-disable-next-line no-console -- no logger exists before the app has started
  console.error(err);
});
