class LoaderService {
      private static instance: LoaderService;
      private isLoading: boolean = false;
      private subscribers: Array<(isLoading: boolean) => void> = [];

      private constructor() { }

      public static getInstance(): LoaderService {
            if (!LoaderService.instance) {
                  LoaderService.instance = new LoaderService();
            }
            return LoaderService.instance;
      }

      public showLoader() {
            this.isLoading = true;
            this.notifySubscribers();
      }

      public hideLoader() {
            this.isLoading = false;
            this.notifySubscribers();
      }

      public getLoaderState() {
            return this.isLoading;
      }

      public subscribe(callback: (isLoading: boolean) => void) {
            this.subscribers.push(callback);
      }

      public unsubscribe(callback: (isLoading: boolean) => void) {
            this.subscribers = this.subscribers.filter(sub => sub !== callback);
      }

      private notifySubscribers() {
            this.subscribers.forEach(callback => callback(this.isLoading));
      }
}

// Export singleton instance
export const loaderService = LoaderService.getInstance();
