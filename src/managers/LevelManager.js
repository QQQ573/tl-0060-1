export default class LevelManager {
  constructor() {
    this.levels = [];
    this.currentLevel = null;
  }

  async loadLevels() {
    this.levels = [];
    const levelFiles = [
      'data/levels/level-001-easy-8x4.json',
      'data/levels/level-002-medium-8x4.json',
      'data/levels/level-003-hard-8x4.json'
    ];

    for (const file of levelFiles) {
      try {
        const response = await fetch(file);
        const levelData = await response.json();
        this.levels.push(levelData);
      } catch (e) {
        console.error(`加载关卡失败: ${file}`, e);
      }
    }

    this.levels.sort((a, b) => {
      const order = { easy: 1, medium: 2, hard: 3 };
      return order[a.difficulty] - order[b.difficulty];
    });

    return this.levels;
  }

  getLevelList() {
    return this.levels;
  }

  getLevelById(levelId) {
    return this.levels.find(l => l.levelId === levelId);
  }

  setCurrentLevel(levelId) {
    this.currentLevel = this.getLevelById(levelId);
    return this.currentLevel;
  }

  buildCardsFromLevel(level) {
    const cards = [];
    level.pairs.forEach(pair => {
      pair.cards.forEach((cardData, idx) => {
        cards.push({
          id: `${pair.pairId}_${idx}`,
          pairId: pair.pairId,
          pairIndex: idx,
          cardType: cardData.cardType,
          content: cardData.content,
          brand: cardData.brand,
          couponType: cardData.couponType || null,
          hint: cardData.hint || '',
          orderInfo: pair.orderInfo,
          pairInfo: pair
        });
      });
    });
    return this._shuffleArray(cards);
  }

  _shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  validatePair(card1, card2) {
    if (card1.id === card2.id) return false;
    if (card1.pairId !== card2.pairId) return false;
    if (card1.pairIndex === card2.pairIndex) return false;
    return true;
  }

  getDifficultyLabel(difficulty) {
    const labels = {
      easy: '简单',
      medium: '中等',
      hard: '困难'
    };
    return labels[difficulty] || difficulty;
  }
}
