export default class ThemeManager {
  constructor(game) {
    this.game = game;
    this.themes = null;
    this.currentThemeId = game.gameData.currentTheme;
    this.currentTheme = null;
    this.listeners = [];
  }

  async loadThemes() {
    try {
      const response = await fetch('data/themes.json');
      const data = await response.json();
      this.themes = data.themes;
      this.currentTheme = this.themes.find(t => t.id === this.currentThemeId) || this.themes[0];
      return this.themes;
    } catch (e) {
      console.error('加载主题失败', e);
      this.themes = this._getDefaultThemes();
      this.currentTheme = this.themes[0];
      return this.themes;
    }
  }

  _getDefaultThemes() {
    return [{
      id: 'classic',
      name: '经典商务',
      colors: {
        bgPrimary: '#1a1a2e', bgSecondary: '#16213e', bgTertiary: '#0f3460',
        cardBack: '#533483', cardBackPattern: '#e94560', cardFront: '#ffffff',
        cardBorder: '#333333', textPrimary: '#ffffff', textSecondary: '#a0a0a0',
        accent: '#e94560', accentSecondary: '#ff6b6b', success: '#00d26a',
        error: '#ff4757', warning: '#ffa502', kfc: '#e4002b',
        mcdonalds: '#ffc72c', wallace: '#0066b3', pickupCode: '#2ed573',
        coupon: '#1e90ff', combo: '#ff6b81'
      }
    }];
  }

  setTheme(themeId) {
    const theme = this.themes.find(t => t.id === themeId);
    if (theme) {
      this.currentThemeId = themeId;
      this.currentTheme = theme;
      this.game.gameData.currentTheme = themeId;
      this.game.saveData();
      this._notifyListeners();
      return true;
    }
    return false;
  }

  get color() {
    return this.currentTheme.colors;
  }

  get font() {
    return this.currentTheme.font;
  }

  getThemeList() {
    return this.themes || [];
  }

  onThemeChange(callback) {
    this.listeners.push(callback);
  }

  _notifyListeners() {
    this.listeners.forEach(cb => {
      try { cb(this.currentTheme); } catch (e) {}
    });
  }

  getBrandColor(brand) {
    const map = {
      kfc: this.color.kfc,
      mcdonalds: this.color.mcdonalds,
      wallace: this.color.wallace
    };
    return map[brand] || this.color.accent;
  }

  getCouponIcon(couponType) {
    const icons = {
      vGold: '♛',
      mcGold: '👑',
      superMember: '⭐',
      douyin7: '🎵'
    };
    return icons[couponType] || '🎫';
  }

  getBrandIcon(brand) {
    const icons = {
      kfc: 'KFC',
      mcdonalds: 'M',
      wallace: 'W'
    };
    return icons[brand] || '?';
  }
}
