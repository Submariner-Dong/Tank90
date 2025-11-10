export default class Tank extends Phaser.Physics.Arcade.Sprite {
  public speed: number = 200;
  public bulletSpeed: number = 400;
  public fireRate: number = 500; // 发射间隔(ms)
  private lastFired: number = 0;
  private cursors: any;
  private fireKey: any;

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene, x, y, texture);
    
    scene.add.existing(this);
    scene.physics.add.existing(this);
    
    this.setCollideWorldBounds(true);
    this.setSize(32, 32);
    
    // 输入设置
    if (scene.input.keyboard) {
      this.cursors = scene.input.keyboard.createCursorKeys();
      this.fireKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }
  }

  update(time: number) {
    this.setVelocity(0, 0);

    if (!this.cursors) return;

    // 移动控制
    if (this.cursors.left.isDown) {
      this.setVelocityX(-this.speed);
      this.setRotation(-Math.PI / 2);
    } else if (this.cursors.right.isDown) {
      this.setVelocityX(this.speed);
      this.setRotation(Math.PI / 2);
    } else if (this.cursors.up.isDown) {
      this.setVelocityY(-this.speed);
      this.setRotation(0);
    } else if (this.cursors.down.isDown) {
      this.setVelocityY(this.speed);
      this.setRotation(Math.PI);
    }

    // 射击控制
    if (this.fireKey && this.fireKey.isDown && time > this.lastFired) {
      this.fire();
      this.lastFired = time + this.fireRate;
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
}