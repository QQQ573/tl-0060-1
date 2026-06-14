import Phaser from 'phaser';
import LevelManager from '../managers/LevelManager';
import AudioManager from '../managers/AudioManager';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    const { width, height } = this.scale;

    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(width / 2 - 160, height / 2 - 30, 320, 60);

    const loadingText = this.make.text({
      x: width / 2,
      y: height / 2 - 50,
      text: '加载中...',
      style: {
        font: '24px sans-serif',
        fill: '#ffffff'
      }
    }).setOrigin(0.5);

    const percentText = this.make.text({
      x: width / 2,
      y: height / 2,
      text: '0%',
      style: {
        font: '20px sans-serif',
        fill: '#ffffff'
      }
    }).setOrigin(0.5);

    this.load.on('progress', (value) => {
      progressBar.clear();
      progressBar.fillStyle(0xffffff, 1);
      progressBar.fillRect(width / 2 - 150, height / 2 - 20, 300 * value, 40);
      percentText.setText(Math.floor(value * 100) + '%');
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
      percentText.destroy();
    });
  }

  async create() {
    const game = this.game;

    this.loadingText = this.add.text(
      this.scale.width / 2,
      this.scale.height / 2,
      '正在初始化游戏资源...',
      {
        font: '28px sans-serif',
        fill: '#ffffff'
      }
    ).setOrigin(0.5);

    await game.themeManager.loadThemes();

    game.levelManager = new LevelManager();
    await game.levelManager.loadLevels();

    game.audioManager = new AudioManager(game);

    this._createGeneratedGraphics();

    this.time.delayedCall(500, () => {
      this.loadingText.destroy();
      this.scene.start('MenuScene');
    });
  }

  _createGeneratedGraphics() {
    const game = this.game.gameApp || window.gameApp;
    const themes = game.themeManager.getThemeList();

    themes.forEach(theme => {
      this._generateCardTextures(theme);
    });
  }

  _generateCardTextures(theme) {
    const cardW = 110;
    const cardH = 150;

    const backGfx = this.make.graphics({ x: 0, y: 0, add: false });
    backGfx.fillStyle(this._hexToNum(theme.colors.cardBack), 1);
    backGfx.fillRoundedRect(2, 2, cardW - 4, cardH - 4, 12);
    backGfx.lineStyle(3, this._hexToNum(theme.colors.cardBackPattern), 1);
    backGfx.strokeRoundedRect(8, 8, cardW - 16, cardH - 16, 8);
    backGfx.lineBetween(cardW / 2, 20, cardW / 2, cardH - 20);
    backGfx.lineBetween(20, cardH / 2, cardW - 20, cardH / 2);
    backGfx.fillStyle(this._hexToNum(theme.colors.cardBackPattern), 0.9);
    backGfx.fillCircle(cardW / 2, cardH / 2, 28);
    backGfx.generateTexture(`card_back_${theme.id}`, cardW, cardH);
    backGfx.destroy();

    const backTexture = this.textures.get(`card_back_${theme.id}`);
    if (backTexture) {
      const canvas = document.createElement('canvas');
      canvas.width = cardW;
      canvas.height = cardH;
      const ctx = canvas.getContext('2d');
      const img = backTexture.getSourceImage();
      if (img && ctx) {
        ctx.drawImage(img, 0, 0);
        ctx.fillStyle = theme.colors.cardBack;
        ctx.font = 'bold 36px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', cardW / 2, cardH / 2 + 2);
        backTexture.destroy();
        this.textures.addCanvas(`card_back_${theme.id}`, canvas);
      }
    }

    const frontGfx = this.make.graphics({ x: 0, y: 0, add: false });
    frontGfx.fillStyle(this._hexToNum(theme.colors.cardFront), 1);
    frontGfx.fillRoundedRect(2, 2, cardW - 4, cardH - 4, 12);
    frontGfx.lineStyle(2, this._hexToNum(theme.colors.cardBorder), 1);
    frontGfx.strokeRoundedRect(2, 2, cardW - 4, cardH - 4, 12);
    frontGfx.generateTexture(`card_front_${theme.id}`, cardW, cardH);
    frontGfx.destroy();
  }

  _hexToNum(hex) {
    return parseInt(hex.replace('#', ''), 16);
  }
}
