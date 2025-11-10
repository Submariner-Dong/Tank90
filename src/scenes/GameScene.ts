import Tank from '../entities/Tank';
import Enemy from '../entities/Enemy';

export default class GameScene extends Phaser.Scene {
  private player: any;
  private enemies: any;
  private walls: any;
  private bullets: any;
  private map: any;
  private score: number = 0;
  private scoreText: any;

  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    // 创建地图
    this.createMap();
    
    // 创建玩家
    this.player = new Tank(this, 100, 500, 'tank_blue');
    
    // 创建敌人组
    this.enemies = this.physics.add.group();
    
    // 创建子弹组
    this.bullets = this.physics.add.group();
    
    // 设置碰撞
    this.physics.add.collider(this.player, this.walls);
    this.physics.add.collider(this.enemies, this.walls);
    this.physics.add.collider(this.bullets, this.walls, this.bulletHitWall, null, this);
    this.physics.add.overlap(this.player, this.enemies, this.playerHitEnemy, null, this);
    this.physics.add.overlap(this.bullets, this.enemies, this.bulletHitEnemy, null, this);
    
    // 创建UI
    this.createUI();
    
    // 生成初始敌人
    this.spawnEnemies(3);
    
    // 摄像头跟随玩家
    this.cameras.main.startFollow(this.player);
    this.cameras.main.setBounds(0, 0, 640, 640);
  }

  update(time: number, delta: number) {
    this.player.update(time);
  }

  private createMap() {
    // 创建基础测试地图 (20x20 瓦片，每个瓦片32x32像素)
    const mapWidth = 20;
    const mapHeight = 20;
    
    // 创建瓦片地图数据
    const mapData: number[][] = [];
    for (let y = 0; y < mapHeight; y++) {
      const row: number[] = [];
      for (let x = 0; x < mapWidth; x++) {
        // 边界墙
        if (x === 0 || y === 0 || x === mapWidth - 1 || y === mapHeight - 1) {
          row.push(1); // 墙
        } else {
          row.push(0); // 草地
        }
      }
      mapData.push(row);
    }
    
    // 添加一些内部障碍物
    for (let i = 5; i < 15; i++) {
      mapData[8][i] = 1; // 水平墙
      mapData[i][8] = 1; // 垂直墙
    }
    
    // 创建瓦片地图
    this.map = this.make.tilemap({ 
      data: mapData,
      tileWidth: 32, 
      tileHeight: 32 
    });
    
    const tileset = this.map.addTilesetImage('tiles');
    const layer = this.map.createLayer(0, tileset, 0, 0);
    
    // 创建墙壁碰撞组
    this.walls = this.physics.add.staticGroup();
    
    // 设置瓦片碰撞
    this.map.setCollision(1); // 只有索引为1的瓦片有碰撞
    
    // 添加物理碰撞器
    if (layer) {
      this.physics.add.collider(this.player, layer);
      this.physics.add.collider(this.enemies, layer);
    }
  }

  private createUI() {
    // 分数显示
    this.scoreText = this.add.text(16, 16, '分数: 0', {
      fontSize: '24px',
      color: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 10, y: 5 }
    });
    this.scoreText.setScrollFactor(0);
    
    // 游戏说明
    const controlsText = this.add.text(16, 50, '方向键移动，空格键射击', {
      fontSize: '16px',
      color: '#ffffff'
    });
    controlsText.setScrollFactor(0);
  }

  private spawnEnemies(count: number) {
    const spawnPoints = [
      { x: 500, y: 100 },
      { x: 500, y: 300 },
      { x: 300, y: 500 },
      { x: 100, y: 300 }
    ];
    
    for (let i = 0; i < count; i++) {
      const spawnPoint = spawnPoints[i % spawnPoints.length];
      const enemy = new Enemy(this, spawnPoint.x, spawnPoint.y);
      this.enemies.add(enemy);
    }
  }

  private bulletHitWall(bullet: Phaser.Physics.Arcade.Sprite) {
    bullet.destroy();
  }

  private playerHitEnemy(player: Phaser.Physics.Arcade.Sprite, enemy: Phaser.Physics.Arcade.Sprite) {
    // 玩家碰到敌人，游戏结束
    this.gameOver();
  }

  private bulletHitEnemy(bullet: Phaser.Physics.Arcade.Sprite, enemy: Phaser.Physics.Arcade.Sprite) {
    bullet.destroy();
    enemy.destroy();
    
    // 增加分数
    this.score += 100;
    this.scoreText.setText(`分数: ${this.score}`);
    
    // 如果所有敌人都被消灭，生成新的敌人
    if (this.enemies.countActive() === 0) {
      this.spawnEnemies(3);
    }
  }

  private gameOver() {
    // 停止所有物理和计时器
    this.physics.pause();
    
    // 显示游戏结束文本
    const gameOverText = this.add.text(
      this.cameras.main.width / 2, 
      this.cameras.main.height / 2, 
      '游戏结束!\n最终分数: ' + this.score + '\n按R键重新开始',
      {
        fontSize: '32px',
        color: '#ff0000',
        align: 'center'
      }
    );
    gameOverText.setOrigin(0.5);
    gameOverText.setScrollFactor(0);
    
    // 重新开始监听
    this.input.keyboard.once('keydown-R', () => {
      this.scene.restart();
    });
  }
}