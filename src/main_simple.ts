// 简化版本的Tank90游戏
class SimpleTankGame {
  private game: Phaser.Game;

  constructor() {
    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: 'game-container',
      backgroundColor: '#2c3e50',
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false
        }
      },
      scene: {
        preload: this.preload.bind(this),
        create: this.create.bind(this),
        update: this.update.bind(this)
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
      }
    };

    this.game = new Phaser.Game(config);
  }

  private preload() {
    // 创建简单的图形资源
    this.createTankTexture('tank_blue', 0x3498db);
    this.createTankTexture('tank_red', 0xe74c3c);
    this.createBulletTexture('bullet', 0xf1c40f);
  }

  private createTankTexture(key: string, color: number) {
    const graphics = this.game.scene.scenes[0].add.graphics();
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
    const graphics = this.game.scene.scenes[0].add.graphics();
    graphics.fillStyle(color);
    graphics.fillCircle(4, 4, 4);
    graphics.generateTexture(key, 8, 8);
    graphics.destroy();
  }

  private create() {
    const scene = this.game.scene.scenes[0];
    
    // 创建玩家坦克
    const player = scene.physics.add.sprite(100, 300, 'tank_blue');
    player.setCollideWorldBounds(true);
    
    // 创建敌人坦克
    const enemy = scene.physics.add.sprite(600, 300, 'tank_red');
    enemy.setCollideWorldBounds(true);
    
    // 设置输入控制
    const cursors = scene.input.keyboard.createCursorKeys();
    const spacebar = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    
    // 游戏状态
    let lastFired = 0;
    const bullets: Phaser.Physics.Arcade.Sprite[] = [];
    
    // 更新函数
    scene.events.on('update', () => {
      // 玩家控制
      player.setVelocity(0);
      
      if (cursors.left.isDown) {
        player.setVelocityX(-200);
        player.setRotation(-Math.PI / 2);
      } else if (cursors.right.isDown) {
        player.setVelocityX(200);
        player.setRotation(Math.PI / 2);
      } else if (cursors.up.isDown) {
        player.setVelocityY(-200);
        player.setRotation(0);
      } else if (cursors.down.isDown) {
        player.setVelocityY(200);
        player.setRotation(Math.PI);
      }
      
      // 射击
      if (spacebar.isDown && scene.time.now > lastFired + 500) {
        const bullet = scene.physics.add.sprite(player.x, player.y, 'bullet');
        bullet.setRotation(player.rotation);
        
        const velocity = new Phaser.Math.Vector2();
        velocity.setToPolar(player.rotation, 400);
        bullet.setVelocity(velocity.x, velocity.y);
        
        bullets.push(bullet);
        lastFired = scene.time.now;
        
        // 子弹自动销毁
        scene.time.delayedCall(2000, () => {
          if (bullet.active) bullet.destroy();
        });
      }
      
      // 敌人简单AI
      enemy.setVelocity(Phaser.Math.Between(-100, 100), Phaser.Math.Between(-100, 100));
      
      // 子弹碰撞检测
      bullets.forEach((bullet, index) => {
        if (Phaser.Geom.Intersects.RectangleToRectangle(
          bullet.getBounds(),
          enemy.getBounds()
        )) {
          enemy.destroy();
          bullet.destroy();
          bullets.splice(index, 1);
          
          // 游戏胜利
          scene.add.text(400, 300, '胜利!\n按R重新开始', {
            fontSize: '32px',
            color: '#00ff00',
            align: 'center'
          }).setOrigin(0.5);
          
          scene.input.keyboard.once('keydown-R', () => {
            scene.scene.restart();
          });
        }
      });
    });
  }

  private update() {
    // 更新逻辑在create中处理
  }
}

// 启动游戏
new SimpleTankGame();