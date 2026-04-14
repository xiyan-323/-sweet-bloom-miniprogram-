declare namespace WechatMiniprogram {
  interface TouchEvent {
    currentTarget: {
      dataset: Record<string, any>
    }
  }

  interface Page {
    setData(data: Record<string, any>): void
  }
}

declare function App(options: Record<string, any>): void
declare function Page(options: Record<string, any>): void
declare const wx: {
  getStorageSync<T = any>(key: string): T
  setStorageSync(key: string, value: any): void
  showToast(options: { title: string; icon?: 'success' | 'none'; duration?: number }): void
}
