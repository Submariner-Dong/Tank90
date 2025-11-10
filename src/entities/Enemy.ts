export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  private speed: number = 150;
  private bulletSpeed: number = 350;
  private moveTimer: any;
  private fireTimer: any;
  private lastFired: number = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'tank_red');
    
    scene.add.existing(this);
    scene.physics.add.existing(this);
    
    this.setCollideWorldBounds(true);
    this.setSize(32, 32);
    
    // 设置AI行为
    this.setupAI();
  }

  private setupAI() {
    // 随机移动
    this.moveTimer = this.scene.time.addEvent({
      delay: 1000,
      callback: this.randomMove,
      callbackScope: this,
      loop: true
    });

    // 随机射击
    this.fireTimer = this.scene.time.addEvent({
      delay: Phaser.Math.Between(1500, 3000),
      callback: this.aiFire,
      callbackScope: this,
      loop: true
    });
  }

  private randomMove() {
    const directions = [
      { x: -1, y: 0, rotation: -Math.PI / 2 },
      { x: 1, y: 0, rotation: Math.PI / 2 },
      { x: 0, y: -1, rotation: 0 },
      { x: 0, y: 1, rotation: Math.PI }
    ];
    
    const direction = Phaser.Utils.Array.GetRandom(directions);
    this.setVelocity(direction.x * this.speed, direction.y * this.speed);
    this.setRotation(direction.rotation);
  }

  private aiFire() {
    if (this.scene.time.now > this.lastFired + 1000) {
      this.fire();
      this.lastFired = this.scene.time.now;
    }
  }

  private fire() {
    const bullet = this.scene.physics.add.sprite(this.x, this.y, 'bullet');
    bullet.setRotation(this.rotation);
    
    // 根据坦克朝向设置子弹速度
    const velocity = new Phaser.Math.Vector2();
    velocity.setToPolar(this.rotation, this.bulletSpeed);
    bullet.setVelocity(velocity.x, velocity.y);
    
    // 子弹超出屏幕后自动销毁
    this.scene.time.delayedCall(2000, () => {
      if (bullet.active) bullet.destroy();
    });
  }

  destroy() {
    if (this.moveTimer) this.moveTimer.destroy();
    if (this.fireTimer) this.fireTimer.destroy();
    super.destroy();
  }
}