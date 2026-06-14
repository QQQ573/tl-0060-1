import Phaser from 'phaser';
import BootScene from './scenes/BootScene';
import MenuScene from './scenes/MenuScene';
import GameScene from './scenes/GameScene';
import ResultScene from './scenes/ResultScene';
import SettingsScene from './scenes/SettingsScene';
import ThemeManager from './managers/ThemeManager';

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 1280,
  height: 800,
  backgroundColor: '#1a1a2e',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [],
  render: {
    pixelArt: false,
    antialias: true
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false
    }
  }
};

class GameApp extends Phaser.Game {
  constructor() {
    super(config);
    this.gameApp = this;
    this.gameData = {
      currentLevel: null,
      currentTheme: 'classic',
      soundEnabled: true,
      highScores: {}
    };
    this._loadSavedData();
    this.themeManager = new ThemeManager(this);
    this.levelManager = null;
    this.audioManager = null;
    this._registerScenes();
  }

  _registerScenes() {
    this.scene.add('BootScene', BootScene);
    this.scene.add('MenuScene', MenuScene);
    this.scene.add('GameScene', GameScene);
    this.scene.add('ResultScene', ResultScene);
    this.scene.add('SettingsScene', SettingsScene);
    this.scene.start('BootScene');
  }

  _loadSavedData() {
    try {
      const saved = localStorage.getItem('order-match-game');
      if (saved) {
        const data = JSON.parse(saved);
        this.gameData.currentTheme = data.currentTheme || 'classic';
        this.gameData.soundEnabled = data.soundEnabled !== false;
        this.gameData.highScores = data.highScores || {};
      }
    } catch (e) {
      console.warn('加载存档失败', e);
    }
  }

  saveData() {
    try {
      localStorage.setItem('order-match-game', JSON.stringify({
        currentTheme: this.gameData.currentTheme,
        soundEnabled: this.gameData.soundEnabled,
        highScores: this.gameData.highScores
      }));
    } catch (e) {
      console.warn('保存存档失败', e);
    }
  }

  setHighScore(levelId, score, moves) {
    const existing = this.gameData.highScores[levelId];
    if (!existing || score > existing.score || (score === existing.score && moves < existing.moves)) {
      this.gameData.highScores[levelId] = { score, moves, date: new Date().toISOString() };
      this.saveData();
      return true;
    }
    return false;
  }
}

window.addEventListener('load', () => {
  window.gameApp = new GameApp();
});
