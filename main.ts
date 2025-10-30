function paint_bomb () {
    image_gauge.fillRect(0, 0, 130, 4, 2)
    image_gauge.drawRect(0, 0, 130, 4, 13)
    image_gauge.fillRect(1, 1, bomb_timeout - bomb_timer, 2, 7)
    if (bomb_timer == 0) {
        image_gauge.drawRect(0, 0, 130, 4, 5)
    }
    sprite_gauge.setImage(image_gauge)
}
scene.onHitWall(SpriteKind.Player, function (sprite, location) {
    if (sprite_player.isHittingTile(CollisionDirection.Bottom)) {
        if (is_grounded == 0) {
            info.setScore(info.score() * ground_penalty)
        }
        is_grounded = 1
    }
})
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (bomb_timer == 0) {
        bomb_timer = bomb_timeout
        sprites.destroyAllSpritesOfKind(SpriteKind.Projectile)
        flash_screen()
    }
})
function paint_player () {
    if (is_grounded == 1) {
        sprite_player.setImage(assets.image`sprite_player_0`)
        anim_index = 0
        return
    }
    if (anim_index == 0) {
        sprite_player.setImage(assets.image`sprite_player_1`)
    }
    if (anim_index == 1) {
        sprite_player.setImage(assets.image`sprite_player_0`)
    }
    if (anim_index == 2) {
        sprite_player.setImage(assets.image`sprite_player_2`)
    }
    if (anim_index == 3) {
        sprite_player.setImage(assets.image`sprite_player_0`)
    }
    anim_index = (anim_index + 1) % 4
}
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    is_grounded = 0
    sprite_player.vy = -100
})
function update_projectile () {
    proj_timer += -1
    if (proj_timer == 0) {
        projectile = sprites.createProjectileFromSide(assets.image`sprite_shark`, -100, 0)
        projectile.y = randint(5, 85)
        proj_timer = randint(5, 15)
    }
}
function flash_screen () {
    scene.setBackgroundImage(assets.image`background_white`)
    pause(10)
    scene.setBackgroundImage(assets.image`background_cityscape`)
}
sprites.onOverlap(SpriteKind.Player, SpriteKind.Projectile, function (sprite, otherSprite) {
    info.changeLifeBy(-1)
    sprites.destroy(otherSprite)
})
info.onLifeZero(function () {
    game.gameOver(false)
})
function update_bomb () {
    if (bomb_timer == 0) {
        return
    }
    if (is_grounded == 1) {
        return
    }
    bomb_timer += 0 - bomb_delta
}
let projectile: Sprite = null
let ground_penalty = 0
let bomb_delta = 0
let bomb_timeout = 0
let bomb_timer = 0
let proj_timer = 0
let anim_index = 0
let is_grounded = 0
let image_gauge: Image = null
let sprite_gauge: Sprite = null
let sprite_player: Sprite = null
scene.setBackgroundImage(assets.image`background_cityscape`)
tiles.setCurrentTilemap(tilemap`tilemap`)
sprite_player = sprites.create(assets.image`sprite_blank`, SpriteKind.Player)
sprite_player.setPosition(30, 90)
sprite_player.ay = 200
sprite_gauge = sprites.create(assets.image`sprite_blank`, SpriteKind.Food)
sprite_gauge.left = 15
sprite_gauge.top = 114
image_gauge = assets.image`sprite_gauge`
is_grounded = 1
anim_index = 0
proj_timer = 10
bomb_timer = 0
bomb_timeout = 128
bomb_delta = 4
ground_penalty = 0.5
info.setScore(0)
info.setLife(3)
game.splash("A:JUMP B:FLASH")
game.onUpdateInterval(100, function () {
    paint_player()
    paint_bomb()
    update_bomb()
    update_projectile()
    if (is_grounded == 0) {
        info.changeScoreBy(1)
    }
})
