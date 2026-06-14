import Phaser from 'phaser';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  init() {
    this.gameApp = this.game;
    this.themeManager = this.gameApp.themeManager;
    this.levelManager = this.gameApp.levelManager;
    this.audioManager = this.gameApp.audioManager;
    this.colors = this.themeManager.color;
    this.currentThemeId = this.gameApp.gameData.currentTheme;
  }

  create() {
    this.audioManager.init(this);
    this.audioManager.generateProceduralAudio(this);
    this._buildBackground();
    this._buildTitle();
    this._buildLevelList();
    this._buildMenuButtons();
    this._buildFooter();
  }

  _buildBackground() {
    const { width, height } = this.scale;

    const bg = this.add.graphics();
    bg.fillStyle(this._hexToNum(this.colors.bgPrimary), 1);
    bg.fillRect(0, 0, width, height);

    const decor = this.add.graphics();
    for (let i = 0; i < 8; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);
      const s = Phaser.Math.Between(80, 250);
      const c = [this.colors.bgSecondary, this.colors.bgTertiary, this.colors.cardBack][i % 3];
      const alpha = Phaser.Math.FloatBetween(0.08, 0.18);
      decor.fillCircle(x, y, s, this._hexToNum(c), alpha);
    }

    const cardShapes = [
      { x: 60, y: 200, icon: '8846', color: this.colors.kfc, delay: 0 },
      { x: width - 60, y: 250, icon: '🎵7折', color: this.colors.coupon, delay: 150 },
      { x: 80, y: height - 250, icon: 'V金', color: this.colors.kfc, delay: 300 },
      { x: width - 80, y: height - 200, icon: '5678', color: this.colors.mcdonalds, delay: 450 }
    ];

    cardShapes.forEach(card => {
      this.time.delayedCall(card.delay, () => {
        const container = this.add.container(card.x, card.y);
        const cardBg = this.add.graphics();
        cardBg.fillStyle(0xffffff, 0.92);
        cardBg.fillRoundedRect(-55, -75, 110, 150, 14);
        cardBg.lineStyle(4, this._hexToNum(card.color), 0.8);
        cardBg.strokeRoundedRect(-55, -75, 110, 150, 14);

        const typeBadge = this.add.graphics();
        typeBadge.fillStyle(this._hexToNum(card.color), 1);
        typeBadge.fillRoundedRect(-48, -68, 96, 22, 6);

        const badgeTxt = this.add.text(0, -57, '🎯 前台培训', {
          font: 'bold 12px sans-serif',
          fill: '#ffffff'
        }).setOrigin(0.5);

        const contentTxt = this.add.text(0, 5, card.icon, {
          font: 'bold 28px sans-serif',
          fill: card.color,
          stroke: '#000000',
          strokeThickness: 1
        }).setOrigin(0.5);

        container.add([cardBg, typeBadge, badgeTxt, contentTxt]);
        container.setAlpha(0);
        container.setScale(0.5);

        this.tweens.add({
          targets: container,
          alpha: 0.7,
          scale: 1,
          angle: card.x < width / 2 ? -5 : 5,
          duration: 600,
          ease: 'Back.easeOut'
        });

        this.tweens.add({
          targets: container,
          y: card.y - 12,
          duration: 2500 + card.delay,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      });
    });
  }

  _buildTitle() {
    const { width } = this.scale;

    this.time.delayedCall(100, () => {
      const titleContainer = this.add.container(width / 2, 120);

      const subTitle1 = this.add.text(0, -50, '前台岗位技能培训', {
        font: '22px sans-serif',
        fill: this.colors.textSecondary,
        letterSpacing: 8
      }).setOrigin(0.5);

      const title = this.add.text(0, 0, '取餐码 × 优惠券 配对记忆', {
        font: 'bold 52px sans-serif',
        fill: this.colors.textPrimary,
        stroke: this.colors.accentSecondary,
        strokeThickness: 2
      }).setOrigin(0.5);

      const subTitle2 = this.add.text(0, 55, '8×4 卡牌 · 区分「取餐码 8846」与「抖音 7 折券」', {
        font: '20px sans-serif',
        fill: this.colors.warning
      }).setOrigin(0.5);

      titleContainer.add([subTitle1, title, subTitle2]);
      titleContainer.setAlpha(0);
      titleContainer.setY(80);

      this.tweens.add({
        targets: titleContainer,
        alpha: 1,
        y: 120,
        duration: 800,
        ease: 'Cubic.easeOut'
      });
    });
  }

  _buildLevelList() {
    const { width } = this.scale;
    const levels = this.levelManager.getLevelList();
    const startY = 260;
    const cardW = 360;
    const cardH = 150;
    const gap = 24;

    const totalW = levels.length * cardW + (levels.length - 1) * gap;
    const startX = (width - totalW) / 2 + cardW / 2;

    levels.forEach((level, idx) => {
      this.time.delayedCall(300 + idx * 120, () => {
        const x = startX + idx * (cardW + gap);
        const y = startY + cardH / 2;
        this._buildLevelCard(x, y, cardW, cardH, level, idx);
      });
    });
  }

  _buildLevelCard(x, y, w, h, level, idx) {
    const diffColor = {
      easy: this.colors.success,
      medium: this.colors.warning,
      hard: this.colors.error
    }[level.difficulty];

    const diffLabel = {
      easy: '简单',
      medium: '中等',
      hard: '困难'
    }[level.difficulty];

    const container = this.add.container(x, y);
    container.setSize(w, h);
    container.setAlpha(0);
    container.setScale(0.9);

    const bg = this.add.graphics();
    bg.fillStyle(this._hexToNum(this.colors.bgSecondary), 0.95);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
    bg.lineStyle(3, this._hexToNum(diffColor), 0.8);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);

    const diffBadge = this.add.graphics();
    diffBadge.fillStyle(this._hexToNum(diffColor), 1);
    diffBadge.fillRoundedRect(-w / 2 + 16, -h / 2 + 16, 80, 28, 8);

    const diffText = this.add.text(-w / 2 + 56, -h / 2 + 30, diffLabel, {
      font: 'bold 14px sans-serif',
      fill: '#ffffff'
    }).setOrigin(0.5);

    const levelIdText = this.add.text(w / 2 - 20, -h / 2 + 30, level.levelId, {
      font: '13px monospace',
      fill: this.colors.textSecondary
    }).setOrigin(1, 0.5);

    const levelName = this.add.text(0, 0, level.levelName, {
      font: 'bold 26px sans-serif',
      fill: this.colors.textPrimary
    }).setOrigin(0.5);

    const gridText = this.add.text(-w / 2 + 20, 35,
      `📐 ${level.gridSize.cols}×${level.gridSize.rows} 格`,
      { font: '14px sans-serif', fill: this.colors.textSecondary });

    const moveText = this.add.text(0, 35,
      `👣 ${level.maxMoves} 步`,
      { font: '14px sans-serif', fill: this.colors.textSecondary }).setOrigin(0.5);

    const pairText = this.add.text(w / 2 - 20, 35,
      `🎴 ${level.pairs.length} 对`,
      { font: '14px sans-serif', fill: this.colors.textSecondary }).setOrigin(1, 0);

    const highScore = this.gameApp.gameData.highScores[level.levelId];
    if (highScore) {
      const hsText = this.add.text(0, 58,
        `🏆 最高分 ${highScore.score.toLocaleString()} · ${highScore.moves}步`,
        { font: '13px sans-serif', fill: this.colors.warning }).setOrigin(0.5);
      container.add(hsText);
    }

    const startBtn = this.add.graphics();
    startBtn.fillStyle(this._hexToNum(diffColor), 1);
    startBtn.fillRoundedRect(-80, h / 2 - 46, 160, 36, 10);

    const startText = this.add.text(0, h / 2 - 28, '▶ 开始训练', {
      font: 'bold 16px sans-serif',
      fill: '#ffffff'
    }).setOrigin(0.5);

    container.add([bg, diffBadge, diffText, levelIdText, levelName, gridText, moveText, pairText, startBtn, startText]);

    const hitArea = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
    hitArea.on('pointerover', () => {
      this.tweens.add({ targets: container, scale: 1.03, duration: 150 });
      startBtn.setAlpha(0.85);
    });
    hitArea.on('pointerout', () => {
      this.tweens.add({ targets: container, scale: 1, duration: 150 });
      startBtn.setAlpha(1);
    });
    hitArea.on('pointerdown', () => {
      this.audioManager.play('click');
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.time.delayedCall(400, () => {
        this.scene.start('GameScene', { levelId: level.levelId });
      });
    });
    container.add(hitArea);

    this.tweens.add({
      targets: container,
      alpha: 1,
      scale: 1,
      y: y,
      duration: 500,
      ease: 'Back.easeOut'
    });
  }

  _buildMenuButtons() {
    const { width } = this.scale;
    const y = this.scale.height - 130;

    this._buildActionButton(width / 2 - 180, y, '⚙ 设置', this.colors.bgTertiary, () => {
      this.audioManager.play('click');
      this.scene.launch('SettingsScene', { fromMenu: true });
    }, 160);

    this._buildActionButton(width / 2 + 0, y, '📖 培训手册', this.colors.bgTertiary, () => {
      this.audioManager.play('click');
      this._showHelpModal();
    }, 160);

    this._buildActionButton(width / 2 + 180, y, '🔊 音效', this.colors.bgTertiary, () => {
      const enabled = this.audioManager.toggle();
      btn3Text.setText(enabled ? '🔊 音效' : '🔇 静音');
    }, 160);
  }

  _buildActionButton(x, y, text, color, callback, w = 140) {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(this._hexToNum(color), 1);
    bg.fillRoundedRect(-w / 2, -24, w, 48, 12);
    bg.lineStyle(2, this._hexToNum(this.colors.accent), 0.5);
    bg.strokeRoundedRect(-w / 2, -24, w, 48, 12);

    const txt = this.add.text(0, 0, text, {
      font: 'bold 16px sans-serif',
      fill: this.colors.textPrimary
    }).setOrigin(0.5);

    container.add([bg, txt]);

    const zone = this.add.zone(0, 0, w, 48).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => this.tweens.add({ targets: container, scale: 1.05, duration: 120 }));
    zone.on('pointerout', () => this.tweens.add({ targets: container, scale: 1, duration: 120 }));
    zone.on('pointerdown', callback);
    container.add(zone);

    if (text.includes('音效')) {
      if (!this.gameApp.gameData.soundEnabled) {
        txt.setText('🔇 静音');
      }
    }

    return { container, txt, bg };
  }

  _showHelpModal() {
    const { width, height } = this.scale;

    const overlay = this.add.rectangle(0, 0, width * 3, height * 3, 0x000000, 0.7)
      .setOrigin(0).setDepth(1000).setInteractive();

    const modal = this.add.container(width / 2, height / 2).setDepth(1001);
    const modalBg = this.add.graphics();
    const mw = 620, mh = 500;
    modalBg.fillStyle(this._hexToNum(this.colors.bgSecondary), 1);
    modalBg.fillRoundedRect(-mw / 2, -mh / 2, mw, mh, 20);
    modalBg.lineStyle(3, this._hexToNum(this.colors.accent), 1);
    modalBg.strokeRoundedRect(-mw / 2, -mh / 2, mw, mh, 20);

    const title = this.add.text(0, -mh / 2 + 40, '📖 培训要点手册', {
      font: 'bold 26px sans-serif',
      fill: this.colors.textPrimary
    }).setOrigin(0.5);

    const tips = [
      '🎯 核心目标：区分「取餐码 8846」与「抖音 7 折券」',
      '',
      '🔹 配对规则：翻开两张卡，属于同一订单则消除',
      '🔹 同一订单 = 相同品牌 + 相同 pairId（订单号关联）',
      '🔹 步数限制内清空全部卡牌即为胜利',
      '',
      '🔥 连击奖励：连续配对成功 3 次以上',
      '   • 分数倍率递增（x1.5、x2、x2.5...）',
      '   • 翻面动画加速，提升操作节奏',
      '',
      '❌ 错误配对：',
      '   • 扣除额外步数（困难关扣 3 步）',
      '   • 显示订单信息帮助记忆',
      '',
      '⚠️ 高频混淆项：',
      '   • 取餐码 8846 ≠ 抖音券 7 折',
      '   • 不同品牌的 8846 各属不同订单'
    ];

    let ty = -mh / 2 + 80;
    tips.forEach((tip, i) => {
      const isEmpty = tip === '';
      const t = this.add.text(-mw / 2 + 30, ty, tip, {
        font: isEmpty ? '8px sans-serif' : '15px sans-serif',
        fill: isEmpty ? 'transparent' : (tip.startsWith('⚠️') ? this.colors.warning : this.colors.textSecondary),
        wordWrap: { width: mw - 60 }
      });
      ty += isEmpty ? 10 : (tip.includes('   ') ? 22 : 26);
    });

    const closeBtn = this.add.graphics();
    closeBtn.fillStyle(this._hexToNum(this.colors.accent), 1);
    closeBtn.fillRoundedRect(-80, mh / 2 - 60, 160, 40, 10);
    const closeText = this.add.text(0, mh / 2 - 40, '我记住了', {
      font: 'bold 16px sans-serif',
      fill: '#ffffff'
    }).setOrigin(0.5);

    const closeZone = this.add.zone(0, mh / 2 - 40, 160, 40).setInteractive({ useHandCursor: true });
    closeZone.on('pointerdown', () => {
      this.audioManager.play('click');
      this.tweens.add({
        targets: modal,
        alpha: 0,
        scale: 0.9,
        duration: 250,
        onComplete: () => {
          modal.destroy();
          overlay.destroy();
        }
      });
    });

    modal.add([modalBg, title, closeBtn, closeText, closeZone]);
    modal.setAlpha(0).setScale(0.9);

    this.tweens.add({
      targets: modal,
      alpha: 1,
      scale: 1,
      duration: 300,
      ease: 'Back.easeOut'
    });
  }

  _buildFooter() {
    const { width, height } = this.scale;
    this.add.text(width / 2, height - 40,
      '© 2026 前台技能培训系统 · 基于 Phaser 3 构建',
      {
        font: '13px sans-serif',
        fill: this.colors.textSecondary
      }
    ).setOrigin(0.5);
  }

  _hexToNum(hex) {
    return parseInt(hex.replace('#', ''), 16);
  }
}
