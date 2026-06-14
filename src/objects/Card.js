import Phaser from 'phaser';

export default class Card extends Phaser.GameObjects.Container {
  constructor(scene, x, y, cardData, themeId) {
    super(scene, x, y);
    this.scene = scene;
    this.cardData = cardData;
    this.themeId = themeId;
    this.isFlipped = false;
    this.isMatched = false;
    this.isAnimating = false;
    this.cardW = 110;
    this.cardH = 150;

    this.setSize(this.cardW, this.cardH);

    this._buildCard();
    this.scene.add.existing(this);
    this.setInteractive(new Phaser.Geom.Rectangle(0, 0, this.cardW, this.cardH), Phaser.Geom.Rectangle.Contains);
  }

  _buildCard() {
    const theme = this.scene.game.gameApp.themeManager.currentTheme;
    const colors = theme.colors;

    this.backBg = this.scene.add.image(this.cardW / 2, this.cardH / 2, `card_back_${this.themeId}`);
    this.add(this.backBg);

    this.frontBg = this.scene.add.image(this.cardW / 2, this.cardH / 2, `card_front_${this.themeId}`);
    this.frontBg.setVisible(false);
    this.add(this.frontBg);

    const brandColor = this._hexToNum(theme.colors[this.cardData.brand] || colors.accent);
    const typeColor = this.cardData.cardType === 'pickupCode'
      ? this._hexToNum(colors.pickupCode)
      : this._hexToNum(colors.coupon);

    this.brandBar = this.scene.add.graphics();
    this.brandBar.fillStyle(brandColor, 0.85);
    this.brandBar.fillRoundedRect(8, 8, this.cardW - 16, 22, 6);
    this.brandBar.setVisible(false);
    this.add(this.brandBar);

    this.brandLabel = this.scene.add.text(this.cardW / 2, 19,
      this._getBrandLabel(),
      {
        font: 'bold 12px sans-serif',
        fill: '#ffffff',
        align: 'center'
      }
    ).setOrigin(0.5);
    this.brandLabel.setVisible(false);
    this.add(this.brandLabel);

    this.typeBadge = this.scene.add.graphics();
    this.typeBadge.fillStyle(typeColor, 1);
    this.typeBadge.fillRoundedRect(12, this.cardH - 30, this.cardW - 24, 20, 5);
    this.typeBadge.setVisible(false);
    this.add(this.typeBadge);

    this.typeLabel = this.scene.add.text(this.cardW / 2, this.cardH - 20,
      this.cardData.cardType === 'pickupCode' ? '取餐码' : this._getCouponLabel(),
      {
        font: '11px sans-serif',
        fill: '#ffffff',
        align: 'center'
      }
    ).setOrigin(0.5);
    this.typeLabel.setVisible(false);
    this.add(this.typeLabel);

    if (this.cardData.cardType === 'pickupCode') {
      this.mainContent = this.scene.add.text(this.cardW / 2, this.cardH / 2 + 5,
        this.cardData.content,
        {
          font: 'bold 34px monospace',
          fill: this._numToHex(typeColor),
          align: 'center',
          stroke: '#000000',
          strokeThickness: 1
        }
      ).setOrigin(0.5);
    } else {
      this.couponIcon = this.scene.add.text(this.cardW / 2, this.cardH / 2 - 15,
        this._getCouponIcon(),
        {
          font: '42px sans-serif',
          fill: this._numToHex(typeColor),
          align: 'center'
        }
      ).setOrigin(0.5);
      this.couponIcon.setVisible(false);
      this.add(this.couponIcon);

      this.mainContent = this.scene.add.text(this.cardW / 2, this.cardH / 2 + 20,
        this.cardData.content,
        {
          font: 'bold 16px sans-serif',
          fill: this._numToHex(typeColor),
          align: 'center'
        }
      ).setOrigin(0.5);
    }
    this.mainContent.setVisible(false);
    this.add(this.mainContent);

    this.matchGlow = this.scene.add.graphics();
    this.matchGlow.lineStyle(6, this._hexToNum(colors.success), 0);
    this.matchGlow.strokeRoundedRect(0, 0, this.cardW, this.cardH, 12);
    this.matchGlow.setVisible(false);
    this.add(this.matchGlow);

    this.errorFlash = this.scene.add.graphics();
    this.errorFlash.fillStyle(this._hexToNum(colors.error), 0);
    this.errorFlash.fillRoundedRect(2, 2, this.cardW - 4, this.cardH - 4, 12);
    this.errorFlash.setVisible(false);
    this.add(this.errorFlash);
  }

