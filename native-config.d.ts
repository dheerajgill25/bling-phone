declare module 'react-native-config' {
      export interface NativeConfig {
            CLIENT_ID?: string
            DOMAIN_NAME?: string
            DEFAULT_URL?: string
            AUTH0_URL?: string
            AUTH0_USERNAME?: string
            AUTH0_PASSWORD?: string
            AUTH0_CLIENT_ID?: string
            AUTH0_CLIENT_SECRET?: string
            ENABLE_ABOUT_PAGE?: false
            SLACK_URL?: string
            SLACK_CHANNEL_NAME?: string
      }

      export const Config: NativeConfig
      export default Config
}