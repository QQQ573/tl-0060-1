import Phaser from 'phaser';

export default class ResultScene extends Phaser.Scene {
  constructor() {
    super('ResultScene');
  }

  init(data) {
    this.result = data.result;
    this.levelId = data.levelId;
    this.score = data.score;
    this.movesUsed = data.movesUsed;
    this.maxMoves = data.maxMoves;
    this.matchesFound = data.matchesFound;
    this.totalPairs = data.totalPairs;
    this.maxCombo = data.maxCombo;
    this.bonusScore = data.bonusScore || 0;
    this.isNewHigh = data.isNewHigh || false;

    this.gameApp = this.game;
    this.themeManager = this.gameApp.themeManager;
    this.levelManager = this.gameApp.levelManager;
    this.audioManager = this.gameApp.audioManager;
    this.colors = this.themeManager.color;
    this.levelData = this.levelManager.getLevelById(this.levelId);
  }

  create() {
    this.audioManager.init(this);
    this._buildBackground();
    this._buildResultPanel();
  }

  _buildBackground() {
    const { width, height } = this.scale;

    const bg = this.add.graphics();
    bg.fillStyle(this._hexToNum(this.colors.bgPrimary), 1);
    bg.fillRect(0, 0, width, height);

    for (let i = 0; i < 30; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);
      const color = this.result === 'win' ? this.colors.success : this.colors.error;
      const star = this.add.circle(x, y, Phaser.Math.Between(1, 4), this._hexToNum(color), 0.3);
      this.tweens.add({
        targets: star,
        alpha: { from: 0.1, to: 0.6 },
        scale: { from: 0.5, to: 1.2 },
        duration: Phaser.Math.Between(800, 2000),
        yoyo: true,
        repeat: -1,
        delay: Phaser.Math.Between(0, 1000)
      });
    }

