interface ImportMetaEnv {
  readonly VITE_APP_NAME: string;
  readonly VITE_APP_SHORT_NAME: string;
  readonly VITE_API_URL: string;
  readonly VITE_CREATOR_URL: string;
  /** Online demo only: account shown and filled in on the sign-in page. */
  readonly VITE_DEMO_EMAIL?: string;
  readonly VITE_DEMO_PASSWORD?: string;
}