  _getBrandLabel() {
    const labels = { kfc: 'KFC 肯德基', mcdonalds: '麦当劳', wallace: '华莱士' };
    return labels[this.cardData.brand] || this.cardData.brand;
  }

  _getCouponLabel() {
    const labels = { vGold: 'V 金', mcGold: '麦 金', superMember: '超 会', douyin7: '抖音券' };
    return labels[this.cardData.couponType] || '优惠券';
  }

  _getCouponIcon() {
    const icons = { vGold: '♛', mcGold: '👑', superMember: '⭐', douyin7: '🎵' };
    return icons[this.cardData.couponType] || '🎫';
  }

  _hexToNum(hex) {
    return parseInt(hex.replace('#', ''), 16);
  }

  _numToHex(num) {
    return '#' + num.toString(16).padStart(6, '0');
  }

  flip(animated = true, duration = null) {
    if (this.isAnimating) return Promise.resolve();
    this.isAnimating = true;

    const flipDuration = duration || (this.scene.currentFlipDuration || 250);

    return new Promise((resolve) => {
      if (!animated) {
        this.isFlipped = !this.isFlipped;
        this._setFlipState(this.isFlipped);
        this.isAnimating = false;
        resolve();
        return;
      }

      this.scene.tweens.add({
        targets: this,
        scaleX: 0,
        duration: flipDuration / 2,
        ease: 'Linear',
        onComplete: () => {
          this.isFlipped = !this.isFlipped;
          this._setFlipState(this.isFlipped);
          this.scene.tweens.add({
            targets: this,
            scaleX: 1,
            duration: flipDuration / 2,
            ease: 'Linear',
            onComplete: () => {
              this.isAnimating = false;
              resolve();
            }
          });
        }
      });
    });
  }

  _setFlipState(flipped) {
    this.backBg.setVisible(!flipped);
    this.frontBg.setVisible(flipped);
    this.brandBar.setVisible(flipped);
    this.brandLabel.setVisible(flipped);
    this.typeBadge.setVisible(flipped);
    this.typeLabel.setVisible(flipped);
    this.mainContent.setVisible(flipped);
    if (this.couponIcon) this.couponIcon.setVisible(flipped && this.cardData.cardType === 'coupon');
  }

  showMatchEffect() {
    this.isMatched = true;
    this.matchGlow.setVisible(true);
    this.scene.tweens.add({
      targets: this.matchGlow,
      alpha: { from: 0, to: 1 },
      duration: 200,
      yoyo: true,
      repeat: 2
    });

    this.scene.tweens.add({
      targets: this,
      scale: 1.05,
      duration: 150,
      yoyo: true,
      onComplete: () => {
        this.scene.tweens.add({
          targets: this,
          alpha: 0,
          scale: 0.5,
          duration: 300,
          delay: 400,
          ease: 'Back.in',
          onComplete: () => {
            this.setVisible(false);
          }
        });
      }
    });
  }

  showErrorEffect() {
    this.errorFlash.setVisible(true);
    this.scene.tweens.add({
      targets: this.errorFlash,
      fillAlpha: { from: 0.7, to: 0 },
      duration: 400,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.errorFlash.setVisible(false);
      }
    });

    this.scene.tweens.add({
      targets: this,
      x: this.x - 8,
      duration: 50,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        this.x = this.originalX !== undefined ? this.originalX : this.x;
      }
    });
  }

  setOriginalPos(x, y) {
    this.originalX = x;
    this.originalY = y;
  }
}