    if (this.result === 'win') {
      for (let i = 0; i < 40; i++) {
        this.time.delayedCall(i * 50, () => {
          const sx = Phaser.Math.Between(0, width);
          const color = Phaser.Utils.Array.GetRandom([this.colors.success, this.colors.accent, this.colors.warning, this.colors.combo]);
          const confetti = this.add.rectangle(sx, -20, 8, 14, this._hexToNum(color));
          confetti.setAngle(Phaser.Math.Between(0, 360));
          this.tweens.add({
            targets: confetti,
            y: height + 40,
            x: sx + Phaser.Math.Between(-100, 100),
            angle: Phaser.Math.Between(180, 720),
            alpha: 0.2,
            duration: Phaser.Math.Between(2000, 3500),
            ease: 'Cubic.easeIn'
          });
        });
      }
    }
  }

  _buildResultPanel() {
    const { width, height } = this.scale;
    const isWin = this.result === 'win';
    const primaryColor = isWin ? this.colors.success : this.colors.error;

    const panel = this.add.container(width / 2, height / 2);
    const pw = 540, ph = 620;

    const bg = this.add.graphics();
    bg.fillStyle(this._hexToNum(this.colors.bgSecondary), 0.96);
    bg.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 24);
    bg.lineStyle(4, this._hexToNum(primaryColor), 1);
    bg.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 24);

    const resultIcon = this.add.text(0, -ph / 2 + 85, isWin ? '🎉' : '😢', {
      font: '72px sans-serif'
    }).setOrigin(0.5);

    const resultTitle = this.add.text(0, -ph / 2 + 150,
      isWin ? '训练完成！' : '步数耗尽',
      {
        font: 'bold 40px sans-serif',
        fill: primaryColor
      }
    ).setOrigin(0.5);

    if (this.isNewHigh) {
      const newHigh = this.add.text(0, -ph / 2 + 195, '🏆 新纪录！', {
        font: 'bold 22px sans-serif',
        fill: this.colors.warning
      }).setOrigin(0.5);
      panel.add(newHigh);

      this.tweens.add({
        targets: newHigh,
        scale: { from: 0.8, to: 1.1 },
        duration: 400,
        yoyo: true,
        repeat: -1
      });
    }

    const levelLabel = this.add.text(-pw / 2 + 40, -ph / 2 + 230,
      `关卡：${this.levelData.levelName}`,
      { font: '16px sans-serif', fill: this.colors.textSecondary });

    const statsY = -ph / 2 + 270;
    const stats = [
      { label: '最终得分', value: this.score.toLocaleString(), icon: '🏆', color: primaryColor, big: true },
      { label: '使用步数', value: `${this.movesUsed} / ${this.maxMoves}`, icon: '👣', color: this.colors.textPrimary },
      { label: '配对成功', value: `${this.matchesFound} / ${this.totalPairs}`, icon: '✅', color: this.colors.success },
      { label: '最高连击', value: `x${this.maxCombo}`, icon: '🔥', color: this.colors.combo }
    ];

    if (this.bonusScore > 0) {
      stats.splice(2, 0, {
        label: '剩余步数奖励',
        value: `+${this.bonusScore}`,
        icon: '💎',
        color: this.colors.warning
      });
    }

    stats.forEach((s, i) => {
      const y = statsY + i * (s.big ? 60 : 48);
      const icon = this.add.text(-pw / 2 + 50, y, s.icon, {
        font: s.big ? '26px sans-serif' : '22px sans-serif'
      });
      const label = this.add.text(-pw / 2 + 90, y + (s.big ? 2 : 0), s.label, {
        font: s.big ? '18px sans-serif' : '15px sans-serif',
        fill: this.colors.textSecondary
      });
      const value = this.add.text(pw / 2 - 50, y + (s.big ? 2 : 0), s.value, {
        font: s.big ? 'bold 32px sans-serif' : 'bold 18px sans-serif',
        fill: s.color
      }).setOrigin(1, 0);
      panel.add([icon, label, value]);
    });

    const efficiency = Math.min(100, Math.floor((this.totalPairs * 2 / Math.max(1, this.movesUsed)) * 100));
    const effY = statsY + stats.length * 48 + 20;

    const effLabel = this.add.text(-pw / 2 + 50, effY, '📊 记忆效率', {
      font: '15px sans-serif', fill: this.colors.textSecondary
    });
    const effValue = this.add.text(pw / 2 - 50, effY, `${efficiency}%`, {
      font: 'bold 18px sans-serif', fill: this.colors.accentSecondary
    }).setOrigin(1, 0);

    const barW = pw - 100;
    const barBg = this.add.graphics();
    barBg.fillStyle(this._hexToNum(this.colors.bgTertiary), 1);
    barBg.fillRoundedRect(-pw / 2 + 50, effY + 30, barW, 14, 7);

    const barFill = this.add.graphics();
    const effColor = efficiency >= 80 ? this.colors.success : efficiency >= 50 ? this.colors.warning : this.colors.error;
    barFill.fillStyle(this._hexToNum(effColor), 1);
    barFill.fillRoundedRect(-pw / 2 + 50, effY + 30, barW * efficiency / 100, 14, 7);

    panel.add([effLabel, effValue, barBg, barFill]);

    const btnY = ph / 2 - 80;
    const btnW = 160, btnH = 50;

    const retryBtn = this._createButton(-btnW - 20, btnY, btnW, btnH, '🔄 再来一次',
      this.colors.warning, () => {
        this.audioManager.play('click');
        this.cameras.main.fadeOut(300);
        this.time.delayedCall(300, () => this.scene.start('GameScene', { levelId: this.levelId }));
      });

    const menuBtn = this._createButton(20, btnY, btnW, btnH, '🏠 返回菜单',
      this.colors.accent, () => {
        this.audioManager.play('click');
        this.cameras.main.fadeOut(300);
        this.time.delayedCall(300, () => this.scene.start('MenuScene'));
      });

    const levels = this.levelManager.getLevelList();
    const currentIdx = levels.findIndex(l => l.levelId === this.levelId);
    if (isWin && currentIdx < levels.length - 1) {
      const nextLevel = levels[currentIdx + 1];
      const nextBtn = this._createButton(0, btnY - 70, btnW * 2 + 40, btnH,
        `⏭ 下一关：${nextLevel.levelName}`, this.colors.success, () => {
          this.audioManager.play('click');
          this.cameras.main.fadeOut(300);
          this.time.delayedCall(300, () => this.scene.start('GameScene', { levelId: nextLevel.levelId }));
        });
      panel.add(nextBtn.container);
    }

    panel.add([bg, resultIcon, resultTitle, levelLabel, retryBtn.container, menuBtn.container]);
    panel.setAlpha(0).setScale(0.85);

    this.tweens.add({
      targets: panel,
      alpha: 1,
      scale: 1,
      duration: 600,
      ease: 'Back.easeOut'
    });

    const fillWidth = barW * efficiency / 100;
    barFill.clear();
    barFill.fillStyle(this._hexToNum(effColor), 0);
    this.tweens.addCounter({
      from: 0,
      to: fillWidth,
      duration: 1200,
      delay: 400,
      ease: 'Cubic.easeOut',
      onUpdate: (counter) => {
        barFill.clear();
        barFill.fillStyle(this._hexToNum(effColor), 1);
        barFill.fillRoundedRect(-pw / 2 + 50, effY + 30, counter.getValue(), 14, 7);
      }
    });
  }

  _createButton(x, y, w, h, text, color, callback) {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(this._hexToNum(color), 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);

    const txt = this.add.text(0, 0, text, {
      font: 'bold 16px sans-serif',
      fill: '#ffffff'
    }).setOrigin(0.5);

    container.add([bg, txt]);

    const zone = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => {
      this.tweens.add({ targets: bg, alpha: 0.8, duration: 120 });
      this.tweens.add({ targets: container, scale: 1.04, duration: 120 });
    });
    zone.on('pointerout', () => {
      this.tweens.add({ targets: bg, alpha: 1, duration: 120 });
      this.tweens.add({ targets: container, scale: 1, duration: 120 });
    });
    zone.on('pointerdown', callback);
    container.add(zone);

    return { container, txt, bg };
  }

  _hexToNum(hex) {
    return parseInt(hex.replace('#', ''), 16);
  }
}
