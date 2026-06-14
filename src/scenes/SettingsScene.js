import Phaser from 'phaser';

export default class SettingsScene extends Phaser.Scene {
  constructor() {
    super('SettingsScene');
  }

  init(data) {
    this.fromMenu = data.fromMenu || false;
    this.gameApp = this.game;
    this.themeManager = this.gameApp.themeManager;
    this.audioManager = this.gameApp.audioManager;
    this.colors = this.themeManager.color;
    this.currentThemeId = this.gameApp.gameData.currentTheme;
  }

  create() {
    this.audioManager.init(this);
    const { width, height } = this.scale;

    const overlay = this.add.rectangle(0, 0, width * 3, height * 3, 0x000000, 0.78)
      .setOrigin(0).setDepth(100).setInteractive();
    overlay.on('pointerdown', () => this._closeSettings());

    const panel = this.add.container(width / 2, height / 2).setDepth(101);
    const pw = 560, ph = 560;

    const bg = this.add.graphics();
    bg.fillStyle(this._hexToNum(this.colors.bgSecondary), 1);
    bg.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 20);
    bg.lineStyle(3, this._hexToNum(this.colors.accent), 1);
    bg.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 20);

    const title = this.add.text(0, -ph / 2 + 45, '⚙ 游戏设置', {
      font: 'bold 28px sans-serif',
      fill: this.colors.textPrimary
    }).setOrigin(0.5);

    this._buildThemeSection(panel, pw, ph);
    this._buildAudioSection(panel, pw, ph);
    this._buildInfoSection(panel, pw, ph);
    this._buildResetSection(panel, pw, ph);

    const closeBtn = this.add.graphics();
    closeBtn.fillStyle(this._hexToNum(this.colors.accent), 1);
    closeBtn.fillRoundedRect(-100, ph / 2 - 65, 200, 44, 12);
    const closeText = this.add.text(0, ph / 2 - 43, '关闭', {
      font: 'bold 17px sans-serif',
      fill: '#ffffff'
    }).setOrigin(0.5);
    const closeZone = this.add.zone(0, ph / 2 - 43, 200, 44).setInteractive({ useHandCursor: true });
    closeZone.on('pointerdown', () => this._closeSettings());
    closeZone.on('pointerover', () => closeBtn.setAlpha(0.8));
    closeZone.on('pointerout', () => closeBtn.setAlpha(1));

    panel.add([bg, title, closeBtn, closeText, closeZone]);
    panel.setAlpha(0).setScale(0.9);
    this.tweens.add({
      targets: panel,
      alpha: 1,
      scale: 1,
      duration: 350,
      ease: 'Back.easeOut'
    });
  }

  _buildThemeSection(panel, pw, ph) {
    const themeLabel = this.add.text(-pw / 2 + 35, -ph / 2 + 95, '🎨 主题皮肤', {
      font: 'bold 18px sans-serif',
      fill: this.colors.textPrimary
    });

    const themes = this.themeManager.getThemeList();
    const themeBtns = [];

    themes.forEach((theme, idx) => {
      const bx = -pw / 2 + 35 + idx * 175;
      const by = -ph / 2 + 135;
      const container = this.add.container(bx + 80, by + 35);

      const tBg = this.add.graphics();
      const isSelected = theme.id === this.currentThemeId;
      const borderColor = isSelected ? this.colors.accent : this.colors.bgTertiary;
      tBg.fillStyle(this._hexToNum(theme.colors.bgPrimary), 1);
      tBg.fillRoundedRect(-75, -30, 150, 60, 10);
      tBg.lineStyle(isSelected ? 4 : 2, this._hexToNum(borderColor), 1);
      tBg.strokeRoundedRect(-75, -30, 150, 60, 10);

      const colorDots = [theme.colors.accent, theme.colors.cardBack, theme.colors.cardFront];
      colorDots.forEach((c, i) => {
        const dot = this.add.circle(-45 + i * 35, 0, 12, this._hexToNum(c), 1);
        const dotBorder = this.add.circle(-45 + i * 35, 0, 12, 0x000000, 0).setStrokeStyle(1, 0x000000, 0.3);
        container.add([dot, dotBorder]);
      });

      const nameText = this.add.text(0, -18, theme.name, {
        font: 'bold 14px sans-serif',
        fill: theme.colors.textPrimary
      }).setOrigin(0.5);

      if (isSelected) {
        const check = this.add.text(60, -15, '✓', {
          font: 'bold 22px sans-serif',
          fill: this.colors.accent
        }).setOrigin(0.5);
        container.add(check);
      }

      const zone = this.add.zone(0, 0, 150, 60).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => {
        if (theme.id !== this.currentThemeId) {
          this.audioManager.play('click');
          this.themeManager.setTheme(theme.id);
          this.scene.restart({ fromMenu: this.fromMenu });
          if (!this.fromMenu) {
            this.game.scene.getScenes(true).forEach(s => {
              if (s.scene.key !== 'SettingsScene' && s.scene.key !== 'BootScene') {
                try {
                  this.scene.restart(s.scene.key, s.scene.settings.data || {});
                } catch (e) {}
              }
            });
          }
        }
      });
      zone.on('pointerover', () => this.tweens.add({ targets: container, scale: 1.04, duration: 120 }));
      zone.on('pointerout', () => this.tweens.add({ targets: container, scale: 1, duration: 120 }));

      container.add([tBg, nameText, zone]);
      themeBtns.push(container);
      panel.add(container);
    });

    panel.add(themeLabel);
  }

  _buildAudioSection(panel, pw, ph) {
    const audioLabel = this.add.text(-pw / 2 + 35, -ph / 2 + 245, '🔊 声音设置', {
      font: 'bold 18px sans-serif',
      fill: this.colors.textPrimary
    });

    const enabled = this.gameApp.gameData.soundEnabled;
    const ay = -ph / 2 + 285;

    const toggleBg = this.add.graphics();
    toggleBg.fillStyle(this._hexToNum(this.colors.bgTertiary), 1);
    toggleBg.fillRoundedRect(-pw / 2 + 35, ay, pw - 70, 52, 12);

    const descText = this.add.text(-pw / 2 + 55, ay + 16,
      '游戏音效（翻面、配对、错误提示音）',
      { font: '15px sans-serif', fill: this.colors.textSecondary });

    const switchBg = this.add.graphics();
    const switchW = 70, switchH = 36;
    const switchX = pw / 2 - 35 - switchW / 2;
    const switchY = ay + 26;
    switchBg.fillStyle(enabled ? this._hexToNum(this.colors.success) : this._hexToNum(this.colors.error), 1);
    switchBg.fillRoundedRect(switchX - switchW / 2, switchY - switchH / 2, switchW, switchH, switchH / 2);

    const switchKnob = this.add.circle(
      switchX + (enabled ? 18 : -18),
      switchY,
      13,
      0xffffff,
      1
    );

    const switchText = this.add.text(
      switchX + (enabled ? 18 : -18),
      switchY,
      enabled ? '开' : '关',
      { font: 'bold 12px sans-serif', fill: enabled ? this.colors.success : this.colors.error }
    ).setOrigin(0.5);

    const switchZone = this.add.zone(switchX, switchY, switchW + 10, switchH + 10).setInteractive({ useHandCursor: true });
    switchZone.on('pointerdown', () => {
      this.audioManager.play('click');
      const newState = this.audioManager.toggle();
      switchBg.clear();
      switchBg.fillStyle(newState ? this._hexToNum(this.colors.success) : this._hexToNum(this.colors.error), 1);
      switchBg.fillRoundedRect(switchX - switchW / 2, switchY - switchH / 2, switchW, switchH, switchH / 2);
      this.tweens.add({
        targets: switchKnob,
        x: switchX + (newState ? 18 : -18),
        duration: 200,
        ease: 'Cubic.easeInOut'
      });
      this.tweens.add({
        targets: switchText,
        x: switchX + (newState ? 18 : -18),
        duration: 200,
        ease: 'Cubic.easeInOut',
        onComplete: () => {
          switchText.setText(newState ? '开' : '关');
          switchText.setColor(newState ? this.colors.success : this.colors.error);
        }
      });
    });

    panel.add([audioLabel, toggleBg, descText, switchBg, switchKnob, switchText, switchZone]);
  }

  _buildInfoSection(panel, pw, ph) {
    const infoLabel = this.add.text(-pw / 2 + 35, -ph / 2 + 370, 'ℹ 游戏信息', {
      font: 'bold 18px sans-serif',
      fill: this.colors.textPrimary
    });

    const iy = -ph / 2 + 410;
    const infoBg = this.add.graphics();
    infoBg.fillStyle(this._hexToNum(this.colors.bgTertiary), 0.6);
    infoBg.fillRoundedRect(-pw / 2 + 35, iy, pw - 70, 72, 10);

    const infoLines = [
      { label: '版本', value: 'v1.0.0' },
      { label: '引擎', value: 'Phaser 3.80' },
      { label: '关卡数', value: `${this.gameApp.levelManager.getLevelList().length} 关` }
    ];

    infoLines.forEach((line, i) => {
      const lx = -pw / 2 + 55 + i * 170;
      const label = this.add.text(lx, iy + 18, line.label, {
        font: '13px sans-serif', fill: this.colors.textSecondary
      });
      const value = this.add.text(lx, iy + 42, line.value, {
        font: 'bold 15px sans-serif', fill: this.colors.textPrimary
      });
      panel.add([label, value]);
    });

    panel.add([infoLabel, infoBg]);
  }

  _buildResetSection(panel, pw, ph) {
    const ry = ph / 2 - 130;
    const container = this.add.container(0, ry);

    const resetBg = this.add.graphics();
    resetBg.fillStyle(this._hexToNum(this.colors.bgTertiary), 0.6);
    resetBg.fillRoundedRect(-pw / 2 + 35, -24, pw - 70, 50, 10);

    const resetLabel = this.add.text(-pw / 2 + 55, 0, '🔄 清除本地存档（分数、设置）', {
      font: '15px sans-serif', fill: this.colors.textSecondary
    }).setOrigin(0, 0.5);

    const btnBg = this.add.graphics();
    btnBg.fillStyle(this._hexToNum(this.colors.error), 1);
    btnBg.fillRoundedRect(pw / 2 - 140, -18, 95, 36, 8);
    const btnText = this.add.text(pw / 2 - 93, 0, '重置', {
      font: 'bold 14px sans-serif', fill: '#ffffff'
    }).setOrigin(0.5);

    const btnZone = this.add.zone(pw / 2 - 93, 0, 95, 36).setInteractive({ useHandCursor: true });
    btnZone.on('pointerdown', () => {
      this.audioManager.play('click');
      if (confirm('确定要清除所有本地存档吗？此操作不可撤销。')) {
        try {
          localStorage.removeItem('order-match-game');
          this.gameApp.gameData.highScores = {};
          this.gameApp.gameData.currentTheme = 'classic';
          this.gameApp.gameData.soundEnabled = true;
          this.scene.restart({ fromMenu: this.fromMenu });
        } catch (e) {
          alert('清除失败：' + e.message);
        }
      }
    });
    btnZone.on('pointerover', () => btnBg.setAlpha(0.8));
    btnZone.on('pointerout', () => btnBg.setAlpha(1));

    container.add([resetBg, resetLabel, btnBg, btnText, btnZone]);
    panel.add(container);
  }

  _closeSettings() {
    this.audioManager.play('click');
    if (this.fromMenu) {
      this.cameras.main.fadeOut(250);
      this.time.delayedCall(250, () => {
        this.scene.stop();
        this.scene.start('MenuScene');
      });
    } else {
      this.scene.stop();
    }
  }

  _hexToNum(hex) {
    return parseInt(hex.replace('#', ''), 16);
  }
}
