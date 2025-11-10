export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // 加载进度条UI
    this.createProgressBar();
    
    // 创建简单的占位资源
    this.createPlaceholderGraphics();
  }

  create() {
    // 资源加载完成后跳转到游戏场景
    this.scene.start('GameScene');
  }

  private createProgressBar() {
    const width = 400;
    const height = 20;
    const x = this.cameras.main.width / 2 - width / 2;
    const y = this.cameras.main.height / 2 - height / 2;

    const progressBox = this.add.rectangle(x, y, width, height, 0x222222);
    const progressBar = this.add.rectangle(x, y, 0, height, 0x00ff00);

    this.load.on('progress', (value: number) => {
      progressBar.width = width * value;
    });
  }

  private createPlaceholderGraphics() {
    // 创建简单的占位图形作为临时资源
    const tankBlue = this.createTankTexture('tank_blue', 0x3498db);
    const tankRed = this.createTankTexture('tank_red', 0xe74c3c);
    const bullet = this.createBulletTexture('bullet', 0xf1c40f);
    const tiles = this.createTilesetTexture('tiles');
  }

  private createTankTexture(key: string, color: number) {
    const graphics = this.add.graphics();
    graphics.fillStyle(color);
    graphics.fillRect(0, 0, 32, 32);
    graphics.lineStyle(2, 0xffffff);
    graphics.strokeRect(0, 0, 32, 32);
    
    // 坦克炮管
    graphics.fillStyle(0xffffff);
    graphics.fillRect(14, 0, 4, 16);
    
    graphics.generateTexture(key, 32, 32);
    graphics.destroy();
  }

  private createBulletTexture(key: string, color: number) {
    const graphics = this.add.graphics();
    graphics.fillStyle(color);
    graphics.fillCircle(4, 4, 4);
    graphics.generateTexture(key, 8, 8);
    graphics.destroy();
  }

  private createTilesetTexture(key: string) {
    const graphics = this.add.graphics();
    
    // 创建简单的瓦片集（32x32 每个瓦片）
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        const tileX = x * 32;
        const tileY = y * 32;
        
        if (x === 0 && y === 0) {
          // 草地瓦片
          graphics.fillStyle(0x27ae60);
          graphics.fillRect(tileX, tileY, 32, 32);
        } else if (x === 1 && y === 0) {
          // 砖墙瓦片
          graphics.fillStyle(0x95a5a6);
          graphics.fillRect(tileX, tileY, 32, 32);
          graphics.lineStyle(2, 0x7f8c8d);
          graphics.strokeRect(tileX + 2, tileY + 2, 28, 28);
        } else {
          // 其他瓦片
          graphics.fillStyle(0x34495e);
          graphics.fillRect(tileX, tileY, 32, 32);
        }
      }
    }
    
    graphics.generateTexture(key, 64, 64);
    graphics.destroy();
  }
}