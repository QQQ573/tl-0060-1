import Phaser from 'phaser';
import Card from '../objects/Card';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.levelId = data.levelId;
    this.gameApp = this.game;
    this.themeManager = this.gameApp.themeManager;
    this.levelManager = this.gameApp.levelManager;
    this.audioManager = this.gameApp.audioManager;
    this.currentThemeId = this.gameApp.gameData.currentTheme;
    this.currentFlipDuration = 250;
    this.baseFlipDuration = 250;
    this.minFlipDuration = 120;
  }

  create() {
    const theme = this.themeManager.currentTheme;
    this.colors = theme.colors;
    this.audioManager.init(this);
    this.audioManager.generateProceduralAudio(this);

    this.levelData = this.levelManager.setCurrentLevel(this.levelId);
    if (!this.levelData) {
      this.scene.start('MenuScene');
      return;
    }

    this._buildBackground();
    this._buildHUD();
    this._buildGrid();
    this._setupInput();

    this.isGameActive = true;
    this.selectedCards = [];
    this.movesUsed = 0;
    this.matchesFound = 0;
    this.score = 0;
    this.comboCount = 0;
    this.maxCombo = 0;
    this.totalPairs = this.levelData.pairs.length;
    this.maxMoves = this.levelData.maxMoves;
    this.comboThreshold = this.levelData.comboBonusThreshold || 3;
    this.baseScore = this.levelData.baseScore || 100;
    this.errorPenalty = this.levelData.errorPenalty || 1;

    this._updateHUD();
  }

  _buildBackground() {
    const { width, height } = this.scale;

    const bgGradient = this.add.graphics();
    bgGradient.fillStyle(this._hexToNum(this.colors.bgPrimary), 1);
    bgGradient.fillRect(0, 0, width, height);

    for (let i = 0; i < 20; i++) {
      const gx = Phaser.Math.Between(0, width);
      const gy = Phaser.Math.Between(0, height);
      const gs = Phaser.Math.Between(2, 8);
      const shape = this.add.circle(gx, gy, gs, this._hexToNum(this.colors.bgSecondary), 0.15);
      this.tweens.add({
        targets: shape,
        x: gx + Phaser.Math.Between(-50, 50),
        y: gy + Phaser.Math.Between(-30, 30),
        duration: Phaser.Math.Between(3000, 8000),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
  }

  _buildHUD() {
    const { width } = this.scale;
    const theme = this.themeManager.currentTheme;

    const hudBg = this.add.graphics();
    hudBg.fillStyle(this._hexToNum(this.colors.bgSecondary), 0.9);
    hudBg.fillRoundedRect(10, 10, width - 20, 80, 12);

    this.add.text(30, 30, `关卡：${this.levelData.levelName}`, {
      font: `bold ${theme.font.size.subtitle}px sans-serif`,
      fill: this.colors.textPrimary
    });

    this.add.text(30, 58, `难度：${this.levelManager.getDifficultyLabel(this.levelData.difficulty)}`, {
      font: `${theme.font.size.hud}px sans-serif`,
      fill: this.colors.textSecondary
    });

    this.hudItems = {};

    this.hudItems.score = this._createHUDItem(width / 2 - 200, 30, '🏆', '分数', '0');
    this.hudItems.moves = this._createHUDItem(width / 2 - 50, 30, '👣', '步数', `0/${this.levelData.maxMoves}`);
    this.hudItems.combo = this._createHUDItem(width / 2 + 100, 30, '🔥', '连击', '0');
    this.hudItems.matches = this._createHUDItem(width / 2 + 250, 30, '✅', '进度', `0/${this.totalPairs}`);

    this.backBtn = this._createButton(width - 120, 50, 90, 40, '返回', this.colors.error, () => {
      this.scene.start('MenuScene');
    });

    this.restartBtn = this._createButton(width - 230, 50, 90, 40, '重来', this.colors.warning, () => {
      this.scene.restart({ levelId: this.levelId });
    });

    this.hintPanel = null;
  }

  _createHUDItem(x, y, icon, label, value) {
    const theme = this.themeManager.currentTheme;
    this.add.text(x, y, icon, {
      font: '26px sans-serif'
    });

    this.add.text(x + 34, y + 2, label, {
      font: '13px sans-serif',
      fill: this.colors.textSecondary
    });

    const valueText = this.add.text(x + 34, y + 18, value, {
      font: `bold ${theme.font.size.hud}px sans-serif`,
      fill: this.colors.textPrimary
    });

    return valueText;
  }

  _createButton(x, y, w, h, text, color, callback) {
    const btnBg = this.add.graphics();
    btnBg.fillStyle(this._hexToNum(color), 1);
    btnBg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);

    const btnText = this.add.text(x, y, text, {
      font: 'bold 16px sans-serif',
      fill: '#ffffff'
    }).setOrigin(0.5);

    const hitArea = this.add.zone(x, y, w, h).setInteractive({ useHandCursor: true });
    hitArea.on('pointerdown', () => {
      this.audioManager.play('click');
      btnBg.setAlpha(0.7);
    });
    hitArea.on('pointerup', () => {
      btnBg.setAlpha(1);
      callback();
    });
    hitArea.on('pointerout', () => btnBg.setAlpha(1));

    return { bg: btnBg, text: btnText, zone: hitArea };
  }

  _buildGrid() {
    const { width, height } = this.scale;
    const cols = this.levelData.gridSize.cols;
    const rows = this.levelData.gridSize.rows;
    const cards = this.levelManager.buildCardsFromLevel(this.levelData);

    const cardW = 110;
    const cardH = 150;
    const gapX = 12;
    const gapY = 12;

    const totalW = cols * cardW + (cols - 1) * gapX;
    const totalH = rows * cardH + (rows - 1) * gapY;

    const startX = (width - totalW) / 2 + cardW / 2;
    const startY = (height - totalH) / 2 + cardH / 2 + 40;

    this.cards = [];

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const idx = i * cols + j;
        if (idx >= cards.length) continue;

        const x = startX + j * (cardW + gapX);
        const y = startY + i * (cardH + gapY);

        const card = new Card(this, x, y, cards[idx], this.currentThemeId);
        card.setOriginalPos(x, y);
        card.setDepth(10);
        this.cards.push(card);
      }
    }
  }

  _setupInput() {
    this.cards.forEach(card => {
      card.on('pointerdown', () => this._onCardClick(card));
    });
  }

  async _onCardClick(card) {
    if (!this.isGameActive) return;
    if (card.isAnimating || card.isMatched || card.isFlipped) return;
    if (this.selectedCards.length >= 2) return;

    this.audioManager.play('flip');
    await card.flip(true);

    this.selectedCards.push(card);

    if (this.selectedCards.length === 2) {
      this._evaluatePair();
    }
  }

  async _evaluatePair() {
    const [card1, card2] = this.selectedCards;
    this.movesUsed++;

    const isMatch = this.levelManager.validatePair(card1.cardData, card2.cardData);

    await this.time.delayedCall(200, () => {});
    await new Promise(r => setTimeout(r, 200));

    if (isMatch) {
      this._handleMatch(card1, card2);
    } else {
      await this._handleMismatch(card1, card2);
    }

    this.selectedCards = [];
    this._updateHUD();
    this._checkGameEnd();
  }

  _handleMatch(card1, card2) {
    this.audioManager.play('match');
    this.matchesFound++;
    this.comboCount++;
    this.maxCombo = Math.max(this.maxCombo, this.comboCount);

    let earnedScore = this.baseScore;

    if (this.comboCount >= this.comboThreshold) {
      const multiplier = 1 + (this.comboCount - this.comboThreshold + 1) * 0.5;
      earnedScore = Math.floor(this.baseScore * multiplier);
      this.currentFlipDuration = Math.max(this.minFlipDuration, this.baseFlipDuration - this.comboCount * 15);
      this.audioManager.play('combo');
      this._showComboText(`连击 x${this.comboCount}!  +${earnedScore}`);
    } else {
      this._showScorePopup(card1.x, card1.y, `+${earnedScore}`);
    }

    this.score += earnedScore;

    card1.showMatchEffect();
    card2.showMatchEffect();
  }

  async _handleMismatch(card1, card2) {
    this.audioManager.play('error');
    this.comboCount = 0;
    this.currentFlipDuration = this.baseFlipDuration;
    this.movesUsed += this.errorPenalty - 1;

    card1.showErrorEffect();
    card2.showErrorEffect();

    this._showWrongHint(card1, card2);

    await new Promise(r => setTimeout(r, 1000));

    await Promise.all([
      card1.flip(true),
      card2.flip(true)
    ]);
  }

  _showWrongHint(card1, card2) {
    const { width } = this.scale;
    const d1 = card1.cardData;
    const d2 = card2.cardData;

    if (this.hintPanel) {
      this.hintPanel.destroy();
    }

    const panel = this.add.container(width / 2, this.scale.height - 60);
    const panelBg = this.add.graphics();
    panelBg.fillStyle(this._hexToNum(this.colors.error), 0.92);
    panelBg.fillRoundedRect(-320, -45, 640, 90, 12);

    const icon = this.add.text(-290, -20, '💡', { font: '28px sans-serif' });
    const title = this.add.text(-250, -28, '关联提示', {
      font: 'bold 16px sans-serif',
      fill: '#ffffff'
    });

    const hintText = this._getHintMessage(d1, d2);
    const content = this.add.text(-250, 0, hintText, {
      font: '14px sans-serif',
      fill: '#ffffff',
      wordWrap: { width: 560 }
    });

    const orderInfo = this.add.text(-250, 20, this._getOrderHint(d1, d2), {
      font: '12px sans-serif',
      fill: '#ffdddd'
    });

    panel.add([panelBg, icon, title, content, orderInfo]);
    panel.setDepth(100);

    this.tweens.add({
      targets: panel,
      alpha: { from: 0, to: 1 },
      y: { from: this.scale.height + 50, to: this.scale.height - 60 },
      duration: 300
    });

    this.time.delayedCall(2800, () => {
      this.tweens.add({
        targets: panel,
        alpha: 0,
        y: this.scale.height + 50,
        duration: 300,
        onComplete: () => {
          if (this.hintPanel === panel) this.hintPanel = null;
          panel.destroy();
        }
      });
    });

    this.hintPanel = panel;
  }

  _getHintMessage(d1, d2) {
    if (d1.cardType === d2.cardType) {
      return `两张都是${d1.cardType === 'pickupCode' ? '取餐码' : '优惠券'}，它们属于不同的订单。`;
    }

    const pickup = d1.cardType === 'pickupCode' ? d1 : d2;
    const coupon = d1.cardType === 'coupon' ? d1 : d2;

    const sameBrand = pickup.brand === coupon.brand;

    if (!sameBrand) {
      return `取餐码属于${this._getBrandName(pickup.brand)}，优惠券属于${this._getBrandName(coupon.brand)}，品牌不同无法配对。`;
    }

    return `虽然品牌相同（${this._getBrandName(pickup.brand)}），但这张取餐码 ${pickup.content} 与 ${coupon.content} 不属于同一订单。`;
  }

  _getOrderHint(d1, d2) {
    const parts = [];
    const o1 = d1.orderInfo;
    const o2 = d2.orderInfo;
    parts.push(`订单A: #${o1.orderNo.slice(-6)} ${o1.customerName} @${o1.storeName.split('(')[0]} ${o1.orderTime}`);
    parts.push(`订单B: #${o2.orderNo.slice(-6)} ${o2.customerName} @${o2.storeName.split('(')[0]} ${o2.orderTime}`);
    return parts.join('  |  ');
  }

  _getBrandName(brand) {
    const names = { kfc: '肯德基', mcdonalds: '麦当劳', wallace: '华莱士' };
    return names[brand] || brand;
  }

  _showComboText(text) {
    const { width } = this.scale;
    const comboTxt = this.add.text(width / 2, 200, text, {
      font: 'bold 42px sans-serif',
      fill: this.colors.combo,
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(200);

    this.tweens.add({
      targets: comboTxt,
      y: 120,
      scale: { from: 0.5, to: 1.3 },
      alpha: { from: 0, to: 1 },
      duration: 400,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: comboTxt,
          alpha: 0,
          y: 80,
          duration: 600,
          delay: 500
        });
      }
    });
  }

  _showScorePopup(x, y, text) {
    const popup = this.add.text(x, y - 30, text, {
      font: 'bold 22px sans-serif',
      fill: this.colors.success,
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5).setDepth(50);

    this.tweens.add({
      targets: popup,
      y: y - 70,
      alpha: 0,
      duration: 800,
      ease: 'Cubic.easeOut'
    });
  }

  _updateHUD() {
    const movesLeft = Math.max(0, this.maxMoves - this.movesUsed);
    this.hudItems.score.setText(this.score.toLocaleString());
    this.hudItems.moves.setText(`${this.movesUsed}/${this.maxMoves}${movesLeft <= 5 ? ' ⚠️' : ''}`);
    this.hudItems.moves.setColor(movesLeft <= 2 ? this.colors.error : this.colors.textPrimary);
    this.hudItems.combo.setText(this.comboCount > 0 ? `x${this.comboCount}` : '0');
    this.hudItems.combo.setColor(this.comboCount >= this.comboThreshold ? this.colors.combo : this.colors.textPrimary);
    this.hudItems.matches.setText(`${this.matchesFound}/${this.totalPairs}`);
  }

  _checkGameEnd() {
    if (this.matchesFound >= this.totalPairs) {
      this._winGame();
    } else if (this.movesUsed >= this.maxMoves) {
      this._loseGame();
    }
  }

  _winGame() {
    if (!this.isGameActive) return;
    this.isGameActive = false;
    this.audioManager.play('win');

    const movesLeft = this.maxMoves - this.movesUsed;
    const bonusScore = movesLeft * 20;
    this.score += bonusScore;

    const isNewHigh = this.gameApp.setHighScore(this.levelId, this.score, this.movesUsed);

    this.time.delayedCall(1000, () => {
      this.scene.start('ResultScene', {
        result: 'win',
        levelId: this.levelId,
        score: this.score,
        movesUsed: this.movesUsed,
        maxMoves: this.maxMoves,
        matchesFound: this.matchesFound,
        totalPairs: this.totalPairs,
        maxCombo: this.maxCombo,
        bonusScore,
        isNewHigh
      });
    });
  }

  _loseGame() {
    if (!this.isGameActive) return;
    this.isGameActive = false;
    this.audioManager.play('lose');

    this.time.delayedCall(800, () => {
      this.scene.start('ResultScene', {
        result: 'lose',
        levelId: this.levelId,
        score: this.score,
        movesUsed: this.movesUsed,
        maxMoves: this.maxMoves,
        matchesFound: this.matchesFound,
        totalPairs: this.totalPairs,
        maxCombo: this.maxCombo
      });
    });
  }

  _hexToNum(hex) {
    return parseInt(hex.replace('#', ''), 16);
  }
}
