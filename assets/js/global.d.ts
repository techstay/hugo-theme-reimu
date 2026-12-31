export { };

declare global {
  function _$<K extends keyof HTMLElementTagNameMap>(
    selectors: K,
  ): HTMLElementTagNameMap[K] | null;
  function _$<K extends keyof SVGElementTagNameMap>(
    selectors: K,
  ): SVGElementTagNameMap[K] | null;
  function _$<K extends keyof MathMLElementTagNameMap>(
    selectors: K,
  ): MathMLElementTagNameMap[K] | null;
  function _$<E extends Element = HTMLElement>(selectors: string): E | null;

  function _$$<K extends keyof HTMLElementTagNameMap>(
    selectors: K,
  ): NodeListOf<HTMLElementTagNameMap[K]>;
  function _$$<K extends keyof SVGElementTagNameMap>(
    selectors: K,
  ): NodeListOf<SVGElementTagNameMap[K]>;
  function _$$<K extends keyof MathMLElementTagNameMap>(
    selectors: K,
  ): NodeListOf<MathMLElementTagNameMap[K]>;
  function _$$<E extends Element = HTMLElement>(
    selectors: string,
  ): NodeListOf<E>;
  /**
   * Motion (CDN UMD global)
   */
  var Motion: {
    animate: (...args: any[]) => any;
    inView: (
      elementOrSelector: any,
      onStart: (...args: any[]) => any,
      options?: any,
    ) => () => void;
  } | undefined;
  /**
   * Record the difference between the current scroll position and the previous scroll position
   */
  var diffY: number;
  var ALGOLIA_CONFIG: {
    localURL: string;
    remote: boolean;
    logo: string;
    algolia: {
      applicationID: string;
      apiKey: string;
      indexName: string;
      hits: {
        per_page: number;
      };
      labels: {
        input_placeholder: string;
        hits_empty: string;
        hits_stats: string;
      };
    };
  };
  var algoliasearch: any;
  var walineInstance: any;
  var qrcode: any;
  var snapdom: any;
  var reimuColors:
    | {
        src: string;
        integrity: string;
        scheme?: string;
        contrast?: number;
      }
    | undefined;
  var bannerElement: HTMLImageElement | undefined;
  var generateSchemeHandler: (() => Promise<void>) | undefined;
  var throttle: (
    func: (...args: any[]) => void,
    limit: number,
  ) => (...args: any[]) => void;
  /**
   * Start loading
   */
  var startLoading: (() => void) | undefined;
  /**
   * End loading
   */
  var endLoading: (() => void) | undefined;
  /**
   * Motion scroll-reveal initializer
   */
  var motionInit: (() => void) | undefined;

  var siteConfig: {
    icon_font?: string | boolean;
    lightbox?: boolean;
    home_categories?: {
      autoplay?: boolean;
      interval?: number;
    };
    dark_mode?: {
      button?: boolean;
      mode?: string;
    };
    i18n?: {
      dark_mode?: {
        dark?: string;
        light?: string;
        auto?: string;
      };
      carousel_item?: string;
      diagram?: {
        zoom_in?: string;
        zoom_out?: string;
        reset?: string;
      };
      code?: {
        copy?: string;
        expand?: string;
      };
    };
    clipboard?: {
      success: string;
      fail: string;
      copyright: {
        enable: boolean;
        count: number;
        content?: string;
      };
    };
    swPath?: string;
    outdate?: string;
    anchor_icon?: string | boolean;
    code_block?: {
      expand?: boolean;
    };
    i18n_languages?: {
      lang: string;
      label: string;
    }[];
    base?: string;
    anchor?: {
      explicit?: {
        enable?: boolean;
        marker?: string;
        prefix?: string;
      };
      auto?: {
        enable?: boolean;
        length?: number;
      };
    };
  };

  var REIMU_POST: {
    author: string;
    title: string;
    url: string;
    description: string;
    cover: string;
  };

  var katexTagOverflowHandler: () => void;

  var reimuDiagram: (svg: SVGSVGElement) => void;
  var safeImport: (url: string, integrity?: string) => Promise<any>;
}
